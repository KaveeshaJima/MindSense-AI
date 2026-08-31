"""
ARCHIVED — original stub emotion classifier (Week 4).

This is the keyword-matching rule engine that powered /analyze before the
real fine-tuned DistilBERT model was swapped in during Week 5 (see
model/classifier.py, which is what main.py actually imports now).

Preserved here unchanged, rather than deleted, for the project report
(useful as a "before" baseline to contrast against the real model's
per-class precision/recall/F1 from training/evaluate_model.py) and as a
manual fallback if the real model ever needs to be temporarily swapped
back out — e.g. `from model.classifier_stub import predict_emotion` in
main.py instead of `from model.classifier import predict_emotion`.

Not imported by main.py or anything else — inert unless deliberately
wired back in.

IMPORTANT: predict_emotion()'s signature — predict_emotion(text: str) ->
tuple[str, float] — is the contract the rest of the app depends on. The
real classifier.py keeps this same signature, which is why swapping
between the two only ever requires changing one import line.
"""

import random

# Keyword lists are intentionally simple and not exhaustive — good enough
# to exercise the pipeline end-to-end with plausible-looking results.
DEPRESSION_KEYWORDS = [
    "hopeless",
    "worthless",
    "no point",
    "empty",
    "numb",
    "give up",
    "can't go on",
    "cant go on",
    "not worth it",
    "better off dead",
    "hurting myself",
    "hurt myself",
    "suicidal",
    "suicide",
    "nothing matters",
    "no reason to live",
    "want to disappear",
]

ANXIETY_KEYWORDS = [
    "anxious",
    "anxiety",
    "panic",
    "on edge",
    "can't breathe",
    "cant breathe",
    "racing thoughts",
    "worried sick",
    "nervous",
    "restless",
    "dread",
    "what if",
    "overthinking",
]

STRESS_KEYWORDS = [
    "stressed",
    "stress",
    "overwhelmed",
    "workload",
    "burnt out",
    "burned out",
    "exhausted",
    "too much",
    "deadline",
    "pressure",
    "can't keep up",
    "cant keep up",
    "no time",
]

# Confidence ranges per category — randomized but kept within a plausible
# band so results don't look suspiciously uniform.
CONFIDENCE_RANGES = {
    "depression": (0.65, 0.95),
    "anxiety": (0.65, 0.95),
    "stress": (0.60, 0.85),
    "neutral": (0.70, 0.95),
}


def _matches_any(text: str, keywords: list[str]) -> bool:
    return any(keyword in text for keyword in keywords)


def _confidence_for(label: str) -> float:
    low, high = CONFIDENCE_RANGES[label]
    return round(random.uniform(low, high), 2)


def predict_emotion(text: str) -> tuple[str, float]:
    """
    Classifies journal text into an emotion label with a confidence score.

    Priority order: depression > anxiety > stress > neutral. This mirrors
    the idea that if a text shows signs of multiple categories, the more
    clinically significant one should win.
    """
    lowered = text.lower()

    if _matches_any(lowered, DEPRESSION_KEYWORDS):
        return "depression", _confidence_for("depression")

    if _matches_any(lowered, ANXIETY_KEYWORDS):
        return "anxiety", _confidence_for("anxiety")

    if _matches_any(lowered, STRESS_KEYWORDS):
        return "stress", _confidence_for("stress")

    return "neutral", _confidence_for("neutral")
