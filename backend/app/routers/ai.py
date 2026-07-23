from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.database import get_db
from app import models, schemas
from app.utils.document_parser import extract_text_from_file
from app.agents.graph import complaint_agent, analysis_agent
from app.agents.groq_client import reasoning_llm
from app.agents.prompts import CHAT_SYSTEM_PROMPT
import json

router = APIRouter(prefix="/api/ai", tags=["ai"])


def _existing_complaints_context(db: Session, exclude_id: str = None):
    q = db.query(models.Complaint)
    if exclude_id:
        q = q.filter(models.Complaint.id != exclude_id)
    rows = q.order_by(desc(models.Complaint.created_at)).limit(50).all()
    out = []
    for r in rows:
        out.append(
            {
                "id": r.id,
                "product_name": r.product_name,
                "batch_lot_number": r.batch_lot_number,
                "complaint_type": r.complaint_type,
                "description_snippet": (r.detailed_complaint_description or "")[:200],
            }
        )
    return out


@router.post("/extract-file")
async def extract_from_file(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """Fast path used by the drag-and-drop uploader: parses the document and runs the
    full LangGraph pipeline (extraction + completeness + risk + duplicates + CAPA + summary)."""
    file_bytes = await file.read()
    try:
        raw_text = extract_text_from_file(file.filename, file_bytes)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not parse file: {e}")

    if not raw_text.strip():
        raise HTTPException(status_code=400, detail="No extractable text found in document")

    result = complaint_agent.invoke(
        {"raw_text": raw_text, "existing_complaints": _existing_complaints_context(db)}
    )
    return _format_pipeline_result(result, raw_text)


@router.post("/extract-text")
async def extract_from_text(payload: schemas.ExtractTextRequest, db: Session = Depends(get_db)):
    """Same pipeline, but for pasted complaint text / email content."""
    if not payload.text.strip():
        raise HTTPException(status_code=400, detail="text is empty")

    result = complaint_agent.invoke(
        {"raw_text": payload.text, "existing_complaints": _existing_complaints_context(db)}
    )
    return _format_pipeline_result(result, payload.text)


@router.post("/analyze")
async def analyze_form(payload: schemas.ComplaintCreate, db: Session = Depends(get_db)):
    """Re-run AI insights (completeness / risk / duplicates / CAPA / summary) on a
    manually filled or edited form, without re-extraction."""
    extracted_data = payload.model_dump()
    result = analysis_agent.invoke(
        {"extracted_data": extracted_data, "existing_complaints": _existing_complaints_context(db)}
    )
    return _format_pipeline_result(result, "")


def _format_pipeline_result(result: dict, raw_text: str):
    return {
        "extracted_data": result.get("extracted_data", {}),
        "raw_text": raw_text,
        "completeness": {
            "score": result.get("completeness_score", 0),
            "missing_fields": result.get("missing_fields", []),
            "notes": result.get("completeness_notes", ""),
        },
        "risk": {
            "classification": result.get("risk_classification"),
            "justification": result.get("risk_justification"),
            "recommended_priority": result.get("recommended_priority"),
        },
        "duplicates": {
            "is_duplicate": result.get("is_duplicate", False),
            "duplicate_ids": result.get("duplicate_ids", []),
            "reasoning": result.get("duplicate_reasoning", ""),
        },
        "capa": {
            "root_cause_suggestion": result.get("root_cause_suggestion", ""),
            "capa_recommendation": result.get("capa_recommendation", ""),
        },
        "summary": result.get("summary", ""),
        "errors": result.get("errors", []),
    }


@router.post("/chat")
async def chat(payload: schemas.ChatRequest, db: Session = Depends(get_db)):
    """Free-form assistant chat, grounded in the current form state, shown in the
    'Ask me anything about this complaint' box."""
    form_context = json.dumps(payload.form_state or {}, indent=2)
    messages = [
        ("system", CHAT_SYSTEM_PROMPT + f"\n\nCurrent form state:\n{form_context}"),
        ("human", payload.message),
    ]
    resp = reasoning_llm.invoke(messages)

    if payload.complaint_id:
        db.add(models.ChatMessage(complaint_id=payload.complaint_id, role="user", content=payload.message))
        db.add(models.ChatMessage(complaint_id=payload.complaint_id, role="assistant", content=resp.content))
        db.commit()

    return {"reply": resp.content}
