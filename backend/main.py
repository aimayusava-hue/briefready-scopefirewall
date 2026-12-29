import json
import os
import re
from typing import List, Optional
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from openai import OpenAI
from pydantic import BaseModel, Field

load_dotenv()

app = FastAPI(title="BriefReady API — ScopeFirewall", version="1.0.0")

# Allow Vercel frontend & local dev to call this API without CORS issues
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Read API key from .env (supports either ADAPTION_API_KEY or LLM_API_KEY)
API_KEY = os.getenv("ADAPTION_API_KEY") or os.getenv("LLM_API_KEY")
BASE_URL = os.getenv("LLM_BASE_URL", "https://api.prod.adaptionlabs.ai/api/v1")
MODEL_NAME = os.getenv("LLM_MODEL", "glm-5.3-flash")

client = OpenAI(api_key=API_KEY, base_url=BASE_URL) if API_KEY else None


# --- Pydantic Schemas (Matches Shared JSON Contract) ---
class AnalyzeRequest(BaseModel):
    raw_text: str = Field(..., min_length=5, description="Vague client project request")


class ConfirmedItem(BaseModel):
    item: str
    quote: str
    start: int
    end: int


class UnclearItem(BaseModel):
    item: str
    quote: str
    start: int
    end: int
    risk: str


class MissingItem(BaseModel):
    field: str
    status: str = "To be confirmed"


class DeliverableItem(BaseModel):
    id: int
    task: str
    status: str  # "Confirmed" | "To be confirmed"
    done: bool = False


class ClientQuestion(BaseModel):
    question: str
    options: List[str]


class AnalyzeResponse(BaseModel):
    confirmed: List[ConfirmedItem]
    unclear: List[UnclearItem]
    missing: List[MissingItem]
    deliverables: List[DeliverableItem]
    client_questions: List[ClientQuestion]


# --- 1. Deterministic Regex Trap Scanner ---
TRAP_PATTERNS = [
    (r"\basap\b", "Subjective deadline ('ASAP') — needs an exact launch date."),
    (r"\burgent(ly)?\b", "Unquantified urgency — define exact delivery milestone."),
    (r"\bmodern\b", "Subjective design term ('modern') — requires reference links or style guide."),
    (r"\bsimple\b", "Ambiguous scope ('simple') — specify exact pages, screens, or workflows."),
    (r"\bclean\b", "Subjective UI term ('clean') — clarify layout/branding expectations."),
    (r"\buser[- ]friendly\b", "Undefined UX expectation — clarify target users and accessibility needs."),
    (r"\bcheap\b|\bbudget[- ]friendly\b|\blow[- ]cost\b", "Unbounded budget expectation — confirm exact price ceiling."),
    (r"\bfast\b|\bquick(ly)?\b", "Undefined performance or delivery speed target."),
    (r"\betc\.?\b|\band more\b|\bsomething like\b", "Open-ended scope ('etc.' / 'something like') — high scope-creep risk."),
]


def scan_regex_traps(raw_text: str) -> List[UnclearItem]:
    traps: List[UnclearItem] = []
    seen_spans = set()
    for pattern, risk_msg in TRAP_PATTERNS:
        for match in re.finditer(pattern, raw_text, flags=re.IGNORECASE):
            start, end = match.span()
            if (start, end) not in seen_spans:
                seen_spans.add((start, end))
                exact_quote = raw_text[start:end]
                traps.append(
                    UnclearItem(
                        item=f"Ambiguous term: '{exact_quote}'",
                        quote=exact_quote,
                        start=start,
                        end=end,
                        risk=risk_msg,
                    )
                )
    return traps


# --- 2. Assumption Firewall (Python Substring Quote Verifier) ---
def find_exact_span(raw_text: str, quote: str, hint_start: Optional[int] = None) -> Optional[tuple[int, int]]:
    if not quote or not quote.strip():
        return None
    # Check hinted offset first
    if hint_start is not None and 0 <= hint_start < len(raw_text):
        hint_end = hint_start + len(quote)
        if raw_text[hint_start:hint_end] == quote:
            return (hint_start, hint_end)
    # Exact substring search
    idx = raw_text.find(quote)
    if idx != -1:
        return (idx, idx + len(quote))
    # Case-insensitive fallback while preserving exact slice from raw_text
    lower_idx = raw_text.lower().find(quote.lower())
    if lower_idx != -1:
        return (lower_idx, lower_idx + len(quote))
    return None


