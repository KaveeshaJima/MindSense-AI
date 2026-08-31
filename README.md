# MindSense AI

**AI-based mental health detection and support system.**

MindSense AI helps users track their mood, journal their thoughts, and get supportive, AI-informed feedback on their emotional wellbeing over time. It's built for individuals who want a lightweight, private way to monitor their mental health day to day, and for the reviewers/supervisors assessing this work as a BSc (Hons) Software Engineering final year project at Cardiff Metropolitan University, delivered via ICBT.

## Features

- Mood tracking with historical trend charts
- Journaling with automatic AI-driven risk analysis on each entry
- AI chatbot for supportive conversation, powered by Google Gemini
- PHQ-9 (depression) and GAD-7 (anxiety) clinical questionnaires with scoring and history
- Emergency contact management, surfaced (never auto-triggered) when risk indicators are elevated
- Admin dashboard with aggregate analytics across users
- Encrypted storage of sensitive user data
- OTP email verification during registration

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Java 21, Spring Boot 3.5.6 |
| Frontend | React 18, Vite, Tailwind CSS |
| AI Service | Python 3.11, FastAPI, fine-tuned DistilBERT |
| Database | PostgreSQL 16 |

## Architecture

MindSense AI is split into three independently runnable services. The **backend** (Spring Boot) owns persistence, authentication (JWT), and business logic, and exposes a REST API to the **frontend** (React). When a user submits a journal entry, the backend forwards the text server-to-server to the **AI service** (FastAPI), which returns a predicted emotion label, a confidence score, and a derived risk level; the backend stores and surfaces that result. The three services communicate over plain REST calls, with JWT-based auth protecting the backend's user-facing endpoints.

## Setup & Installation

### Backend (`backend/`)

Prerequisites: Java 21, Maven, PostgreSQL 16.

```
cd backend
mvn install
mvn spring-boot:run
```

Copy `backend/.env.example` (or the equivalent `application-example.properties`, if present) to your local config and fill in database credentials, JWT secret, and SMTP/OTP settings before running.

### Frontend (`frontend/`)

Prerequisites: Node.js 18+.

```
cd frontend
npm install
npm run dev
```

Copy `frontend/.env.example` to `.env` and set the backend API base URL.

### AI Service (`ai-service/`)

Prerequisites: Python 3.11.

```
cd ai-service
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The service loads its fine-tuned model from `ai-service/saved_model/` at startup — see `ai-service/README.md` for how to obtain or reproduce these model weights, since they are not committed to this repository. Copy `ai-service/.env.example` to `.env` if needed (see that file for details).

## Model Performance

The fine-tuned DistilBERT classifier was trained on a combined dataset of roughly 52,800 rows drawn from GoEmotions and Reddit Mental Health datasets, and evaluated on a held-out test split:

- Overall accuracy: **82.92%**
- Depression recall (safety-critical class): 84.83%
- Anxiety recall: 76.67%

Full methodology, dataset preparation, and evaluation scripts are documented in `ai-service/README.md` and `ai-service/training/`.

## Testing

- 20 manual test cases covering end-to-end user flows across all three services
- 23 automated pytest tests for the AI classification service (`ai-service/tests/test_classifier.py`), covering risk-level logic, prediction smoke tests, and accuracy/recall regression checks

## Disclaimer

This is an academic final year project. The AI-generated feedback in MindSense AI is intended to be supportive and indicative only — it does **not** constitute a medical diagnosis and should not be relied on as one. Anyone experiencing a mental health crisis should contact a qualified professional or their local emergency services.

## Author

**H. Kaveesha Sulakshana**
Student ID: CL/BSCSD/33/81
BSc (Hons) Software Engineering, Cardiff Metropolitan University (via ICBT)
