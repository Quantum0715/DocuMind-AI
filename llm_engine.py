import logging
import re
from typing import List, Optional, Tuple
import requests
from huggingface_hub import InferenceClient
from huggingface_hub.errors import HfHubHTTPError

from config import (
    GEMINI_MODELS,
    GEMINI_OPENAI_URL,
    OPEN_SOURCE_LLMS,
    get_gemini_api_key,
)
from guardrails import (
    format_creator_disclosure_reply,
    is_explicit_creator_question,
    is_hinglish_or_hindi,
    sanitize_conversational_output,
    sanitize_output,
)

logger = logging.getLogger(__name__)


def _extract_latest_query(user_prompt: str) -> str:
    if "USER QUESTION:" in user_prompt:
        return user_prompt.split("USER QUESTION:", 1)[1].strip()
    if "User:" in user_prompt:
        return user_prompt.rsplit("User:", 1)[1].strip()
    if "User asked:" in user_prompt:
        line = user_prompt.split("User asked:", 1)[1].splitlines()[0]
        return line.strip()
    return user_prompt.strip()


def _smart_fallback(user_prompt: str, error_note: Optional[str] = None) -> str:
    if "VERIFIED DOCUMENT CONTEXT:" in user_prompt:
        ctx_part = user_prompt.split("VERIFIED DOCUMENT CONTEXT:", 1)[1]
        if "USER QUESTION:" in ctx_part:
            ctx_part = ctx_part.split("USER QUESTION:", 1)[0]

        blocks = [b.strip() for b in ctx_part.split("---") if b.strip()]
        if blocks:
            lines = ["**Verified Findings from Attached Documents:**\n"]
            for b in blocks[:4]:
                clean_b = re.sub(r"<[^>]+>", " ", b)
                clean_b = re.sub(r"\s+", " ", clean_b).strip()
                lines.append(f"- {clean_b[:420]}...")
            return sanitize_output("\n".join(lines))

    raw_q = _extract_latest_query(user_prompt)
    latest_q = raw_q.lower()
    hinglish = is_hinglish_or_hindi(raw_q)

    if is_explicit_creator_question(raw_q):
        return format_creator_disclosure_reply(raw_q)

    if any(w in latest_q for w in ["how are", "kese ho", "kaise ho", "kya haal", "whats up", "what's up"]):
        return (
            "Main bilkul theek hoon! Aap kaise hain? PDF analysis ke liye message bar ke **+** button se document attach kar sakte hain."
            if hinglish
            else "I'm doing great! Feel free to chat or use the **+** button in the message bar to attach PDFs for document analysis."
        )

    capability_triggers = [
        "who are you", "tum kaun", "aap kaun", "what can you do", "how can you help",
        "ky ky help", "kya kya help", "kya kar sakte", "kr skte", "kar skte",
        "kr sakte", "madad", "features",
    ]
    if any(w in latest_q for w in capability_triggers):
        return sanitize_conversational_output(
            "Main **DocuMind AI** hoon. Main aapki attached PDFs padhkar summary bana sakta hoon, important points aur tables nikaal sakta hoon, aur aapke sawalon ke page-cited jawab de sakta hoon. Shuru karne ke liye **+** button se PDF attach karein."
            if hinglish
            else "I'm **DocuMind AI**. I can read your attached PDFs, summarize key sections, extract important details and tables, and answer questions with page citations. Use the **+** button in the message bar to attach a PDF anytime."
        )

    if any(w in latest_q for w in ["thank", "thanks", "shukriya", "thx"]):
        return (
            "Aapka swagat hai! Kisi document ke baare mein poochna ho toh zaroor batayein."
            if hinglish
            else "You're welcome! Let me know anytime you'd like to analyze a document."
        )

    if re.search(r"\b(hi|hlo|hello|hey|hii|helo|namaste)\b", latest_q):
        return (
            "Namaste! Main **DocuMind AI** hoon. Bataiye aaj main aapki PDFs samajhne ya questions answer karne mein kaise madad karoon?"
            if hinglish
            else "Hello! I'm **DocuMind AI**. How can I help you with your documents today?"
        )

    return (
        "Main **DocuMind AI** hoon. Aap mujhse normal baat kar sakte hain ya **+** button se PDF attach karke document-based questions pooch sakte hain."
        if hinglish
        else "I'm **DocuMind AI**. You can chat naturally or attach PDFs using the **+** button for page-cited document answers."
    )


