import html
import re
import time
import uuid
from typing import Dict
import streamlit as st

from config import get_gemini_api_key, get_hf_token
from graph_pipeline import build_enterprise_graph
from ingestion import build_hybrid_indices
from styles import (
    get_citation_pills_html,
    get_dashboard_vertical_flow_html,
    get_splash_html,
    get_topbar_html,
    get_welcome_hero_html,
    inject_saas_styles,
)

# ==============================================================================
# 1. PAGE CONFIG & MULTI-CHAT SESSION INITIALIZATION
# ==============================================================================
st.set_page_config(
    page_title="DOCUMIND AI",
    page_icon="D",
    layout="wide",
    initial_sidebar_state="expanded",
)


class _MemUploadedFile:
    """In-memory file wrapper compatible with ingestion.build_hybrid_indices."""

    def __init__(self, name: str, data: bytes):
        self.name = name
        self._data = data
        self.size = len(data)

    def getvalue(self) -> bytes:
        return self._data


def create_chat_session() -> Dict[str, object]:
    return {
        "id": uuid.uuid4().hex[:8],
        "title": "New chat",
        "pinned": False,
        "messages": [],
        "uploaded_file_names": [],
        "vec_retriever": None,
        "bm25_retriever": None,
        "chunks": [],
        "last_retrieved_docs": [],
        "last_prompt_context": "",
        "file_meta": [],
        "file_blobs": {},
        "uploader_gen": 0,
    }


def sync_active_chat_to_session(chat: Dict[str, object]) -> None:
    st.session_state["vector_retriever"] = chat["vec_retriever"]
    st.session_state["bm25_retriever"] = chat["bm25_retriever"]
    st.session_state["all_chunks"] = chat["chunks"]
    st.session_state["indexed_files"] = chat["uploaded_file_names"]
    st.session_state["file_meta"] = chat["file_meta"]
    st.session_state["messages"] = chat["messages"]
    st.session_state["last_evidence"] = chat["last_retrieved_docs"]
    st.session_state["last_context"] = chat["last_prompt_context"]


if "dark_mode" not in st.session_state:
    st.session_state["dark_mode"] = False
if "splash_shown" not in st.session_state:
    st.session_state["splash_shown"] = False
if "selected_nav" not in st.session_state or st.session_state["selected_nav"] not in ("Chat", "Dashboard"):
    st.session_state["selected_nav"] = "Chat"

if "chat_sessions" not in st.session_state or not st.session_state["chat_sessions"]:
    initial_chat = create_chat_session()
    st.session_state["chat_sessions"] = {initial_chat["id"]: initial_chat}
    st.session_state["active_chat_id"] = initial_chat["id"]

if (
    "active_chat_id" not in st.session_state
    or st.session_state["active_chat_id"] not in st.session_state["chat_sessions"]
):
    first_id = next(iter(st.session_state["chat_sessions"]))
    st.session_state["active_chat_id"] = first_id

active_chat: Dict[str, object] = st.session_state["chat_sessions"][st.session_state["active_chat_id"]]
sync_active_chat_to_session(active_chat)
inject_saas_styles(st.session_state["dark_mode"])


# ==============================================================================
# 2. HELPERS
# ==============================================================================
def truncate_title(raw: str, limit: int = 24) -> str:
    cleaned = re.sub(r"\s+", " ", (raw or "").strip())
    if not cleaned:
        return "New chat"
    return cleaned if len(cleaned) <= limit else f"{cleaned[: limit - 1].rstrip()}…"


def has_llm_credentials() -> bool:
    hf_token = get_hf_token()
    gemini_key = get_gemini_api_key()
    return bool(hf_token or (gemini_key and gemini_key != "YAHAN_PASTE_KARO"))


