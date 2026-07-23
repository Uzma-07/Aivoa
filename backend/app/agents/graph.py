"""
LangGraph pipeline for AI Complaint Intake.

Flow (linear pipeline, each stage enriches shared state):

    extract_fields -> check_completeness -> classify_risk -> detect_duplicates
    -> recommend_capa -> summarize -> END

Each node calls a Groq-hosted LLM (gemma2-9b-it for fast structured extraction,
llama-3.3-70b-versatile for the heavier reasoning steps) and merges structured
output back into the shared ComplaintAgentState.
"""
from langgraph.graph import StateGraph, END

from app.agents.nodes import (
    ComplaintAgentState,
    extract_fields_node,
    check_completeness_node,
    classify_risk_node,
    detect_duplicates_node,
    recommend_capa_node,
    summarize_node,
)


def build_complaint_graph():
    graph = StateGraph(ComplaintAgentState)

    graph.add_node("extract_fields", extract_fields_node)
    graph.add_node("check_completeness", check_completeness_node)
    graph.add_node("classify_risk", classify_risk_node)
    graph.add_node("detect_duplicates", detect_duplicates_node)
    graph.add_node("recommend_capa", recommend_capa_node)
    graph.add_node("summarize", summarize_node)

    graph.set_entry_point("extract_fields")
    graph.add_edge("extract_fields", "check_completeness")
    graph.add_edge("check_completeness", "classify_risk")
    graph.add_edge("classify_risk", "detect_duplicates")
    graph.add_edge("detect_duplicates", "recommend_capa")
    graph.add_edge("recommend_capa", "summarize")
    graph.add_edge("summarize", END)

    return graph.compile()


def build_analysis_graph():
    graph = StateGraph(ComplaintAgentState)
    graph.add_node("check_completeness", check_completeness_node)
    graph.add_node("classify_risk", classify_risk_node)
    graph.add_node("detect_duplicates", detect_duplicates_node)
    graph.add_node("recommend_capa", recommend_capa_node)
    graph.add_node("summarize", summarize_node)
    graph.set_entry_point("check_completeness")
    graph.add_edge("check_completeness", "classify_risk")
    graph.add_edge("classify_risk", "detect_duplicates")
    graph.add_edge("detect_duplicates", "recommend_capa")
    graph.add_edge("recommend_capa", "summarize")
    graph.add_edge("summarize", END)
    return graph.compile()


# Compiled once at import time and reused across requests
complaint_agent = build_complaint_graph()
analysis_agent = build_analysis_graph()