def _format_hf_error(exc: Exception) -> str:
    if isinstance(exc, HfHubHTTPError) and exc.response is not None:
        status = exc.response.status_code
        if status == 402:
            return (
                "Live Hugging Face Router call returned HTTP 402 Payment Required "
                "(Inference Providers credits exhausted; purchase credits or subscribe to HF PRO)."
            )
        if status in (401, 403):
            return f"Live Hugging Face Router call returned HTTP {status} (check HF_TOKEN validity/permissions)."
        return f"Live Hugging Face Router call returned HTTP {status}."
    return f"Live Hugging Face Router call failed ({type(exc).__name__})."


def _try_gemini_completion(
    system_prompt: str,
    user_prompt: str,
    gemini_key: str,
    temperature: float,
    max_tokens: int,
) -> Tuple[Optional[str], Optional[str]]:
    if not gemini_key or gemini_key == "YAHAN_PASTE_KARO":
        return None, "GEMINI_API_KEY is not configured yet in secrets or environment."

    headers = {
        "Authorization": f"Bearer {gemini_key}",
        "Content-Type": "application/json",
    }
    last_err: Optional[str] = None
    for model_id in GEMINI_MODELS:
        try:
            resp = requests.post(
                GEMINI_OPENAI_URL,
                headers=headers,
                json={
                    "model": model_id,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                    "temperature": temperature,
                    "max_tokens": max_tokens,
                },
                timeout=30.0,
            )
            if resp.status_code == 200:
                payload = resp.json()
                choices = payload.get("choices") or []
                if choices:
                    raw_text = (choices[0].get("message") or {}).get("content") or ""
                    raw_text = re.sub(r"<think>.*?</think>", "", raw_text, flags=re.DOTALL)
                    if raw_text.strip():
                        return sanitize_output(raw_text), None
                last_err = f"Gemini model {model_id} returned an empty response."
            else:
                last_err = f"Gemini API returned HTTP {resp.status_code} for {model_id}."
            logger.warning("%s", last_err)
        except Exception as exc:
            last_err = f"Gemini API request failed for {model_id} ({type(exc).__name__})."
            logger.warning("%s", last_err)
    return None, last_err


def generate_secure_response(
    system_prompt: str,
    user_prompt: str,
    hf_token: str,
    temperature: float = 0.2,
    max_tokens: int = 1400,
) -> str:
    last_error_note: Optional[str] = None

    # 1. Primary provider: Google Gemini OpenAI-compatible API
    gemini_key = get_gemini_api_key()
    gemini_text, gemini_err = _try_gemini_completion(
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        gemini_key=gemini_key,
        temperature=temperature,
        max_tokens=max_tokens,
    )
    if gemini_text:
        return gemini_text
    if gemini_err:
        last_error_note = gemini_err

    # 2. Secondary fallback: Hugging Face Router
    token = (hf_token or "").strip()
    if token:
        client = InferenceClient(provider="auto", token=token, timeout=30.0)
        for model_id in OPEN_SOURCE_LLMS:
            try:
                completion = client.chat.completions.create(
                    model=model_id,
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                    temperature=temperature,
                    max_tokens=max_tokens,
                )
                if not completion.choices:
                    continue
                raw_text = completion.choices[0].message.content or ""
                raw_text = re.sub(r"<think>.*?</think>", "", raw_text, flags=re.DOTALL)
                if raw_text.strip():
                    return sanitize_output(raw_text)
            except Exception as exc:
                last_error_note = _format_hf_error(exc)
                logger.warning("Model %s failed on Hugging Face Router: %s", model_id, last_error_note)
                continue
    elif not last_error_note:
        last_error_note = "Neither GEMINI_API_KEY nor HF_TOKEN is configured; showing fallback response."

    return _smart_fallback(user_prompt, error_note=last_error_note)


def generate_contextual_suggestions(sample_text: str, hf_token: str) -> List[Tuple[str, str]]:
    return [
        ("Executive Summary", "Provide a structured executive summary of the uploaded document."),
        ("Tables & Key Records", "Extract all important tables, codes, metrics, or structured lists from the document."),
        ("Rules & Highlights", "What are the key rules, requirements, or critical highlights in this document?"),
    ]
