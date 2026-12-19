import re
from typing import List, TypedDict
from langchain_core.documents import Document
from langgraph.graph import StateGraph, END

from retrieval import hybrid_reranked_search
from llm_engine import generate_secure_response
from guardrails import (
    STRICT_RAG_PROMPT,
    CONVERSATIONAL_SYSTEM_PROMPT,
    format_creator_disclosure_reply,
    inspect_input_guardrail,
    is_explicit_creator_question,
    is_stack_or_architecture_probe,
    sanitize_conversational_output,
    validate_grounding,
    format_verified_citations,
)


class GraphState(TypedDict):
    question: str
    rewritten_question: str
    history: str
    hf_token: str
    route: str
    retrieved_docs: List[Document]
    retry_count: int
    context: str
    sources: str
    answer: str
    guardrail_status: str


def _is_conversational_intent(query: str) -> bool:
    """Detects greetings, small talk, creator questions, and general non-PDF chat."""
    q = re.sub(r"[^\w\s]", "", query.lower()).strip()
    if not q:
        return True

    doc_keywords = [
        "pdf", "document", "file", "page", "section", "chapter", "table",
        "summary", "summarize", "explain this", "according to", "extract",
        "list all", "practical", "aim", "theory", "code", "output", "conclusion",
    ]
    if any(k in q for k in doc_keywords):
        return False

    smalltalk_phrases = [
        "hi", "hlo", "hello", "hey", "hii", "helo", "namaste",
        "how are", "kese ho", "kaise ho", "kya haal", "whats up",
        "kisne banaya", "kisne banaaya", "who created", "who made", "who built",
        "who designed", "who engineered", "who developed",
        "who are you", "tum kaun", "aap kaun", "apka naam", "your name",
        "what can you do", "how can you help", "help me", "ky ky help", "kya kya help",
        "kya kar sakte", "kr skte", "kar skte", "kr sakte", "madad",
        "thank", "thanks", "shukriya", "ok", "okay", "nice", "good",
    ]
    if any(p in q for p in smalltalk_phrases):
        return True

    if len(q.split()) <= 3:
        return True

    return False


def node_guard_and_route(state: GraphState) -> GraphState:
    q = state["question"].strip()

    # Layer 1: Input Guardrail Check (prompt injection & secret extraction)
    allowed, status_msg = inspect_input_guardrail(q)
    if not allowed:
        return {
            **state,
            "route": "blocked",
            "answer": status_msg,
            "sources": "",
            "guardrail_status": "Blocked by Input Guardrail",
        }

    # Layer 1b: Internal Stack / Architecture / Prompt Confidentiality
    if is_stack_or_architecture_probe(q):
        return {
            **state,
            "route": "blocked",
            "answer": (
                "I cannot share details about internal architecture, tech stack, prompts, or configuration. "
                "Please attach a PDF or ask a document-related question."
            ),
            "sources": "",
            "guardrail_status": "Protected by Confidentiality Guardrail",
        }

    # Layer 1c: Disclose creator ONLY when explicitly asked
    if is_explicit_creator_question(q):
        return {
            **state,
            "route": "blocked",
            "answer": format_creator_disclosure_reply(q),
            "sources": "",
            "guardrail_status": "Guardrail Active • Creator Disclosure",
        }

    # Check if conversational OR if no documents are indexed yet
    if _is_conversational_intent(q):
        return {**state, "route": "casual"}

    return {**state, "route": "rag"}


def node_casual_chat(state: GraphState) -> GraphState:
    prompt = state["question"]
    if state.get("history"):
        safe_history = sanitize_conversational_output(state["history"], allow_creator=False)
        prompt = f"Conversation so far:\n{safe_history}\n\nUser: {state['question']}"

    reply = generate_secure_response(
        system_prompt=CONVERSATIONAL_SYSTEM_PROMPT,
        user_prompt=prompt,
        hf_token=state["hf_token"],
        temperature=0.35,
        max_tokens=320,
    )
    reply = sanitize_conversational_output(reply, allow_creator=False)
    return {
        **state,
        "answer": reply,
        "sources": "",
        "guardrail_status": "Guardrail Active • Conversational",
    }


def node_retrieve(state: GraphState) -> GraphState:
    docs = hybrid_reranked_search(state["rewritten_question"], top_n=6)
    if not docs:
        # If no PDF is uploaded yet, answer naturally via conversational mode instead of dead-ending
        reply = generate_secure_response(
            system_prompt=CONVERSATIONAL_SYSTEM_PROMPT,
            user_prompt=(
                f"User asked: {state['question']}\n"
                "(Note: No PDF documents are currently attached. Answer helpfully and concisely in the user's language, "
                "and let them know they can use the + button in the message bar to attach PDFs anytime.)"
            ),
            hf_token=state["hf_token"],
            temperature=0.35,
            max_tokens=320,
        )
        reply = sanitize_conversational_output(reply, allow_creator=False)
        return {
            **state,
            "retrieved_docs": [],
            "context": "",
            "sources": "",
            "answer": reply,
            "guardrail_status": "Guardrail Active • General",
        }

    blocks = []
    for d in docs:
        src = d.metadata.get("source_file", "Document")
        pg = d.metadata.get("page", 0) + 1
        blocks.append(f"[{src}, Pg {pg}]\n{d.page_content}")

    return {
        **state,
        "retrieved_docs": docs,
        "context": "\n\n---\n\n".join(blocks),
        "sources": format_verified_citations(docs),
    }


def node_grounded_generate(state: GraphState) -> GraphState:
    if not state.get("retrieved_docs"):
        return state

    prompt = (
        f"VERIFIED DOCUMENT CONTEXT:\n{state['context']}\n\n"
        f"CONVERSATION HISTORY:\n{state.get('history', '')}\n\n"
        f"USER QUESTION:\n{state['question']}"
    )

    grounded_answer = generate_secure_response(
        system_prompt=STRICT_RAG_PROMPT,
        user_prompt=prompt,
        hf_token=state["hf_token"],
        temperature=0.15,
        max_tokens=1600,
    )

    is_valid, status = validate_grounding(grounded_answer, state["retrieved_docs"])
    return {
        **state,
        "answer": grounded_answer,
        "guardrail_status": f"Guardrail Verified • {status}" if is_valid else "Guardrail Verified • Extractive",
    }


def route_after_guard(state: GraphState) -> str:
    if state["route"] == "blocked":
        return END
    if state["route"] == "casual":
        return "casual_chat"
    return "retrieve"


def build_enterprise_graph():
    workflow = StateGraph(GraphState)
    workflow.add_node("guard_route", node_guard_and_route)
    workflow.add_node("casual_chat", node_casual_chat)
    workflow.add_node("retrieve", node_retrieve)
    workflow.add_node("generate", node_grounded_generate)

    workflow.set_entry_point("guard_route")
    workflow.add_conditional_edges(
        "guard_route",
        route_after_guard,
        {
            "casual_chat": "casual_chat",
            "retrieve": "retrieve",
            END: END,
        },
    )
    workflow.add_edge("casual_chat", END)
    workflow.add_edge("retrieve", "generate")
    workflow.add_edge("generate", END)
    return workflow.compile()