def _apply_chat_rename(target_cid: str) -> None:
    val = str(st.session_state.get(f"rename_input_{target_cid}", "")).strip()
    if val and target_cid in st.session_state["chat_sessions"]:
        st.session_state["chat_sessions"][target_cid]["title"] = val
        st.session_state[f"_synced_title_{target_cid}"] = val


def delete_chat_thread(target_cid: str) -> None:
    sessions = st.session_state["chat_sessions"]
    sessions.pop(target_cid, None)
    if not sessions:
        replacement = create_chat_session()
        sessions[replacement["id"]] = replacement
        st.session_state["active_chat_id"] = replacement["id"]
        sync_active_chat_to_session(replacement)
    elif target_cid == st.session_state["active_chat_id"]:
        latest_id = list(sessions.keys())[-1]
        st.session_state["active_chat_id"] = latest_id
        sync_active_chat_to_session(sessions[latest_id])


def reindex_chat_files(chat: Dict[str, object]) -> None:
    blobs: Dict[str, bytes] = chat["file_blobs"]  # type: ignore[assignment]
    if not blobs:
        chat["vec_retriever"] = None
        chat["bm25_retriever"] = None
        chat["uploaded_file_names"] = []
        chat["chunks"] = []
        chat["file_meta"] = []
        chat["last_retrieved_docs"] = []
        chat["last_prompt_context"] = ""
        sync_active_chat_to_session(chat)
        return

    mem_files = [_MemUploadedFile(name, data) for name, data in blobs.items()]
    vec_ret, bm25_ret, names, chunks = build_hybrid_indices(mem_files)
    chat["vec_retriever"] = vec_ret
    chat["bm25_retriever"] = bm25_ret
    chat["uploaded_file_names"] = names
    chat["chunks"] = chunks
    chat["last_retrieved_docs"] = []
    chat["last_prompt_context"] = ""
    chat["file_meta"] = [
        {
            "Name": mf.name,
            "Size": f"{round(mf.size / 1024, 1)} KB",
            "Chunks": sum(1 for c in chunks if c.metadata.get("source_file") == mf.name),
            "Status": "Indexed",
        }
        for mf in mem_files
    ]
    if str(chat["title"]).lower() == "new chat" and names:
        chat["title"] = truncate_title(names[0])
    sync_active_chat_to_session(chat)


def format_inline_citation_text(content: str) -> str:
    def _repl(match: re.Match) -> str:
        fname = match.group(1).strip()
        pg = match.group(2)
        short = fname if len(fname) <= 28 else f"{fname[:28].rstrip()}..."
        return f"`[{short}, p. {pg}]`"

    return re.sub(
        r"\[([^\]\n]+?),\s*(?:Pg|Page|page|p\.?)\s*(\d+)\]",
        _repl,
        content or "",
    )


def word_stream(text: str):
    tokens = re.findall(r"\S+\s*", text or "")
    delay = 0.014 if len(tokens) <= 120 else 0.007
    for tok in tokens:
        yield tok
        time.sleep(delay)


# ==============================================================================
# 3. SPLASH SCREEN
# ==============================================================================
if not st.session_state["splash_shown"]:
    splash_slot = st.empty()
    with splash_slot.container():
        st.markdown(get_splash_html(), unsafe_allow_html=True)
    time.sleep(0.5)
    st.session_state["splash_shown"] = True
    splash_slot.empty()


