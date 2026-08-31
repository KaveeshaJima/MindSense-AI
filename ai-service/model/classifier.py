"""
Real DistilBERT-based emotion classifier — Week 5.

Loads the fine-tuned model saved by training/train_model.py from
../saved_model/ once at import time (not per-request, for performance),
and implements predict_emotion() via softmax over the model's logits.

This replaces the keyword-matching stub that lived in this file through
Week 4. That logic is preserved, unchanged, in model/classifier_stub.py —
not deleted — for the project report and as a manual fallback option.

CONTRACT (unchanged from the stub, so main.py needs zero changes):
    predict_emotion(text: str) -> tuple[str, float]
    label is one of: "neutral", "stress", "anxiety", "depression"
    confidence is a float between 0.0 and 1.0 — the softmax probability
    the model assigned to the predicted class (how confident the model
    is in that specific label), not a raw logit and not a random/fixed
    placeholder like the old stub used.

Test-set performance (training/evaluate_model.py, held-out test split,
never seen during training or validation):
    overall accuracy    82.92%
    depression recall   84.83%  (safety-critical class)
    anxiety recall      76.67%  (from just 1.7% of training data —
                                  class weighting, see train_model.py,
                                  was the mitigation for this)
    weakest class: stress (F1 56.18%) — documented limitation; the
    GoEmotions labels mapped to "stress" (annoyance/anger/disgust/
    disapproval/confusion) appear to overlap semantically with neutral
    text more than the other three classes do.
"""

from pathlib import Path

import torch
from transformers import AutoModelForSequenceClassification, AutoTokenizer

SAVED_MODEL_DIR = Path(__file__).resolve().parent.parent / "saved_model"
MAX_LENGTH = 128  # must match the max_length train_model.py fine-tuned with

# Loaded once at import time (module load), not per-request — re-loading a
# ~260MB model on every /analyze call would make each request unusably
# slow. FastAPI only imports this module once per process, so this runs
# exactly once when uvicorn starts.
print(f"[classifier] Loading fine-tuned model from {SAVED_MODEL_DIR} ...")
_tokenizer = AutoTokenizer.from_pretrained(str(SAVED_MODEL_DIR))
_model = AutoModelForSequenceClassification.from_pretrained(str(SAVED_MODEL_DIR))
_model.eval()  # inference mode — disables dropout etc.

# Read the label order from the model's own saved config (set during
# training via id2label=ID2LABEL in train_model.py) rather than
# hardcoding it here, so this file can't silently drift out of sync with
# what the model was actually trained on.
_ID2LABEL = {int(k): v for k, v in _model.config.id2label.items()}
print(f"[classifier] Model loaded. Labels: {[_ID2LABEL[i] for i in range(len(_ID2LABEL))]}")


def predict_emotion(text: str) -> tuple[str, float]:
    """
    Classifies journal text using the fine-tuned DistilBERT model.

    Confidence is softmax(logits)[predicted_class] — the model's own
    probability estimate for the label it picked.
    """
    encoded = _tokenizer(
        text,
        truncation=True,
        padding=True,
        max_length=MAX_LENGTH,
        return_tensors="pt",
    )

    with torch.no_grad():
        logits = _model(**encoded).logits

    probabilities = torch.softmax(logits, dim=-1)[0]
    predicted_id = int(torch.argmax(probabilities).item())
    confidence = float(probabilities[predicted_id].item())
    label = _ID2LABEL[predicted_id]

    return label, round(confidence, 4)
