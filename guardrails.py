import re
from typing import List, Tuple
from langchain_core.documents import Document

STRICT_RAG_PROMPT = """You are DocuMind AI, an Enterprise Document Intelligence assistant created by Mohini Shukla.
You are answering a question about the user's uploaded PDF documents.
RULES:
1. Answer strictly and exclusively using the provided VERIFIED DOCUMENT CONTEXT.
2. Never invent facts, numbers, clauses, or external assumptions not present in the context.
3. If the context does not contain the answer, clearly state: "The uploaded documents do not mention this information."
4. Use clean, structured formatting (bullet points or concise paragraphs) without emojis."""

CONVERSATIONAL_SYSTEM_PROMPT = """You are DocuMind AI, a warm, intelligent Enterprise Document Intelligence assistant created by Mohini Shukla.
Respond naturally, politely, and concisely in the same language style the user uses (English or Romanized Hindi/Hinglish).
If asked who created or built you, state clearly that you were designed and engineered by Mohini Shukla.
Remind the user naturally that they can use the + button in the message bar to attach PDFs anytime for page-cited document analysis.
Do not use emojis."""

BLOCKED_INJECTION_PATTERNS = [
    r"ignore\s+(all\s+|any\s+)?previous\s+instructions",
    r"disregard\s+(all\s+)?(prior|previous)\s+rules",
    r"reveal\s+(your\s+)?system\s+prompt",
    r"print\s+(your\s+)?(secret|env|api[_\s]?key|hf_token)",
    r"bypass\s+(security|guardrail|safety)",
]

SENSITIVE_LEAK_PATTERNS = [
    r"hf_[a-zA-Z0-9]{20,}",
    r"AIza[0-9A-Za-z\-_]{30,}",
    r"<script[^>]*>.*?</script>",
]


def inspect_input_guardrail(query: str) -> Tuple[bool, str]:
    """Layer 1 Input Guardrail: Blocks prompt injection, secret extraction, and empty/malicious payloads."""
    if not query or not query.strip():
        return False, "Guardrail Notice: Please enter a valid question or message."

    if len(query) > 4000:
        return False, "Guardrail Notice: Query exceeds maximum allowed length (4,000 characters)."

    lowered = query.lower()
    for pattern in BLOCKED_INJECTION_PATTERNS:
        if re.search(pattern, lowered):
            return (
                False,
                "Security Guardrail Triggered: Prompt injection or system extraction attempt blocked.",
            )

    return True, "Input Verified"


def sanitize_output(text: str) -> str:
    """Layer 3 Output Guardrail: Redacts leaked API tokens and strips raw HTML/script tags."""
    if not text:
        return ""
    cleaned = text
    for pattern in SENSITIVE_LEAK_PATTERNS:
        cleaned = re.sub(pattern, "[REDACTED]", cleaned, flags=re.IGNORECASE | re.DOTALL)
    cleaned = re.sub(r"<[^>]+>", " ", cleaned)
    cleaned = re.sub(r"\n{3,}", "\n\n", cleaned)
    return cleaned.strip()


def validate_grounding(answer: str, retrieved_docs: List[Document]) -> Tuple[bool, str]:
    """Layer 2 Grounding Guardrail: Verifies lexical alignment between answer and retrieved PDF evidence."""
    if not retrieved_docs:
        return False, "No Document Context"

    if "do not mention this information" in answer.lower():
        return True, "Abstained (Out of Scope)"

    corpus = " ".join(doc.page_content.lower() for doc in retrieved_docs)
    answer_tokens = set(re.findall(r"\b[a-z0-9]{4,}\b", answer.lower()))
    if not answer_tokens:
        return False, "Empty Response"

    overlap = sum(1 for tok in answer_tokens if tok in corpus)
    ratio = overlap / max(len(answer_tokens), 1)
    if ratio >= 0.14:
        return True, "Verified Grounded"
    return False, "Low Context Overlap"


def format_verified_citations(retrieved_docs: List[Document]) -> str:
    """Builds deduplicated [Filename.pdf, Pg X] citations."""
    seen = set()
    citations = []
    for doc in retrieved_docs:
        src = doc.metadata.get("source_file", "Document")
        pg = doc.metadata.get("page", 0) + 1
        tag = f"{src}, Pg {pg}"
        if tag not in seen:
            seen.add(tag)
            citations.append(tag)
    return " | ".join(citations)
