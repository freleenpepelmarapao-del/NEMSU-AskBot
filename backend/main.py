
import re
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field, field_validator

from backend.database import (
    initialize_database,
    create_concern,
    get_all_concerns,
    update_concern_status,
    delete_concern
)

from backend.ai_service import generate_concern_analysis
from backend.chatbot_service import get_chatbot_response


# Project folders
BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"


app = FastAPI(
    title="NEMSU AskBot",
    description="NEMSU Cantilan Campus Mini-Portal",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Initialize database
initialize_database()


# Request models
class ConcernRequest(BaseModel):
    student_name: str = Field(min_length=2, max_length=150)
    email: str = Field(min_length=6, max_length=254)
    concern: str = Field(min_length=5, max_length=3000)

    @field_validator("email")
    @classmethod
    def validate_gmail(cls, value):
        value = value.strip().lower()

        if not re.fullmatch(r"[A-Za-z0-9._%+-]+@gmail\.com", value):
            raise ValueError("Please enter a valid Gmail address.")

        return value


class StatusUpdate(BaseModel):
    status: str

    @field_validator("status")
    @classmethod
    def validate_status(cls, value):
        if value not in ["Pending", "Resolved"]:
            raise ValueError("Invalid concern status.")
        return value


class ChatRequest(BaseModel):
    question: str = Field(min_length=2, max_length=1000)


# Homepage
@app.get("/")
def home():
    return FileResponse(FRONTEND_DIR / "index.html")


# Health check
@app.get("/health")
def health_check():
    return {"status": "healthy"}


# Submit student concern
@app.post("/concerns")
def submit_concern(data: ConcernRequest):
    try:
        ai_result = generate_concern_analysis(data.concern)

        summary = ai_result["summary"]
        ai_category = ai_result["category"]
        ai_status = "success"

    except Exception as error:
        print("Gemini AI error:", error)

        summary = data.concern[:200]
        ai_category = "Needs Review"
        ai_status = "unavailable"

    concern_id = create_concern(
        data.student_name,
        data.email,
        data.concern,
        summary,
        ai_category
    )

    return {
        "message": "Concern submitted successfully!",
        "concern_id": concern_id,
        "status": "Pending",
        "summary": summary,
        "ai_category": ai_category,
        "ai_status": ai_status
    }


# View submitted concerns
@app.get("/concerns")
def view_concerns():
    concerns = get_all_concerns()

    return {
        "total": len(concerns),
        "concerns": concerns
    }


# Resolve or update concern status
@app.patch("/concerns/{concern_id}/status")
def change_concern_status(concern_id: int, data: StatusUpdate):
    updated = update_concern_status(concern_id, data.status)

    if not updated:
        raise HTTPException(
            status_code=404,
            detail="Concern not found."
        )

    return {
        "message": "Concern status updated successfully!",
        "concern_id": concern_id,
        "status": data.status
    }


# Delete concern
@app.delete("/concerns/{concern_id}")
def remove_concern(concern_id: int):
    deleted = delete_concern(concern_id)

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Concern not found."
        )

    return {
        "message": "Concern successfully deleted.",
        "concern_id": concern_id
    }


# AskBot chatbot
@app.post("/chat")
def chat_with_bot(data: ChatRequest):
    try:
        answer = get_chatbot_response(data.question)

        return {"answer": answer}

    except Exception as error:
        print("Chatbot error:", error)

        raise HTTPException(
            status_code=500,
            detail="Sorry, the chatbot is temporarily unavailable. Please try again."
        )


# Serve frontend files (CSS, JavaScript, images, admin.html)
# Keep this at the bottom so API routes are registered first.
app.mount(
    "/",
    StaticFiles(directory=str(FRONTEND_DIR), html=True),
    name="frontend"
)
