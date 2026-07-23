from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routers import complaints, ai
from app import models  # noqa: F401 - ensures models are registered before create_all

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AIVOA Customer Complaint Management System",
    description="AI-powered customer complaint intake & triage for API/FDF pharmaceutical QMS",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # relaxed for local demo; restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(complaints.router)
app.include_router(ai.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "AIVOA Complaint Management API"}


@app.get("/health")
def health():
    return {"status": "healthy"}
