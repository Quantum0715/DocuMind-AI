import os
import streamlit as st

GEMINI_OPENAI_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"
GEMINI_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.8-flash",
    "gemini-flash-latest",
    "gemini-flash-lite-latest",
]

OPEN_SOURCE_LLMS = [
    "meta-llama/Llama-3.1-8B-Instruct",
    "meta-llama/Llama-3.3-70B-Instruct",
    "Qwen/Qwen3.8-27B",
    "google/gemma-3-27b-it",
    "meta-llama/Llama-3.2-3B-Instruct",
]

EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"
EMBEDDING_MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"
RERANKER_MODEL = "cross-encoder/ms-marco-MiniLM-L-6-v2"
RERANKER_MODEL_NAME = "cross-encoder/ms-marco-MiniLM-L-6-v2"

CHUNK_SIZE = 900
CHUNK_OVERLAP = 180
MAX_FILE_SIZE_MB = 200

DENSE_TOP_K = 6
BM25_TOP_K = 6
RERANK_TOP_N = 6
TOP_K_RETRIEVAL = 6


def get_hf_token() -> str:
    try:
        if "HF_TOKEN" in st.secrets:
            return str(st.secrets["HF_TOKEN"]).strip()
    except Exception:
        pass
    return os.environ.get("HF_TOKEN", "").strip()


def get_gemini_api_key() -> str:
    try:
        if "GEMINI_API_KEY" in st.secrets:
            return str(st.secrets["GEMINI_API_KEY"]).strip()
    except Exception:
        pass
    return os.environ.get("GEMINI_API_KEY", "").strip()
