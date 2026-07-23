# AIVOA — AI-Powered Customer Complaint Management System

Round 1 Full Stack Developer Assessment — pharmaceutical (API & FDF) Quality Management System (QMS)
Customer Complaint module, with an AI intake assistant that reads a complaint document/email and
auto-fills the structured complaint form, plus a set of bonus AI QA features.

---

## 1. What this is

A pharmaceutical manufacturer's QMS needs a **Customer Complaint** module: whenever a customer
reports a product quality issue, someone in Quality logs it into a structured record (source,
product, batch, complaint type, severity, priority, etc.) so it can be triaged, investigated, and
tracked to CAPA closure. Normally this data entry is manual and slow — the complaint usually
arrives as an unstructured email, PDF, or phone note.

This project adds an **AI Complaint Intake Assistant**: the user drags in the raw complaint
document (or pastes the text), and a LangGraph agent pipeline (backed by Groq LLMs) extracts the
structured fields, auto-fills the form, and runs a set of QA-support checks, so the reviewer can
verify/edit rather than type everything from scratch.

## 2. Architecture

```
frontend/  React 18 + Redux Toolkit + Tailwind (Vite)
backend/   FastAPI + SQLAlchemy + LangGraph + Groq (langchain-groq)
database/  Postgres (or SQLite for a zero-config local demo)
```

```
 ┌─────────────────────┐      REST (JSON / multipart)      ┌──────────────────────┐
 │   React Frontend     │ ─────────────────────────────────▶ │   FastAPI Backend     │
 │  - ComplaintForm      │                                    │  /api/complaints (CRUD)│
 │  - AIAssistantPanel   │ ◀───────────────────────────────── │  /api/ai/* (AI agent)  │
 │  - Redux store         │                                    └───────────┬───────────┘
 └─────────────────────┘                                                │
                                                                          ▼
                                                          ┌───────────────────────────┐
                                                          │   LangGraph Agent Pipeline  │
                                                          │  extract_fields             │
                                                          │  → check_completeness       │
                                                          │  → classify_risk            │
                                                          │  → detect_duplicates        │
                                                          │  → recommend_capa           │
                                                          │  → summarize                 │
                                                          └───────────┬───────────────┘
                                                                          ▼
                                                             Groq API (gemma2-9b-it /
                                                             llama-3.3-70b-versatile)
```

### Why this pipeline shape
Each pipeline stage is a separate LangGraph node with its own prompt and its own model choice, so
the reasoning is inspectable and testable stage-by-stage (and any stage can be swapped/re-run
independently — see `/api/ai/analyze`, which re-runs everything **except** extraction when a user
edits the form manually). `gemma2-9b-it` is used for the cheap/fast structured-JSON steps
(extraction, completeness check); `llama-3.3-70b-versatile` is used for the steps that benefit
from stronger reasoning (risk classification, duplicate reasoning, CAPA drafting, summarization).

## 3. Implemented functionality

### Core (per demo video / reference UI)
- **Two-panel intake screen**: complaint form on the left, "AI Complaint Intake Assistant" on the right.
- **Drag-and-drop or click-to-browse** document upload (PDF / DOCX / TXT / EML).
- **Paste complaint text/email** as an alternative to uploading a file.
- **Extraction progress indicator** while the AI pipeline runs.
- AI-extracted fields are **visually highlighted** on the form (blue outline) so the reviewer can
  see what the AI filled in vs. what's still empty, and can edit any field freely afterward.
- **Save Complaint** persists the record to the database; **Reset Form** clears everything.
- **Chat box** ("Ask me anything about this complaint") grounded in the current form state —
  reviewers can ask the assistant questions or ask it to reason about the complaint.

### Bonus AI features (all implemented as LangGraph nodes)
| Feature | What it does |
|---|---|
| **Complaint Completeness Checker** | Scores 0–100% completeness against required QMS fields and lists exactly what's missing. |
| **AI Risk Classification** | Classifies Critical/Major/Minor risk with a GMP/ICH-Q9-style justification, and a recommended priority. |
| **Duplicate Complaint Detection** | Compares the new complaint against recent complaints already in the DB (same product/batch/defect pattern) and flags likely duplicates. |
| **CAPA Recommendation** | Drafts a preliminary root-cause hypothesis + corrective/preventive action suggestions for the QA team to review. |
| **Complaint Summary** | 2–3 sentence plain-language summary for quick triage. |
| **Complaints Log dashboard** | A second screen listing all saved complaints with severity/priority badges (extra, beyond the assignment scope). |

All of the above run automatically right after extraction, and can be **re-run on demand** via the
"Run AI Insights" button after a reviewer manually edits the form (useful if, e.g., they correct
the batch number and want risk/duplicate checks to reflect the correction).

## 4. Tech stack (as mandated)
- **Frontend:** React 18 + Redux Toolkit, Tailwind CSS, Google Inter font, Vite.
- **Backend:** Python, FastAPI.
- **AI agent framework:** LangGraph (`langgraph`), orchestrating Groq-hosted LLMs.
- **LLMs:** Groq `gemma2-9b-it` (extraction / completeness) and `llama-3.3-70b-versatile`
  (risk / duplicates / CAPA / summary / chat), via `langchain-groq`.
- **Database:** SQLAlchemy ORM — works with Postgres (mandated) out of the box, and falls back to
  SQLite with zero config for a quick local demo (see `.env`).

## 5. Project structure