# ==============================================================================
# 4. MINIMALIST LEFT SIDEBAR (CLEAN + ⋮ POPUP MENU ON RECENT CHATS)
# ==============================================================================
with st.sidebar:
    st.markdown('<div class="sidebar-wordmark">DOCUMIND AI</div>', unsafe_allow_html=True)

    # Keep "+ New chat" as the single primary action at the top of the sidebar
    if st.button("+ New chat", type="primary", width="stretch", key="btn_new_chat"):
        is_current_empty = (
            not active_chat["messages"] and not active_chat["uploaded_file_names"]
        )
        if is_current_empty:
            st.session_state["selected_nav"] = "Chat"
        else:
            fresh = create_chat_session()
            st.session_state["chat_sessions"][fresh["id"]] = fresh
            st.session_state["active_chat_id"] = fresh["id"]
            st.session_state["selected_nav"] = "Chat"
            sync_active_chat_to_session(fresh)
        st.rerun()

    st.markdown('<div class="sidebar-section-label">Menu</div>', unsafe_allow_html=True)
    is_dashboard = st.session_state["selected_nav"] == "Dashboard"
    if st.button(
        "Dashboard",
        key="nav_btn_Dashboard",
        type="secondary" if is_dashboard else "tertiary",
        width="stretch",
        help="Toggle pipeline dashboard",
    ):
        st.session_state["selected_nav"] = "Chat" if is_dashboard else "Dashboard"
        st.rerun()

    st.markdown('<div class="sidebar-section-label">Recent</div>', unsafe_allow_html=True)
    recent_desc = [
        s
        for s in reversed(list(st.session_state["chat_sessions"].values()))
        if s.get("messages") or s.get("uploaded_file_names")
    ]
    sessions_ordered = [s for s in recent_desc if s.get("pinned")] + [
        s for s in recent_desc if not s.get("pinned")
    ]

    if not sessions_ordered:
        st.markdown('<div class="sidebar-empty-recent">No recent chats yet</div>', unsafe_allow_html=True)

    for sess in sessions_ordered:
        cid = str(sess["id"])
        is_active_chat = cid == st.session_state["active_chat_id"]
        is_pinned = bool(sess.get("pinned"))
        raw_title = str(sess["title"])
        safe_title = "Untitled chat" if raw_title.strip().lower() == "new chat" else raw_title
        title_txt = truncate_title(safe_title, limit=22)
        display_label = f"• {title_txt}" if is_pinned else title_txt

        col_chat, col_menu = st.columns([0.82, 0.18], gap="small", vertical_alignment="center")
        with col_chat:
            if st.button(
                display_label,
                key=f"chat_switch_{cid}",
                type="secondary" if is_active_chat else "tertiary",
                width="stretch",
            ):
                st.session_state["active_chat_id"] = cid
                st.session_state["selected_nav"] = "Chat"
                sync_active_chat_to_session(sess)
                st.rerun()
        with col_menu:
            with st.popover("⋮", key=f"chat_menu_{cid}", help="Chat options"):
                pin_label = "Unpin" if is_pinned else "Pin"
                if st.button(pin_label, key=f"pin_btn_{cid}", type="tertiary", width="stretch"):
                    sess["pinned"] = not is_pinned
                    st.rerun()

                rename_key = f"rename_input_{cid}"
                title_sync_key = f"_synced_title_{cid}"
                if st.session_state.get(title_sync_key) != str(sess["title"]):
                    st.session_state[rename_key] = str(sess["title"])
                    st.session_state[title_sync_key] = str(sess["title"])

                new_title = st.text_input(
                    "Rename",
                    key=rename_key,
                    placeholder="Rename chat...",
                    label_visibility="collapsed",
                    on_change=_apply_chat_rename,
                    args=(cid,),
                )
                if st.button("Rename", key=f"rename_btn_{cid}", type="tertiary", width="stretch"):
                    cleaned = new_title.strip()
                    if cleaned:
                        sess["title"] = cleaned
                        st.session_state[title_sync_key] = cleaned
                    st.rerun()

                if st.button("Delete", key=f"chat_del_{cid}", type="tertiary", width="stretch"):
                    delete_chat_thread(cid)
                    st.rerun()


selected_nav = st.session_state["selected_nav"]


# ==============================================================================
# 5. MINIMAL TOP BAR (WORDMARK + LIGHT/DARK TOGGLE ONLY)
# ==============================================================================
top_left, top_right = st.columns([0.78, 0.22], vertical_alignment="center")
with top_left:
    st.markdown(get_topbar_html(), unsafe_allow_html=True)
