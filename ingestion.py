import io
from typing import Any, Dict, List, Optional, Tuple
import numpy as np
import pdfplumber
from langchain_core.callbacks import CallbackManagerForRetrieverRun
from langchain_core.documents import Document
from langchain_core.retrievers import BaseRetriever
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.retrievers import BM25Retriever
from langchain_community.vectorstores import FAISS
from langchain_huggingface import HuggingFaceEmbeddings
from pydantic import ConfigDict

from config import BM25_TOP_K, CHUNK_OVERLAP, CHUNK_SIZE, DENSE_TOP_K, EMBEDDING_MODEL


class _NumpyCosineVectorStore:
    """Pure-NumPy cosine-similarity vector store fallback when faiss is unavailable."""

    def __init__(self, docs: List[Document], embeddings: Any):
        self.docs = docs
        self.embeddings = embeddings
        raw_vecs = np.asarray(
            embeddings.embed_documents([d.page_content for d in docs]),
            dtype=np.float32,
        )
        norms = np.linalg.norm(raw_vecs, axis=1, keepdims=True)
        norms[norms == 0.0] = 1.0
        self.matrix = raw_vecs / norms

    def similarity_search_with_score(self, query: str, k: int = DENSE_TOP_K) -> List[Tuple[Document, float]]:
        if not self.docs:
            return []
        q_vec = np.asarray(self.embeddings.embed_query(query), dtype=np.float32)
        q_norm = float(np.linalg.norm(q_vec))
        if q_norm > 0.0:
            q_vec = q_vec / q_norm
        sims = self.matrix @ q_vec
        top_k = min(max(k, 1), len(self.docs))
        top_indices = np.argsort(-sims)[:top_k]
        results: List[Tuple[Document, float]] = []
        for idx in top_indices:
            cos_sim = float(np.clip(sims[idx], -1.0, 1.0))
            # Convert cosine similarity to squared L2 distance on unit vectors
            l2_sq_dist = max(0.0, 2.0 * (1.0 - cos_sim))
            results.append((self.docs[int(idx)], l2_sq_dist))
        return results

    def as_retriever(self, search_kwargs: Optional[Dict[str, Any]] = None) -> BaseRetriever:
        k = int((search_kwargs or {}).get("k", DENSE_TOP_K))
        return _NumpyCosineRetriever(vectorstore=self, k=k)


class _NumpyCosineRetriever(BaseRetriever):
    """LangChain retriever wrapping _NumpyCosineVectorStore."""

    model_config = ConfigDict(arbitrary_types_allowed=True)
    vectorstore: _NumpyCosineVectorStore
    k: int = DENSE_TOP_K

    def _get_relevant_documents(
        self,
        query: str,
        *,
        run_manager: Optional[CallbackManagerForRetrieverRun] = None,
    ) -> List[Document]:
        return [doc for doc, _ in self.vectorstore.similarity_search_with_score(query, k=self.k)]


def _read_single_pdf(file_bytes: bytes, filename: str) -> List[Document]:
    docs: List[Document] = []
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for idx, page in enumerate(pdf.pages):
            text = page.extract_text() or ""
            if text.strip():
                docs.append(
                    Document(
                        page_content=text.strip(),
                        metadata={"source_file": filename, "page": idx},
                    )
                )
    return docs


def _extract_pdf_documents(uploaded_files) -> List[Document]:
    all_docs: List[Document] = []
    for uf in uploaded_files:
        all_docs.extend(_read_single_pdf(uf.getvalue(), uf.name))
    return all_docs


def _build_dense_retriever(chunks: List[Document], embeddings: Any):
    try:
        vector_store = FAISS.from_documents(chunks, embeddings)
        return vector_store.as_retriever(search_kwargs={"k": DENSE_TOP_K})
    except Exception:
        fallback_store = _NumpyCosineVectorStore(chunks, embeddings)
        return fallback_store.as_retriever(search_kwargs={"k": DENSE_TOP_K})


def build_hybrid_indices(uploaded_files) -> Tuple[object, object, List[str], List[Document]]:
    raw_docs = _extract_pdf_documents(uploaded_files)
    file_names = [f.name for f in uploaded_files]

    if not raw_docs:
        return None, None, file_names, []

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP,
        separators=["\n\n", "\n", ". ", " ", ""],
    )
    chunks = splitter.split_documents(raw_docs)

    embeddings = HuggingFaceEmbeddings(model_name=EMBEDDING_MODEL)
    vector_retriever = _build_dense_retriever(chunks, embeddings)

    bm25_retriever = BM25Retriever.from_documents(chunks)
    bm25_retriever.k = BM25_TOP_K

    return vector_retriever, bm25_retriever, file_names, chunks
