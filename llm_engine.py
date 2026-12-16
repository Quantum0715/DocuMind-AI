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
from guardrails import sanitize_output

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
    suffix = f"\n\n> *Note: {error_note}*" if error_note else ""
    if "VERIFIED DOCUMENT CONTEXT:" in user_prompt:
        ctx_part = user_prompt.split("VERIFIED DOCUMENT CONTEXT:", 1)[1]
        if "USER QUESTION:" in ctx_part:
            ctx_part = ctx_part.split("USER QUESTION:", 1)[0]

        blocks = [b.strip() for b in ctx_part.split("---") if b.strip()]
        if blocks:
            lines = ["**Verified Findings from Uploaded Documents:**\n"]
            for b in blocks[:4]:
                clean_b = re.sub(r"<[^>]+>", " ", b)
                clean_b = re.sub(r"\s+", " ", clean_b).strip()
                lines.append(f"- {clean_b[:420]}...")
            return sanitize_output("\n".join(lines)) + suffix

    latest_q = _extract_latest_query(user_prompt).lower()

    creator_triggers = [
        "developer", "creator", "owner", "founder", "author",
        "kisne banaya", "kisne banaaya", "banaya kisne", "banaaya kisne",
        "who created", "who made", "who built", "who developed", "who designed",
    ]
    if any(w in latest_q for w in creator_triggers):
        return (
            "Mujhe **Mohini Shukla** ne design aur develop kiya hai. Main **DocuMind AI** hoon — "
            "ek Enterprise Document Intelligence assistant jo aapki PDFs ko analyze karke verified, page-cited answers deta hai."
            + suffix
        )

    if any(w in latest_q for w in ["docu bhoku", "docu bhocu", "nickname", "bol sakti", "bol skti", "bula sakti", "bula skti"]):
        return (
            "Bilkul! Aap mujhe pyar se **Docu Bhoku** bula sakti hain — "
            "bas documents analyze karte waqt main aapka full-power **DocuMind AI** hi rahunga!"
            + suffix
        )

    if any(w in latest_q for w in ["how are", "kese ho", "kaise ho", "kya haal", "whats up", "what's up"]):
        return (
            "Main bilkul badhiya hoon, poochhne ke liye shukriya! Aap kaise hain? "
            "Aap mujhse normal baat kar sakte hain ya message bar ke + button se PDF attach karke koi bhi document question poochh sakte hain."
            + suffix
        )

    if any(w in latest_q for w in ["who are you", "tum kaun", "aap kaun", "what can you do", "kya kar sakte", "features"]):
        return (
            "Main **DocuMind AI** hoon. Main aapki uploaded PDFs se layout-aware text aur tables extract karta hoon, "
            "hybrid semantic search se exact chunks dhoondhta hoon, aur har answer ke saath page-level citation deta hoon."
            + suffix
        )

    if any(w in latest_q for w in ["thank", "thanks", "shukriya", "thx"]):
        return (
            "Aapka swagat hai! Agar aapko kisi document ka summary, table, ya specific answer chahiye toh zaroor poochhein."
            + suffix
        )

    return (
        "Hello! Main **DocuMind AI** hoon. Aap mujhse normal conversation bhi kar sakte hain, "
        "aur message bar mein + button use karke PDF attach karke kisi bhi document se page-verified answers bhi nikaal sakte hain."
        + suffix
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