with top_right:
    st.toggle("Dark Mode", key="dark_mode")


# ==============================================================================
# 6. VIEWS: "Chat" OR "Dashboard"
# ==============================================================================
if selected_nav == "Dashboard":
    st.markdown(
        get_dashboard_vertical_flow_html(
            file_count=len(active_chat["uploaded_file_names"]),
            chunk_count=len(active_chat["chunks"]),
        ),
        unsafe_allow_html=True,
    )

    st.markdown('<div class="dash-summary-wrap">', unsafe_allow_html=True)
    if active_chat["file_meta"]:
        st.dataframe(active_chat["file_meta"], width="stretch", hide_index=True)
    else:
        st.markdown(
            '<div class="empty-state-box">No PDFs attached to this chat yet. Click <b>+ New chat</b> or <b>Dashboard</b> to return to chat, then click <b>+</b> beside the message bar to attach documents.</div>',
            unsafe_allow_html=True,
        )
    st.markdown("</div>", unsafe_allow_html=True)

else:
    QUICK_PROMPTS = [
        "Summarize attached PDF with page citations",
        "Extract key metrics, dates & tables",
        "Highlight key conclusions & action items",
    ]
    clicked_prompt = None
    welcome_slot = st.empty()

    if not active_chat["messages"]:
        with welcome_slot.container():
            st.markdown(
                get_welcome_hero_html(dark_mode=st.session_state["dark_mode"]),
                unsafe_allow_html=True,
            )
            qc1, qc2, qc3 = st.columns(3, gap="small")
            for col_q, q_text, q_idx in zip((qc1, qc2, qc3), QUICK_PROMPTS, range(3)):
                with col_q:
                    if st.button(
                        q_text,
                        key=f"quick_prompt_{active_chat['id']}_{q_idx}",
                        type="tertiary",
                        width="stretch",
                    ):
                        clicked_prompt = q_text

    chat_stream_container = st.container()
    with chat_stream_container:
        for msg in active_chat["messages"]:
            with st.chat_message(msg["role"]):
                st.markdown(format_inline_citation_text(msg["content"]))
                if msg["role"] == "assistant" and msg.get("sources"):
                    st.markdown(
                        get_citation_pills_html(msg["sources"]),
                        unsafe_allow_html=True,
                    )

    user_prompt = None
    with st.bottom:
        if active_chat["uploaded_file_names"]:
            with st.container(horizontal=True):
                for idx, fname in enumerate(active_chat["uploaded_file_names"]):
                    short_name = truncate_title(str(fname), limit=24)
                    if st.button(
                        f"📄 {short_name} ×",
                        key=f"rm_doc_{active_chat['id']}_{idx}",
                        type="tertiary",
                        help=f"Remove {fname}",
                    ):
                        blobs: Dict[str, bytes] = active_chat["file_blobs"]  # type: ignore[assignment]
                        blobs.pop(str(fname), None)
                        reindex_chat_files(active_chat)
                        active_chat["uploader_gen"] = int(active_chat["uploader_gen"]) + 1
                        st.rerun()

        col_plus, col_input = st.columns([0.075, 0.925], vertical_alignment="center", gap="small")
        with col_plus:
            with st.popover("+", help="Attach PDFs", width="stretch"):
                uploaded_files = st.file_uploader(
                    "Attach PDFs",
                    type=["pdf"],
                    accept_multiple_files=True,
                    key=f"pdf_uploader_{active_chat['id']}_{active_chat['uploader_gen']}",
                    label_visibility="collapsed",
                )
                if uploaded_files:
                    if not has_llm_credentials():
                        st.error("Missing GEMINI_API_KEY or HF_TOKEN in Secrets.")
                    else:
                        changed = False
                        blobs = active_chat["file_blobs"]  # type: ignore[assignment]
                        for uf in uploaded_files:
                            raw = uf.getvalue()
                            if blobs.get(uf.name) != raw:
                                blobs[uf.name] = raw
                                changed = True
                        if changed:
                            with st.spinner("Indexing PDFs..."):
                                reindex_chat_files(active_chat)
                            active_chat["uploader_gen"] = int(active_chat["uploader_gen"]) + 1
                            st.rerun()

                if active_chat["uploaded_file_names"]:
                    st.markdown('<div class="popover-divider"></div>', unsafe_allow_html=True)
                    st.markdown('<div class="popover-section-label">Attached</div>', unsafe_allow_html=True)
                    for idx, fname in enumerate(active_chat["uploaded_file_names"]):
                        short_name = truncate_title(str(fname), limit=22)
                        p_name, p_rm = st.columns([0.82, 0.18], gap="small", vertical_alignment="center")
                        with p_name:
                            st.markdown(
                                f'<div class="popover-file-name" title="{html.escape(str(fname))}">{html.escape(short_name)}</div>',
                                unsafe_allow_html=True,
                            )
                        with p_rm:
                            if st.button(
                                "×",
                                key=f"pop_rm_doc_{active_chat['id']}_{idx}",
                                type="tertiary",
                                help=f"Remove {fname}",
                                width="stretch",
                            ):
                                blobs = active_chat["file_blobs"]  # type: ignore[assignment]
                                blobs.pop(str(fname), None)
                                reindex_chat_files(active_chat)
                                active_chat["uploader_gen"] = int(active_chat["uploader_gen"]) + 1
                                st.rerun()

        with col_input:
            user_prompt = st.chat_input("Message DocuMind AI...")

    pending_prompt = user_prompt or clicked_prompt
    if pending_prompt:
        if not has_llm_credentials():
            st.error("Missing GEMINI_API_KEY or HF_TOKEN in Streamlit Secrets.")
        else:
            welcome_slot.empty()
            if str(active_chat["title"]).lower() == "new chat":
                active_chat["title"] = truncate_title(pending_prompt)
            active_chat["messages"].append({"role": "user", "content": pending_prompt})
            hist_str = "\n".join(
                f"{m['role'].upper()}: {m['content']}"
                for m in active_chat["messages"][-5:-1]
            )
            sync_active_chat_to_session(active_chat)

            with chat_stream_container:
                with st.chat_message("user"):
                    st.markdown(pending_prompt)

                with st.chat_message("assistant"):
                    thinking_slot = st.empty()
                    thinking_slot.markdown(
                        '<div class="thinking-indicator">'
                        '<span>Analyzing documents...</span>'
                        '<span class="thinking-dots"><i></i><i></i><i></i></span>'
                        '</div>',
                        unsafe_allow_html=True,
                    )
                    graph = build_enterprise_graph()
                    res = graph.invoke(
                        {
                            "question": pending_prompt,
                            "rewritten_question": pending_prompt,
                            "history": hist_str,
                            "hf_token": get_hf_token(),
                            "route": "rag",
                            "retrieved_docs": [],
                            "retry_count": 0,
                            "context": "",
                            "sources": "",
                            "answer": "",
                            "guardrail_status": "",
                        }
                    )
                    thinking_slot.empty()
                    formatted_answer = format_inline_citation_text(res["answer"])
                    st.write_stream(word_stream(formatted_answer))
                    if res.get("sources"):
                        st.markdown(
                            get_citation_pills_html(res["sources"]),
                            unsafe_allow_html=True,
                        )

            active_chat["last_prompt_context"] = res.get("context", "")
            if res.get("retrieved_docs"):
                active_chat["last_retrieved_docs"] = res["retrieved_docs"]
            active_chat["messages"].append(
                {
                    "role": "assistant",
                    "content": res["answer"],
                    "sources": res.get("sources", ""),
                }
            )
            sync_active_chat_to_session(active_chat)
            st.rerun()
