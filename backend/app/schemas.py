from typing import Optional, List, Any
from pydantic import BaseModel


class ComplaintBase(BaseModel):
    complaint_source: Optional[str] = None
    customer_name: Optional[str] = None
    product_name: Optional[str] = None
    product_strength_grade: Optional[str] = None
    batch_lot_number: Optional[str] = None
    manufacturing_date: Optional[str] = None
    expiry_date: Optional[str] = None
    quantity_affected: Optional[str] = None
    complaint_type: Optional[str] = None
    complaint_date: Optional[str] = None
    detailed_complaint_description: Optional[str] = None
    initial_severity: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = "Pending Triage"


class ComplaintCreate(ComplaintBase):
    pass


class ComplaintUpdate(ComplaintBase):
    pass


class ComplaintOut(ComplaintBase):
    id: str
    ai_completeness_score: Optional[float] = None
    ai_missing_fields: Optional[List[str]] = None
    ai_risk_classification: Optional[str] = None
    ai_risk_justification: Optional[str] = None
    ai_duplicate_of: Optional[List[Any]] = None
    ai_capa_recommendation: Optional[str] = None
    ai_summary: Optional[str] = None
    ai_root_cause_suggestion: Optional[str] = None

    class Config:
        from_attributes = True


class ExtractTextRequest(BaseModel):
    text: str


class ChatRequest(BaseModel):
    message: str
    complaint_id: Optional[str] = None
    # Current (possibly partially filled) form state, so the assistant has context
    form_state: Optional[dict] = None
