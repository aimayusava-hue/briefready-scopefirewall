# BriefReady — Quote-Verified Assumption Firewall

**Turn ambiguous client messages into quote-verified project briefs before writing a single line of code.**

- **Live App:** https://briefready-scopefirewall.vercel.app/
- **Backend API & Docs:** https://briefready-api-6j8c.onrender.com/docs

---

## The Problem
Freelancers, agencies, and product teams routinely lose weeks of margin to **scope creep** triggered by vague client requests (*"modern website"*, *"simple booking"*, *"ASAP"*). Standard LLM summarizers make this worse by silently hallucinating assumptions as confirmed requirements.

## How BriefReady Solves It
BriefReady acts as an **Assumption Firewall** between raw client communication and project execution:

1. **Deterministic Trap Scanner:** Flags high-risk ambiguity triggers (`ASAP`, `modern`, `simple`, `user-friendly`, unquantified scale/integrations) with concrete scope impact explanations.
2. **Quote-Verified Extraction (Adaption AI + Substring Firewall):** Extracts **Confirmed Requirements** and **Hidden Assumptions**, enforcing a strict character-by-character substring check against the raw client text so zero inferred details are ever mislabeled as confirmed facts.
3. **Interactive Scope Clarity Score:** Quantifies brief readiness (`0–100`) and recalculates in real time as you select multiple-choice resolutions in **Client Questions**.
4. **One-Click Client Handoff:** Copies structured clarification questions ready for WhatsApp/Slack/Email or exports a clean Markdown technical brief (`.md`).

---

## Architecture
- **Frontend (`/frontend`):** React 19, Vite, Tailwind CSS, Lucide Icons — deployed on **Vercel**.
- **Backend (`/backend`):** Python, FastAPI, Pydantic, Adaption AI integration with deterministic verification layer — deployed on **Render**.

---

## Local Setup

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000