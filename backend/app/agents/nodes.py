import json
import re
from typing import TypedDict, Optional, List, Any, Dict

from app.agents.groq_client import extraction_llm, reasoning_llm
from app.agents import prompts


class ComplaintAgentState(TypedDict, total=False):
    raw_text: str
    existing_complaints: List[Dict[str, Any]]
    extracted_data: Dict[str, Any]
    completeness_score: float
    missing_fields: List[str]
    completeness_notes: str
    risk_classification: str
    risk_justification: str
    recommended_priority: str
    is_duplicate: bool
    duplicate_ids: List[str]
    duplicate_reasoning: str
    root_cause_suggestion: str
    capa_recommendation: str
    summary: str
    errors: List[str]


def _safe_json_parse(raw: str) -> dict:
    """LLMs occasionally wrap JSON in markdown fences or add stray text - strip and parse."""
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(json)?", "", cleaned.strip(), flags=re.IGNORECASE).strip()
    cleaned = re.sub(r"```$", "", cleaned.strip()).strip()
    # Grab the outermost JSON object if there's stray text around it
    match = re.search(r"\{.*\}", cleaned, re.DOTALL)
    if match:
        cleaned = match.group(0)
    try:
        return json.loads(cleaned)
    except Exception:
        return {}


def extract_fields_node(state: ComplaintAgentState) -> ComplaintAgentState:
    prompt = prompts.EXTRACTION_PROMPT.format(document_text=state.get("raw_text", ""))
    resp = extraction_llm.invoke(prompt)
    data = _safe_json_parse(resp.content)
    errors = state.get("errors", [])
    if not data:
        errors.append("extract_fields_node: failed to parse extraction JSON")
    return {"extracted_data": data, "errors": errors}


def check_completeness_node(state: ComplaintAgentState) -> ComplaintAgentState:
    extracted_json = json.dumps(state.get("extracted_data", {}), indent=2)
    prompt = prompts.COMPLETENESS_PROMPT.format(extracted_json=extracted_json)
    resp = extraction_llm.invoke(prompt)
    data = _safe_json_parse(resp.content)
    return {
        "completeness_score": data.get("completeness_score", 0),
        "missing_fields": data.get("missing_fields", []),
        "completeness_notes": data.get("notes", ""),
    }


def classify_risk_node(state: ComplaintAgentState) -> ComplaintAgentState:
    complaint_json = json.dumps(state.get("extracted_data", {}), indent=2)
    prompt = prompts.RISK_CLASSIFICATION_PROMPT.format(complaint_json=complaint_json)
    resp = reasoning_llm.invoke(prompt)
    data = _safe_json_parse(resp.content)
    return {
        "risk_classification": data.get("risk_classification", state.get("extracted_data", {}).get("initial_severity")),
        "risk_justification": data.get("justification", ""),
        "recommended_priority": data.get("recommended_priority", state.get("extracted_data", {}).get("priority")),
    }


def detect_duplicates_node(state: ComplaintAgentState) -> ComplaintAgentState:
    existing = state.get("existing_complaints", [])
    if not existing:
        return {"is_duplicate": False, "duplicate_ids": [], "duplicate_reasoning": "No existing complaints to compare against."}

    new_complaint_json = json.dumps(state.get("extracted_data", {}), indent=2)
    existing_json = json.dumps(existing[:25], indent=2)  # cap context size
    prompt = prompts.DUPLICATE_CHECK_PROMPT.format(
        new_complaint_json=new_complaint_json, existing_complaints_json=existing_json
    )
    resp = reasoning_llm.invoke(prompt)
    data = _safe_json_parse(resp.content)
    return {
        "is_duplicate": data.get("is_duplicate", False),
        "duplicate_ids": data.get("duplicate_ids", []),
        "duplicate_reasoning": data.get("reasoning", ""),
    }


def recommend_capa_node(state: ComplaintAgentState) -> ComplaintAgentState:
    complaint_json = json.dumps(state.get("extracted_data", {}), indent=2)
    prompt = prompts.CAPA_PROMPT.format(complaint_json=complaint_json)
    resp = reasoning_llm.invoke(prompt)
    data = _safe_json_parse(resp.content)
    return {
        "root_cause_suggestion": data.get("root_cause_suggestion", ""),
        "capa_recommendation": data.get("capa_recommendation", ""),
    }


def summarize_node(state: ComplaintAgentState) -> ComplaintAgentState:
    complaint_json = json.dumps(state.get("extracted_data", {}), indent=2)
    prompt = prompts.SUMMARY_PROMPT.format(complaint_json=complaint_json)
    resp = reasoning_llm.invoke(prompt)
    return {"summary": resp.content.strip()}
