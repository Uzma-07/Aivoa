from langchain_groq import ChatGroq
from app.config import settings

# gemma2-9b-it: fast, cheap model -> used for structured extraction / completeness checks
extraction_llm = ChatGroq(
    api_key=settings.GROQ_API_KEY,
    model=settings.GROQ_EXTRACTION_MODEL,
    temperature=0,
)

# llama-3.3-70b-versatile: stronger reasoning model -> used for risk classification,
# CAPA recommendation, duplicate reasoning, summarization and free-form chat
reasoning_llm = ChatGroq(
    api_key=settings.GROQ_API_KEY,
    model=settings.GROQ_REASONING_MODEL,
    temperature=0.2,
)
