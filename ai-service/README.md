# MindSense AI — AI Microservice

FastAPI microservice exposing `/analyze`, called server-to-server by the
Spring Boot backend after a user saves a journal entry (or sends a chat
message). Classifies text into one of four emotional-state labels
(`neutral`, `stress`, `anxiety`, `depression`) using a fine-tuned
DistilBERT model, then derives a risk level (`LOW` / `MODERATE` / `HIGH`)
from the label + confidence.

## Setup

Requires Python 3.11+.

```bash
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Copy `.env.example` to `.env`. Nothing needs to be filled in today — the
classifier is a fully local model with no external API keys — but this
keeps the file in place for whatever config gets added later (see
`.env.example` for details).

```bash
cp .env.example .env
```

The fine-tuned model itself (`saved_model/`) is not committed to this
repo (see "Model weights" below) — you'll need to either train it
yourself (see `training/`) or obtain `saved_model/` separately and place
it at `ai-service/saved_model/` before starting the service.

## Run

```bash
uvicorn main:app --reload --port 8000
```

The Spring Boot backend expects this service at `http://localhost:8000`.
On startup you should see `[classifier] Loading fine-tuned model from
.../saved_model ...` followed by `[classifier] Model loaded.` — if
`saved_model/` is missing, this is where it'll fail.

Health check: `GET http://localhost:8000/` → `{"status": "MindSense AI
service is running"}`

## Testing

Automated pytest suite, distinct from manual Postman testing:

```bash
pytest tests/test_classifier.py -v -s
```

Covers `determine_risk_level()`'s threshold logic, smoke tests for
`predict_emotion()`, and two tests against the real held-out test set
(`datasets/test.csv`): an overall-accuracy regression test and a
safety-critical recall test for the depression/anxiety classes. See the
file's own docstring for expected run time and design notes (why the
regression test samples 500 rows but the safety test uses the full
depression/anxiety subset).

## Model weights

`saved_model/` (the shipped fine-tuned model) and `training/checkpoints/`
(mid-training resume points) are both gitignored — the checkpoints in
particular are 250-500MB+ per file and would be rejected outright by
GitHub's 100MB file limit. To reproduce the model from scratch:

```bash
python training/prepare_dataset.py   # builds datasets/combined_mental_health.csv
python training/split_dataset.py     # produces train/val/test.csv + class_weights.csv
python training/train_model.py       # fine-tunes DistilBERT, saves to saved_model/
python training/evaluate_model.py    # reports accuracy + per-class precision/recall/F1
```

Documented performance on the held-out test split (`datasets/test.csv`,
5,288 rows, never seen during training/validation): 82.92% overall
accuracy, 84.83% depression recall, 76.67% anxiety recall. See
`model/classifier.py`'s module docstring and `WEEK5_SUMMARY.md` for the
full breakdown, including the documented stress-class weakness (F1
56.18%).

## Dataset

Only `datasets/class_weights.csv` (small, needed by `train_model.py` to
weight the underrepresented anxiety/stress classes) and `datasets/.gitkeep`
are committed to this repository. The larger raw and processed dataset
files (`combined_mental_health.csv`, `depression_dataset_reddit_cleaned.csv`,
`goemotions_train.csv`, `goemotions_val.csv`, `goemotions_test.csv`,
`train.csv`, `val.csv`, `test.csv` — roughly 52,800 rows combined) are
gitignored and are instead shared via Google Drive (link to be added here)
so this repository stays a reasonable size. To fully reproduce training
from raw sources, download those files from Drive into `datasets/`, or
regenerate them from scratch with `training/prepare_dataset.py` and
`training/split_dataset.py` per the commands below.

## Structure

```
main.py                    FastAPI app — /analyze endpoint, risk-level thresholds
model/classifier.py         predict_emotion() — loads saved_model/, runs inference
model/classifier_stub.py    Earlier keyword-matching version, kept for reference
                             (not used by main.py — see its own docstring)
training/                   Dataset prep, train/val/test split, fine-tuning, evaluation
tests/test_classifier.py    pytest suite (see Testing above)
datasets/                   train/val/test CSVs used for fine-tuning + evaluation
```

## Notes

- Risk-level thresholds live in `main.py`'s `determine_risk_level()`,
  deliberately separate from the classifier — it's a business rule about
  how the app responds to a prediction, not part of the prediction itself.
- CORS is configured for `localhost:5173` (frontend dev server),
  `localhost:8082` (backend), and `localhost:3000`, even though this
  service is normally only called server-to-server by the backend — a
  safety net for manual testing directly from a browser.
