"""
MindSense AI — AI microservice entry point.

Exposes the /analyze endpoint the Spring Boot backend calls after a user
saves a journal entry. Prediction logic itself lives in model/classifier.py
so that swapping the stub keyword matcher for a real DistilBERT model later
only touches that one file.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from model.classifier import predict_emotion

app = FastAPI(title="MindSense AI Service")

# Called server-to-server by the Spring Boot backend (localhost:8082), so
# CORS isn't strictly required. Added anyway as a safety net in case this
# is ever hit directly (e.g. manual testing from the browser/Postman-in-browser).
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:8082",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AnalyzeRequest(BaseModel):
    text: str


class AnalyzeResponse(BaseModel):
    label: str
    confidence: float
    riskLevel: str


def determine_risk_level(label: str, confidence: float) -> str:
    """
    Risk level is derived here, separate from the classifier, since it's a
    business rule about the app's response to a prediction rather than
    part of the prediction itself.
    """
    if label in ("depression", "anxiety") and confidence > 0.80:
        return "HIGH"

    if label in ("depression", "anxiety", "stress") and confidence > 0.55:
        return "MODERATE"

    return "LOW"


@app.get("/")
def health_check():
    return {"status": "MindSense AI service is running"}


@app.post("/analyze", response_model=AnalyzeResponse)
def analyze(request: AnalyzeRequest):
    label, confidence = predict_emotion(request.text)
    risk_level = determine_risk_level(label, confidence)

    return AnalyzeResponse(label=label, confidence=confidence, riskLevel=risk_level)
