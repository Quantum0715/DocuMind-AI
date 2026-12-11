import os
import tempfile
import streamlit as st
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import PromptTemplate

st.set_page_config(page_title="DocuMind AI — Neural Studio", page_icon="✦", layout="wide")

st.markdown("""
<style>
/* Hide Top-Right Streamlit Toolbar (GitHub, Pencil, Share, 3-dots) & Top Decoration */
[data-testid="stToolbar"], [data-testid="stDecoration"], #MainMenu, footer {
    visibility: hidden !important;
    display: none !important;
}

/* Main App & Center Canvas White Background */
.stApp, [data-testid="stAppViewContainer"], [data-testid="stMain"], .main {
    background-color: #FFFFFF !important;
    color: #1F2937 !important;
}

/* Top Header Bar */
[data-testid="stHeader"] {
    background-color: rgba(255, 255, 255, 0.92) !important;
}

/* Left Sidebar Warm Ivory */
[data-testid="stSidebar"] {
    background-color: #FAF6EE !important;
    border-right: 1px solid #E5DEC9 !important;
}

/* Hero Banner Card - Soft Cream & Gold Border */
.hero-banner {
    background: linear-gradient(135deg, #FFFDF9 0%, #FAF3E0 100%) !important;
    border: 1px solid #D4AF37 !important;
    border-radius: 16px;
    padding: 22px 24px;
    margin-bottom: 20px;
    box-shadow: 0 4px 14px rgba(184, 134, 11, 0.08) !important;
}

/* Source Citation Badge - Warm Gold Accent */
.source-badge {
    background: #FFF9EB !important;
    border: 1px solid #D4AF37 !important;
    color: #785A08 !important;
    padding: 6px 12px;
    border-radius: 8px;
    font-size: 13px;
    margin-top: 8px;
    display: inline-block;
    font-weight: 500;
}

/* Quick Prompt Buttons (Sem V, Sem VI, Credits) */
.stButton > button {
    background-color: #FFFDF9 !important;
    color: #785A08 !important;
    border: 1px solid #D4AF37 !important;
    border-radius: 10px !important;
    font-weight: 500 !important;
    transition: all 0.2s ease !important;
}
.stButton > button:hover {
    background-color: #B8860B !important;
    color: #FFFFFF !important;
    border-color: #B8860B !important;
}

/* Primary Action Button (Index Documents) */
button[kind="primary"] {
    background-color: #B8860B !important;
    color: #FFFFFF !important;
    border: none !important;
}
button[kind="primary"]:hover {
    background-color: #9A7009 !important;
    color: #FFFFFF !important;
}

/* Chat Messages & Input Box */
[data-testid="stChatMessage"] {
    background-color: #FAF6EE !important;
    border: 1px solid #EDE4CE !important;
    border-radius: 12px !important;
    color: #1F2937 !important;
}
[data-testid="stChatInput"] textarea {
    background-color: #FFFFFF !important;
    color: #1F2937 !important;
    border: 1px solid #D4AF37 !important;
}
</style>
""", unsafe_allow_html=True)

if "messages" not in st.session_state:
    st.session_state.messages = []
if "retriever" not in st.session_state:
    st.session_state.retriever = None
if "indexed_files" not in st.session_state:
    st.session_state.indexed_files = []

@st.cache_resource
def load_embeddings():
    return HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

@st.cache_resource
def get_llm(model_name: str, api_key: str):
    os.environ["GOOGLE_API_KEY"] = api_key
    return ChatGoogleGenerativeAI(model=model_name, temperature=0.3)

def get_api_key():
    try:
        if "GOOGLE_API_KEY" in st.secrets:
            return st.secrets["GOOGLE_API_KEY"].strip()
    except Exception:
        pass
    return os.environ.get("GOOGLE_API_KEY", "").strip()

def extract_clean_text(content):
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        return "".join(
            block.get("text", "") for block in content if isinstance(block, dict) and block.get("type") == "text"
        )
    return str(content)

HYBRID_PROMPT = PromptTemplate(
    template="""You are DocuMind AI, a warm, intelligent, and concise AI assistant with access to the user's uploaded PDF documents.

Instructions:
1. If the user is greeting you ("hi", "hlo", "hello", "how are you", "thanks", casual chat), respond naturally, warmly, and briefly—do NOT say "I don't know based on the context."
2. If document excerpts are provided below and relevant to the user's question, answer accurately and concisely using those excerpts (including tables, course codes, credits, and exam rules) in clean markdown/tables. Never use raw HTML tags like <br> inside markdown tables.
3. If the user asks a general concept question not directly inside the PDF, answer helpfully using your general knowledge while keeping track of the conversation history.

Chat History:
{history}

Retrieved Document Context:
{context}

User Message: {question}

Response:""",
    input_variables=["history", "context", "question"],
)