def apply_assumption_firewall(raw_text: str, ai_data: dict, regex_traps: List[UnclearItem]) -> AnalyzeResponse:
    verified_confirmed: List[ConfirmedItem] = []
    verified_unclear: List[UnclearItem] = list(regex_traps)
    verified_missing: List[MissingItem] = []

    used_quotes = {t.quote.lower() for t in verified_unclear}

    # Verify Confirmed items: MUST exist verbatim in raw_text
    for entry in ai_data.get("confirmed", []):
        quote = str(entry.get("quote", "")).strip()
        item_desc = str(entry.get("item", "")).strip()
        span = find_exact_span(raw_text, quote, entry.get("start"))
        if span and item_desc:
            s, e = span
            verified_confirmed.append(
                ConfirmedItem(
                    item=item_desc,
                    quote=raw_text[s:e],  # Guaranteed exact slice
                    start=s,
                    end=e,
                )
            )
        elif item_desc:
            # Downgrade unquoted/assumed requirement to Missing ("To be confirmed")
            verified_missing.append(
                MissingItem(field=f"{item_desc} (assumed — not stated in request)", status="To be confirmed")
            )

    # Verify Unclear items: MUST exist verbatim in raw_text
    for entry in ai_data.get("unclear", []):
        quote = str(entry.get("quote", "")).strip()
        item_desc = str(entry.get("item", "")).strip()
        risk_desc = str(entry.get("risk", "Requires client clarification")).strip()
        span = find_exact_span(raw_text, quote, entry.get("start"))
        if span and item_desc:
            s, e = span
            exact_slice = raw_text[s:e]
            if exact_slice.lower() not in used_quotes:
                used_quotes.add(exact_slice.lower())
                verified_unclear.append(
                    UnclearItem(
                        item=item_desc,
                        quote=exact_slice,
                        start=s,
                        end=e,
                        risk=risk_desc,
                    )
                )
        elif item_desc:
            verified_missing.append(MissingItem(field=item_desc, status="To be confirmed"))

    # Deduplicate overlapping unclear spans (keep the broader/longer span)
    verified_unclear.sort(key=lambda x: (x.start, -(x.end - x.start)))
    deduped_unclear: List[UnclearItem] = []
    for item in verified_unclear:
        if not deduped_unclear or item.start >= deduped_unclear[-1].end:
            deduped_unclear.append(item)
    verified_unclear = deduped_unclear

    # Add Missing items
    seen_missing = {m.field.lower() for m in verified_missing}
    for entry in ai_data.get("missing", []):
        field_name = str(entry.get("field", "")).strip()
        if field_name and field_name.lower() not in seen_missing:
            seen_missing.add(field_name.lower())
            verified_missing.append(MissingItem(field=field_name, status="To be confirmed"))

    # Ensure core project baselines are flagged if completely omitted
    baseline_checks = [
        ("budget", "Budget range & payment terms"),
        ("deadline", "Target launch date & milestone timeline"),
        ("tech stack", "Target platform / tech stack"),
    ]
    combined_text = (
        raw_text.lower()
        + " "
        + " ".join(c.item.lower() for c in verified_confirmed)
        + " "
        + " ".join(m.field.lower() for m in verified_missing)
    )
    for keyword, label in baseline_checks:
        if keyword not in combined_text and label.lower() not in seen_missing:
            verified_missing.append(MissingItem(field=label, status="To be confirmed"))

    # Deliverables checklist
    deliverables: List[DeliverableItem] = []
    for idx, entry in enumerate(ai_data.get("deliverables", []), start=1):
        task = str(entry.get("task", "")).strip()
        if task:
            status = "Confirmed" if entry.get("status") == "Confirmed" else "To be confirmed"
            deliverables.append(DeliverableItem(id=idx, task=task, status=status, done=False))

    if not deliverables:
        deliverables.append(
            DeliverableItem(id=1, task="Scope & requirements sign-off document", status="To be confirmed", done=False)
        )

    # Client questions (plain English with A/B/C options)
    questions: List[ClientQuestion] = []
    for entry in ai_data.get("client_questions", []):
        q_text = str(entry.get("question", "")).strip()
        opts = [str(o).strip() for o in entry.get("options", []) if str(o).strip()]
        if q_text:
            if len(opts) < 2:
                opts = ["Option A: Basic / MVP", "Option B: Standard", "Option C: Custom — let's discuss"]
            questions.append(ClientQuestion(question=q_text, options=opts[:4]))

    return AnalyzeResponse(
        confirmed=verified_confirmed,
        unclear=verified_unclear,
        missing=verified_missing,
        deliverables=deliverables,
        client_questions=questions,
    )