```
aivoa-complaint-management/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app, CORS, router registration
│   │   ├── config.py            # env-driven settings
│   │   ├── database.py          # SQLAlchemy engine/session
│   │   ├── models.py            # Complaint, ChatMessage ORM models
│   │   ├── schemas.py           # Pydantic request/response schemas
│   │   ├── routers/
│   │   │   ├── complaints.py    # CRUD REST endpoints
│   │   │   └── ai.py            # extraction / analysis / chat endpoints
│   │   ├── agents/
│   │   │   ├── groq_client.py   # ChatGroq LLM clients (gemma2-9b-it, llama-3.3-70b-versatile)
│   │   │   ├── prompts.py       # all prompt templates
│   │   │   ├── nodes.py         # LangGraph node functions + shared state
│   │   │   └── graph.py         # StateGraph wiring (the LangGraph pipeline)
│   │   └── utils/
│   │       └── document_parser.py  # PDF / DOCX / EML / TXT -> plain text
│   ├── sample_data/              # sample complaint email/pdf/text for demo
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.jsx
│   │   ├── components/           # ComplaintForm, AIAssistantPanel, FileUpload, ChatBox, ...
│   │   ├── store/                 # Redux Toolkit slices (complaintSlice, aiSlice)
│   │   └── api/axiosClient.js
│   ├── package.json
│   └── tailwind.config.js
├── docker-compose.yml            # optional one-command run (Postgres + backend + frontend)
└── README.md
```

## 6. Setup & running locally

### Prerequisites
- Python 3.11+
- Node.js 20+
- A free Groq API key: https://console.groq.com/keys

### 6.1 Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# then edit .env and paste your GROQ_API_KEY
# DATABASE_URL defaults to a local SQLite file - fine for the demo.
# To use Postgres instead, set DATABASE_URL=postgresql://user:pass@localhost:5432/aivoa_complaints

uvicorn app.main:app --reload --port 8000
```
Backend runs at `http://localhost:8000` (interactive API docs at `/docs`).

### 6.2 Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

### 6.3 Or with Docker Compose (Postgres included)
```bash
cp backend/.env.example backend/.env   # add your GROQ_API_KEY
docker compose up --build
```

## 7. Trying it out
1. Open `http://localhost:5173`.
2. In the right-hand "AI Complaint Intake Assistant" panel, either:
   - drag in one of the sample files from `backend/sample_data/` (an email `.txt`, a structured
     `.txt`, or the generated `.pdf`), or
   - click "Paste Complaint Text / Email" and paste in the contents of a sample file.
3. Watch the extraction progress, then see the form auto-fill (highlighted fields) and the
   **AI Insights** panel appear below the form (completeness score, risk classification, duplicate
   check, draft CAPA, summary).
4. Edit any field, then click **Run AI Insights** to re-run the checks on your edits.
5. Click **Save Complaint** to persist it, then check the **Complaints Log** tab.
6. Try the chat box — ask e.g. "What severity would you assign and why?"

Sample data for a **duplicate-detection** demo: save the packaging-defect complaint first, then
extract/save a second complaint referencing the *same batch number* to see it get flagged.

## 8. Key design decisions
- **LangGraph as an explicit pipeline, not a single mega-prompt.** Each QA concern (extraction,
  completeness, risk, duplicates, CAPA, summary) is its own node with its own focused prompt and
  its own expected JSON schema. This keeps prompts small/reliable, makes failures isolable (one
  stage's parse failure doesn't take down the others), and mirrors how a real QMS reviewer would
  actually work through a complaint step by step.
- **Two entry points into the same node functions** (`complaint_agent` starting at extraction,
  `analysis_agent` starting at completeness) so re-running AI insights on a manually-edited form
  doesn't require a source document.
- **Model selection per task**: the small, fast `gemma2-9b-it` handles pure extraction and
  completeness checks (rule-following, format-following tasks); the larger
  `llama-3.3-70b-versatile` is reserved for the more judgment-heavy steps.
- **Frontend mirrors the reference UI's two-panel layout** intentionally, since that layout (form +
  live AI assistant side-by-side) is the actual UX the assignment is testing for, but component
  boundaries (FileUpload, ChatBox, AIAssistantPanel, ComplaintForm) are kept independent so any one
  piece (e.g. the chat) is easy to reuse or extend.
- **Graceful JSON parsing** (`_safe_json_parse` in `nodes.py`): Groq models occasionally wrap JSON
  in markdown fences; the parser strips fences and extracts the outermost `{...}` block before
  parsing, so a formatting quirk doesn't break the pipeline.
- **SQLite fallback for `DATABASE_URL`** so a reviewer can run the whole thing in under two minutes
  without standing up Postgres, while the code path fully supports Postgres/MySQL via
  SQLAlchemy for the mandated production setup.

## 9. Notes on scope
- OCR / production-grade document parsing is intentionally out of scope (per the assignment) —
  `document_parser.py` does straightforward text extraction from PDF/DOCX/EML/TXT via `pypdf` /
  `python-docx` / the standard library `email` module.
  Uploaded files with real image-only content are not text-extracted.
- Duplicate detection uses semantic reasoning by the LLM over the most recent 50 complaints in the
  DB (product name, batch/lot, complaint type, description snippet) rather than a vector index —
  appropriate for the scale of a take-home demo; a production version would add embeddings +
  a vector store for scale.

## 10. Demo video
See the submitted 10–15 minute walkthrough covering: all implemented AI tools, the frontend
workflow, code flow/architecture, the LangGraph pipeline in detail, and key design decisions.