with st.sidebar:
    st.markdown("## 📂 Knowledge Base")
    uploaded_files = st.file_uploader("Upload PDF Documents", type=["pdf"], accept_multiple_files=True)

    if st.button("⚡ Index Documents", type="primary", use_container_width=True):
        if not uploaded_files:
            st.warning("Please upload at least one PDF file first.")
        else:
            api_key = get_api_key()
            if not api_key:
                st.error("Missing GOOGLE_API_KEY!")
            else:
                os.environ["GOOGLE_API_KEY"] = api_key
                with st.spinner("Indexing PDFs..."):
                    all_docs = []
                    file_names = []
                    for uploaded_file in uploaded_files:
                        file_names.append(uploaded_file.name)
                        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
                            tmp.write(uploaded_file.getvalue())
                            tmp_path = tmp.name
                        loader = PyPDFLoader(tmp_path)
                        docs = loader.load()
                        for d in docs:
                            d.metadata["source_file"] = uploaded_file.name
                        all_docs.extend(docs)
                        os.remove(tmp_path)

                    splitter = RecursiveCharacterTextSplitter(chunk_size=1400, chunk_overlap=200)
                    chunks = splitter.split_documents(all_docs)

                    embeddings = load_embeddings()
                    vector_db = Chroma.from_documents(chunks, embeddings)
                    st.session_state.retriever = vector_db.as_retriever(
                        search_type="mmr", search_kwargs={"k": 8, "fetch_k": 16}
                    )
                    st.session_state.indexed_files = file_names
                    st.success(f"Indexed {len(file_names)} file(s) ({len(chunks)} chunks)!")

    if st.session_state.indexed_files:
        st.markdown("**Active Files:**")
        for fname in st.session_state.indexed_files:
            st.caption(f"📄 {fname}")

    st.divider()

    if st.session_state.messages:
        chat_export = "# DocuMind AI — Study Notes\n\n"
        for msg in st.session_state.messages:
            role = "USER" if msg["role"] == "user" else "DOCUMIND AI"
            chat_export += f"### {role}:\n{msg['content']}\n\n"
            if msg.get("sources"):
                chat_export += f"*Sources: {msg['sources']}*\n\n---\n\n"

        st.download_button(
            label="📥 Download Chat Notes (.md)",
            data=chat_export,
            file_name="documind_notes.md",
            mime="text/markdown",
            use_container_width=True
        )

    if st.button("🗑️ Clear Chat History", use_container_width=True):
        st.session_state.messages = []
        st.rerun()

st.markdown("""
<div class="hero-banner">
    <h2 style="margin:0; color:#8A6305;">✦ DocuMind AI — Neural Document Studio</h2>
    <p style="margin:6px 0 0 0; color:#4B5563; font-size:14px;">
        Conversational AI + Multi-PDF RAG Intelligence • Persistent Memory • Verified Citations
    </p>
</div>
""", unsafe_allow_html=True)

col1, col2, col3 = st.columns(3)
quick_prompt = None
if col1.button("📚 Sem V Overview", use_container_width=True):
    quick_prompt = "List all Semester V courses, course codes, Major/Minor/VSC/SEC/OEC verticals, and credits from the syllabus structure."
if col2.button("🚀 Sem VI Overview", use_container_width=True):
    quick_prompt = "List all Semester VI courses, course codes, Major/Minor/VSC/SEC/OEC verticals, and credits from the syllabus structure."
if col3.button("📝 Credits & Exam Pattern", use_container_width=True):
    quick_prompt = "Explain the examination scheme, internal/external marks distribution, practicals, and credit structure."

for message in st.session_state.messages:
    with st.chat_message(message["role"]):
        st.markdown(message["content"])
        if message.get("sources"):
            st.markdown(f'<div class="source-badge">📄 {message["sources"]}</div>', unsafe_allow_html=True)

user_input = st.chat_input("Say hi or ask anything about your documents...")
prompt = quick_prompt or user_input

if prompt:
    api_key = get_api_key()
    if not api_key:
        st.error("⚠️ Missing GOOGLE_API_KEY!")
    else:
        st.session_state.messages.append({"role": "user", "content": prompt})
        with st.chat_message("user"):
            st.markdown(prompt)

        recent_history = ""
        for m in st.session_state.messages[-5:-1]:
            recent_history += f"{m['role'].upper()}: {m['content']}\n"

        greetings = {"hi", "hlo", "hello", "hey", "hii", "hiii", "good morning", "good evening", "how are you", "thanks", "thank you", "ok", "okay"}
        is_casual = prompt.strip().lower().rstrip("!?.") in greetings

        context_text = "No PDF uploaded yet."
        source_str = ""

        if st.session_state.retriever is not None and not is_casual:
            docs = st.session_state.retriever.invoke(prompt)
            context_text = "\n\n".join(
                f"[{d.metadata.get('source_file', 'PDF')} - Page {d.metadata.get('page', 0) + 1}]: {d.page_content}"
                for d in docs
            )
            citations = sorted(set(
                f"{d.metadata.get('source_file', 'PDF')} (Page {d.metadata.get('page', 0) + 1})"
                for d in docs
            ))
            source_str = " | ".join(citations)

        with st.chat_message("assistant"):
            with st.spinner("Generating answer..."):
                answer = None
                last_err = None
                for m_name in ["gemini-2.5-flash-lite", "gemini-2.5-flash", "gemini-2.0-flash"]:
                    try:
                        llm = get_llm(m_name, api_key)
                        final_prompt = HYBRID_PROMPT.format(
                            history=recent_history or "None",
                            context=context_text,
                            question=prompt
                        )
                        response = llm.invoke(final_prompt)
                        answer = extract_clean_text(response.content)
                        break
                    except Exception as e:
                        last_err = e

                if answer is None:
                    st.error(f"API Error: {last_err}")
                    st.stop()

                st.markdown(answer)
                if source_str:
                    st.markdown(f'<div class="source-badge">📄 {source_str}</div>', unsafe_allow_html=True)

        st.session_state.messages.append({
            "role": "assistant",
            "content": answer,
            "sources": source_str
        })
        st.rerun()