# --- 3. LLM Extraction Prompt ---
SYSTEM_PROMPT = """You are BriefReady's Scope Analyst. Analyze a vague client project request and output STRICT JSON only (no markdown fences).
Rules:
1. "confirmed": ONLY facts explicitly stated in the request. "quote" MUST be an exact, character-for-character substring copied from the user's text. Do NOT invent or assume anything.
2. "unclear": Vague, subjective, or ambiguous phrases in the request. "quote" MUST be an exact substring copied from the user's text.
3. "missing": Critical project decisions NOT mentioned in the text (e.g., budget, exact deadline, user roles, integrations, hosting, content readiness).
4. "deliverables": Concrete tasks implied by the request. Mark "status" as "Confirmed" ONLY if directly stated, otherwise "To be confirmed".
5. "client_questions": 3 to 5 plain-English, non-jargon questions for the client to resolve unclear/missing items, each with 3 multiple-choice options (A, B, C).

Output JSON schema:
{
  "confirmed": [{"item": "string", "quote": "exact substring from input"}],
  "unclear": [{"item": "string", "quote": "exact substring from input", "risk": "why this causes scope creep"}],
  "missing": [{"field": "string"}],
  "deliverables": [{"task": "string", "status": "Confirmed | To be confirmed"}],
  "client_questions": [{"question": "string", "options": ["A: ...", "B: ...", "C: ..."]}]
}"""


def extract_with_llm(raw_text: str) -> dict:
    if not client or API_KEY == "paste_your_key_here":
        raise RuntimeError("API key not configured")

    completion = client.chat.completions.create(
        model=MODEL_NAME,
        temperature=0.1,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Client Request:\n{raw_text}"},
        ],
    )
    content = completion.choices[0].message.content.strip()
    # Strip accidental ```json fences if model includes them
    content = re.sub(r"^```(?:json)?\s*|\s*```$", "", content, flags=re.DOTALL).strip()
    return json.loads(content)


def deterministic_fallback(raw_text: str) -> dict:
    """Zero-failure fallback if LLM times out or key isn't set yet."""
    sentences = [s.strip() for s in re.split(r"[.!?\n]+", raw_text) if len(s.strip()) > 3]
    confirmed = [{"item": f"Stated requirement: {s}", "quote": s} for s in sentences[:2]]
    return {
        "confirmed": confirmed,
        "unclear": [],
        "missing": [
            {"field": "Exact delivery deadline & milestones"},
            {"field": "Approved budget range"},
            {"field": "Design & reference examples"},
        ],
        "deliverables": [
            {"task": "Core functional prototype based on stated request", "status": "To be confirmed"},
            {"task": "Final review & deployment", "status": "To be confirmed"},
        ],
        "client_questions": [
            {
                "question": "What is your target launch date for the first working version?",
                "options": ["Within 1 week", "Within 2–4 weeks", "Flexible / No fixed date"],
            },
            {
                "question": "Which best describes your budget range for this project?",
                "options": ["Starter / MVP budget", "Standard production budget", "Need an estimate first"],
            },
            {
                "question": "Do you already have branding, copy, and design references ready?",
                "options": ["Yes, everything is ready", "Partially ready", "Need help creating them"],
            },
        ],
    }


# --- API Endpoints ---
@app.get("/health")
def health_check():
    return {"status": "ok", "service": "BriefReady Assumption Firewall"}


@app.post("/api/analyze", response_model=AnalyzeResponse)
def analyze_brief(payload: AnalyzeRequest):
    raw_text = payload.raw_text.strip()
    if not raw_text:
        raise HTTPException(status_code=400, detail="raw_text cannot be empty")

    regex_traps = scan_regex_traps(raw_text)

    try:
        ai_data = extract_with_llm(raw_text)
    except Exception:
        ai_data = deterministic_fallback(raw_text)

    return apply_assumption_firewall(raw_text, ai_data, regex_traps)