from typing import List
import streamlit as st
from langchain_core.documents import Document
from sentence_transformers import CrossEncoder

from config import RERANK_TOP_N, RERANKER_MODEL


@st.cache_resource(show_spinner=False)
def _load_reranker():
    try:
        return CrossEncoder(RERANKER_MODEL)
    except Exception:
        return None


def _rrf_merge(dense_docs: List[Document], bm25_docs: List[Document], k: int = 60) -> List[Document]:
    scores = {}
    doc_map = {}

    for rank, doc in enumerate(dense_docs):
        key = (doc.metadata.get("source_file", ""), doc.metadata.get("page", 0), doc.page_content[:120])
        doc_map[key] = doc
        scores[key] = scores.get(key, 0.0) + 1.0 / (k + rank + 1)

    for rank, doc in enumerate(bm25_docs):
        key = (doc.metadata.get("source_file", ""), doc.metadata.get("page", 0), doc.page_content[:120])
        doc_map[key] = doc
        scores[key] = scores.get(key, 0.0) + 1.0 / (k + rank + 1)

    sorted_keys = sorted(scores.keys(), key=lambda x: scores[x], reverse=True)
    return [doc_map[key] for key in sorted_keys]


def hybrid_reranked_search(query: str, top_n: int = RERANK_TOP_N) -> List[Document]:
    vec_ret = st.session_state.get("vector_retriever")
    bm25_ret = st.session_state.get("bm25_retriever")

    if not vec_ret and not bm25_ret:
        return []

    dense_docs: List[Document] = []
    bm25_docs: List[Document] = []

    try:
        if vec_ret:
            dense_docs = vec_ret.invoke(query)
    except Exception:
        dense_docs = []

    try:
        if bm25_ret:
            bm25_docs = bm25_ret.invoke(query)
    except Exception:
        bm25_docs = []

    merged = _rrf_merge(dense_docs, bm25_docs)
    if not merged:
        return []

    candidates = merged[: max(top_n * 2, 10)]
    reranker = _load_reranker()
    if reranker is not None and len(candidates) > 1:
        try:
            pairs = [(query, d.page_content) for d in candidates]
            rerank_scores = reranker.predict(pairs)
            scored = sorted(zip(rerank_scores, candidates), key=lambda x: x[0], reverse=True)
            return [doc for _, doc in scored[:top_n]]
        except Exception:
            pass

    return candidates[:top_n]
