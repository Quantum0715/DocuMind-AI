import os
import time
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
/* Hide Top-Right Streamlit Toolbar (GitHub, Pencil, Share, 3-dots) & Footer */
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

/* Left Sidebar Warm Ivory with Clean Padding */
[data-testid="stSidebar"] {
    background-color: #FAF6EE !important;
    border-right: 1px solid #E5DEC9 !important;
}
[data-testid="stSidebar"] > div:first-child {
    padding-left: 1.2rem !important;
    padding-right: 1.2rem !important;
}

/* Animated Splash Screen Overlay */
@keyframes pulseGold {
    0% { transform: scale(0.95); opacity: 0.75; }
    50% { transform: scale(1.04); opacity: 1; }
    100% { transform: scale(0.95); opacity: 0.75; }
}
@keyframes shimmerBar {
    0% { width: 15%; }
    100% { width: 100%; }
}
.splash-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 75vh;
    background: radial-gradient(circle at center, #FFFDF9 0%, #FAF3E0 100%);
    border: 1.5px solid #D4AF37;
    border-radius: 24px;
    box-shadow: 0 12px 36px rgba(184, 134, 11, 0.14);
    text-align: center;
    padding: 40px;
}
.splash-logo {
    font-size: 42px;
    font-weight: 800;
    color: #8A6305;
    animation: pulseGold 1.4s infinite ease-in-out;
    letter-spacing: 0.5px;
}
.splash-sub {
    color: #57534E;
    font-size: 16px;
    margin-top: 10px;
    font-weight: 500;
}
.splash-loader-wrap {
    width: 240px;
    height: 6px;
    background: #EDE4CE;
    border-radius: 99px;
    overflow: hidden;
    margin-top: 24px;
}
.splash-loader-bar {
    height: 100%;
    background: linear-gradient(90deg, #D4AF37, #9A7009);
    border-radius: 99px;
    animation: shimmerBar 1.3s ease-out forwards;
}

/* Hero Banner Card with Interactive Hover Lift & Scale */
.hero-banner {
    background: linear-gradient(135deg, #FFFDF9 0%, #FAF3E0 100%) !important;
    border: 1.5px solid #D4AF37 !important;
    border-radius: 18px;
    padding: 24px 28px;
    margin-bottom: 22px;
    box-shadow: 0 4px 16px rgba(184, 134, 11, 0.08) !important;
    transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease, border-color 0.28s ease !important;
    cursor: default;
}
.hero-banner:hover {
    transform: translateY(-4px) scale(1.012) !important;
    box-shadow: 0 14px 32px rgba(184, 134, 11, 0.20) !important;
    border-color: #B8860B !important;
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
    transition: transform 0.2s ease, box-shadow 0.2s ease !important;
}
.source-badge:hover {
    transform: translateY(-2px) scale(1.02) !important;
    box-shadow: 0 4px 12px rgba(184, 134, 11, 0.16) !important;
}

/* Interactive Hover Effect on ALL Buttons */
.stButton > button, .stDownloadButton > button {
    background-color: #FFFDF9 !important;
    color: #785A08 !important;
    border: 1.2px solid #D4AF37 !important;
    border-radius: 12px !important;
    font-weight: 600 !important;
    padding: 10px 16px !important;
    box-shadow: 0 2px 8px rgba(184, 134, 11, 0.06) !important;
    transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease, background-color 0.25s ease, color 0.25s ease !important;
}
.stButton > button:hover, .stDownloadButton > button:hover {
    transform: translateY(-3px) scale(1.03) !important;
    background-color: #B8860B !important;
    color: #FFFFFF !important;
    border-color: #9A7009 !important;
    box-shadow: 0 10px 22px rgba(184, 134, 11, 0.26) !important;
}
.stButton > button:active, .stDownloadButton > button:active {
    transform: scale(0.99) !important;
}

/* Primary Action Button (Index Documents) */
button[kind="primary"] {
    background: linear-gradient(135deg, #C6930A 0%, #A67806 100%) !important;
    color: #FFFFFF !important;
    border: none !important;
}
button[kind="primary"]:hover {
    background: linear-gradient(135deg, #B8860B 0%, #8A6305 100%) !important;
    color: #FFFFFF !important;
    transform: translateY(-3px) scale(1.03) !important;
    box-shadow: 0 10px 24px rgba(184, 134, 11, 0.30) !important;
}

/* Sidebar Upload Dropzone Card Hover Lift */
[data-testid="stFileUploaderDropzone"] {
    background-color: #FFFDF9 !important;
    border: 1.5px dashed #D4AF37 !important;
    border-radius: 14px !important;
    transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease !important;
}
[data-testid="stFileUploaderDropzone"]:hover {
    transform: translateY(-3px) scale(1.02) !important;
    border-color: #B8860B !important;
    box-shadow: 0 8px 20px rgba(184, 134, 11, 0.16) !important;
}

/* Chat Messages & Input Box Hover Polish */
[data-testid="stChatMessage"] {
    background-color: #FAF6EE !important;
    border: 1px solid #EDE4CE !important;
    border-radius: 14px !important;
    color: #1F2937 !important;
    transition: transform 0.2s ease, box-shadow 0.2s ease !important;
}
[data-testid="stChatMessage"]:hover {
    box-shadow: 0 6px 16px rgba(184, 134, 11, 0.08) !important;
}
[data-testid="stChatInput"] textarea {
    background-color: #FFFFFF !important;
    color: #1F2937 !important;
    border: 1.5px solid #D4AF37 !important;
    border-radius: 12px !important;
    transition: box-shadow 0.2s ease !important;
}
[data-testid="stChatInput"] textarea:focus {
    box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.22) !important;
}
</style>
""", unsafe_allow_html=True)

# Session State Initialization
if "splash_shown" not in st.session_state:
    st.session_state.splash_shown = False
if "messages" not in st.session_state:
    st.session_state.messages = []
if "retriever" not in st.session_state:
    st.session_state.retriever = None
if "indexed_files" not in st.session_state:
    st.session_state.indexed_files = []
if "dynamic_suggestions" not in st.session_state:
    st.session_state.dynamic_suggestions = None

# Show Splash Screen Once on First Load
if not st.session_state.splash_shown:
    splash_placeholder = st.empty()
    with splash_placeholder.container():
        st.markdown("""
        <div class="splash-container">
            <div class="splash-logo">✦ DocuMind AI</div>
            <div class="splash-sub">Initializing Neural Document Intelligence & Citation Engine...</div>
            <div class="splash-loader-wrap">
                <div class="splash-loader-bar"></div>
            </div>
        </div>
        """, unsafe_allow_html=True)
    time.sleep(1.35)
    st.session_state.splash_shown = True
    splash_placeholder.empty()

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

def generate_doc_suggestions(sample_text: str, api_key: str):
    """Generates 3 tailored quick-action cards based on the uploaded PDF content."""
    for m_name in ["gemini-3.8-flash", "gemini-flash-latest"]:
        try:
            llm = get_llm(m_name, api_key)
            prompt = f"""Based on this document excerpt, generate exactly 3 short, specific questions a user would want to ask about this exact PDF.
Format each line strictly as:
Emoji Short Button Title (max 4 words) | Full detailed question to ask the document

Example format:
📋 Document Summary | Summarize the key topics, structure, and main takeaways of this document.
📊 Key Rules & Structure | List all important sections, tables, rules, or metrics mentioned in this document.
🔍 Important Highlights | What are the most critical requirements, dates, or highlights in this document?

Document Excerpt:
{sample_text[:3000]}

Output only 3 lines:"""
            res = llm.invoke(prompt)
            lines = [line.strip() for line in extract_clean_text(res.content).splitlines() if "|" in line]
            parsed = []
            for line in lines[:3]:
                label, q = line.split("|", 1)
                parsed.append((label.strip(), q.strip()))
            if len(parsed) == 3:
                return parsed
        except Exception:
            continue
    return [
        ("📋 Document Summary", "Provide a structured overview and key summary of the uploaded document."),
        ("📊 Key Tables & Details", "Extract all important lists, tables, codes, or structured data from the document."),
        ("🔍 Main Takeaways", "What are the most important points, rules, or highlights in this document?")
    ]

HYBRID_PROMPT = PromptTemplate(
    template="""You are DocuMind AI, a warm, intelligent, and concise AI assistant with access to the user's uploaded PDF documents.

Instructions:
1. If the user is greeting you ("hi", "hlo", "hello", "how are you", "thanks", casual chat), respond naturally, warmly, and briefly—do NOT say "I don't know based on the context."
2. If document excerpts are provided below and relevant to the user's question, answer accurately and concisely using those excerpts (including tables, codes, numbers, and rules) in clean markdown/tables. Never use raw HTML tags like <br> inside markdown tables.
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
                with st.spinner("Indexing PDFs & generating smart prompts..."):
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

                    sample_text = "\n".join(c.page_content for c in chunks[:4])
                    st.session_state.dynamic_suggestions = generate_doc_suggestions(sample_text, api_key)
                    st.success(f"Indexed {len(file_names)} file(s) ({len(chunks)} chunks)!")
                    st.rerun()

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

if st.session_state.dynamic_suggestions:
    suggestions = st.session_state.dynamic_suggestions
else:
    suggestions = [
        ("✨ Summarize Any Topic", "Give me a clear, structured summary of how I can analyze documents and research notes using DocuMind AI."),
        ("🧠 Explain a Concept", "Explain a complex technical concept in simple words with a clear example."),
        ("💡 Smart Study Plan", "Help me create a structured study and revision checklist for an upcoming exam or project.")
    ]

col1, col2, col3 = st.columns(3)
quick_prompt = None
if col1.button(suggestions[0][0], use_container_width=True):
    quick_prompt = suggestions[0][1]
if col2.button(suggestions[1][0], use_container_width=True):
    quick_prompt = suggestions[1][1]
if col3.button(suggestions[2][0], use_container_width=True):
    quick_prompt = suggestions[2][1]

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
                for m_name in ["gemini-3.8-flash", "gemini-flash-latest"]:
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
