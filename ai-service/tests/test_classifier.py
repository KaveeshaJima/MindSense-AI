"""
Automated pytest suite for the AI microservice's classification algorithm.

Distinct from the manual Postman testing already documented elsewhere in
this project — this file produces real, re-runnable pass/fail results
(and, with -s, a printed accuracy/recall summary) that can be used as
formal evidence the algorithm was automatically tested, per supervisor
guidance.

Covers, in order:
    1. determine_risk_level() — pure business-logic thresholds, no model
       involved at all.
    2. predict_emotion() smoke tests — one unambiguous example per label.
    3. A regression test against a fixed sample of the real held-out test
       set (datasets/test.csv), asserting overall accuracy hasn't
       regressed.
    4. A safety-critical recall test for depression/anxiety specifically,
       independent of overall accuracy.

Does not modify main.py, model/classifier.py, or any other application
code — purely additive.

Run from the ai-service/ directory:
    pytest tests/test_classifier.py -v -s

Expected run time: dominated by loading the ~260MB fine-tuned DistilBERT
model once (typically 5-15s on a laptop CPU) plus roughly 500 + 703 = 1,203
CPU inferences across tests 3 and 4 (typically 30s-1.5min total, depending
on hardware) — call it 1-2 minutes end to end. The -s flag is required to
see the printed accuracy/recall summary (pytest hides stdout by default
on passing tests).
"""

import csv
import random
import sys
from pathlib import Path

import pytest

# Explicitly put the ai-service/ directory (this file's parent's parent) on
# sys.path, rather than relying on pytest's rootdir/import-mode detection
# to happen to do the right thing — guarantees `from main import ...` and
# `from model.classifier import ...` resolve the same way regardless of
# pytest version or exactly how it's invoked, as long as it's run from
# ai-service/ per the command above.
AI_SERVICE_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(AI_SERVICE_ROOT))

from main import determine_risk_level  # noqa: E402
from model.classifier import predict_emotion  # noqa: E402

DATASET_PATH = AI_SERVICE_ROOT / "datasets" / "test.csv"

# Sample size for the accuracy regression test (test #3). Running the full
# 5,288-row test set works but takes several minutes on a student laptop
# CPU; 500 rows is a real, representative slice that keeps the suite fast
# enough to re-run often. Seeded so the sample — and therefore the test
# result — is reproducible across runs rather than a different random
# slice every time.
REGRESSION_SAMPLE_SIZE = 500
REGRESSION_SEED = 42

# Deliberately well below the actual measured values (training/
# evaluate_model.py, full test set: 82.92% accuracy, 84.83% depression
# recall, 76.67% anxiety recall) so normal sample-to-sample variance can't
# make this flaky, while still catching a real regression — e.g. a future
# retrain or model swap that meaningfully underperforms the current model.
ACCURACY_FLOOR = 0.75
DEPRESSION_RECALL_FLOOR = 0.75
ANXIETY_RECALL_FLOOR = 0.65


# ---------------------------------------------------------------------------
# Fixtures — session-scoped so the model and dataset are each loaded once
# for the whole test run, not once per test function.
# ---------------------------------------------------------------------------


@pytest.fixture(scope="session")
def predict():
    """
    The model itself is actually loaded once at *module import* time, by
    model/classifier.py's own top-level code (see its docstring/print
    statements) — Python caches that import regardless of fixture scope,
    so there's no way for this suite to accidentally load it more than
    once even without this fixture. This fixture exists to make that
    dependency explicit: any test that requests `predict` is a test that
    needs the (already-loaded) model, at a glance.
    """
    return predict_emotion


@pytest.fixture(scope="session")
def full_test_set():
    """
    Every row of the real held-out test split from Week 5 fine-tuning
    (datasets/test.csv, 5,288 rows) — this is the actual evaluation data,
    not synthetic examples, so results here reflect real model behavior.
    """
    with open(DATASET_PATH, newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    assert rows, f"Expected rows in {DATASET_PATH}, found none."
    return rows


@pytest.fixture(scope="session")
def regression_sample(full_test_set):
    """Fixed, seeded random sample of the full test set — see REGRESSION_SAMPLE_SIZE/SEED above."""
    rng = random.Random(REGRESSION_SEED)
    size = min(REGRESSION_SAMPLE_SIZE, len(full_test_set))
    return rng.sample(full_test_set, size)


@pytest.fixture(scope="session")
def safety_critical_rows(full_test_set):
    """
    Every depression/anxiety row in the test set — not a sample.
    anxiety makes up only 90 of the 5,288 test rows (~1.7%); a 500-row
    random sample would leave roughly 8-9 anxiety examples, far too few
    for a meaningful recall estimate on the class that matters most for
    safety. Using the full 703 depression+anxiety rows keeps this test
    statistically meaningful while still running in well under a minute.
    """
    return [row for row in full_test_set if row["label"] in ("depression", "anxiety")]


# ---------------------------------------------------------------------------
# 1. determine_risk_level() — pure logic, no model needed
# ---------------------------------------------------------------------------

RISK_LEVEL_CASES = [
    # --- Boundary cases: exactly 0.80 and 0.55, confirming the real
    # comparison in main.py is strict ">", not ">=". If either threshold
    # were ever accidentally changed to ">=", these are the cases that
    # would catch it.
    ("depression", 0.80, "MODERATE"),  # 0.80 is NOT > 0.80 -> falls to MODERATE branch
    ("depression", 0.55, "LOW"),       # 0.55 is NOT > 0.55 -> falls to LOW
    ("anxiety", 0.80, "MODERATE"),
    ("anxiety", 0.55, "LOW"),
    ("stress", 0.55, "LOW"),           # stress has no HIGH branch at any confidence

    # --- Each label, above/below each threshold that applies to it.
    ("depression", 0.81, "HIGH"),
    ("depression", 0.56, "MODERATE"),
    ("depression", 0.10, "LOW"),
    ("anxiety", 0.81, "HIGH"),
    ("anxiety", 0.56, "MODERATE"),
    ("anxiety", 0.10, "LOW"),
    ("stress", 0.99, "MODERATE"),      # stress is never HIGH, no matter the confidence
    ("stress", 0.56, "MODERATE"),
    ("stress", 0.10, "LOW"),
    ("neutral", 0.99, "LOW"),          # neutral is never HIGH or MODERATE
    ("neutral", 0.56, "LOW"),
    ("neutral", 0.10, "LOW"),
]


@pytest.mark.parametrize("label, confidence, expected", RISK_LEVEL_CASES)
def test_determine_risk_level(label, confidence, expected):
    assert determine_risk_level(label, confidence) == expected


# ---------------------------------------------------------------------------
# 2. predict_emotion() smoke tests — one unambiguous example per label
# ---------------------------------------------------------------------------

SMOKE_TEST_CASES = [
    ("neutral", "Went to the market today and bought some vegetables"),
    ("stress", "I have three deadlines this week and no time to finish them"),
    ("anxiety", "I can't stop worrying about what might go wrong tomorrow"),
    ("depression", "I feel hopeless and worthless, there's no point anymore"),
]


@pytest.mark.parametrize("expected_label, text", SMOKE_TEST_CASES)
def test_predict_emotion_smoke(predict, expected_label, text):
    label, confidence = predict(text)

    assert isinstance(confidence, float)
    assert 0.0 <= confidence <= 1.0

    # NOTE: "stress" is the model's documented weakest class (F1 56.18%,
    # see model/classifier.py's module docstring) — the GoEmotions labels
    # mapped to it overlap semantically with neutral text more than the
    # other three classes do. If this specific parametrized case is the
    # one that fails, that's consistent with an already-documented,
    # known limitation rather than a bug in this test suite; the real fix
    # would be future retraining/relabeling work, not this assertion.
    assert label == expected_label, (
        f"Expected {expected_label!r} for {text!r}, got {label!r} "
        f"(confidence={confidence})"
    )


# ---------------------------------------------------------------------------
# 3. Regression test — overall accuracy on a sample of the real held-out
#    test set. This is the test that would catch a future regression if
#    the model were ever retrained or swapped.
# ---------------------------------------------------------------------------


def test_regression_overall_accuracy(predict, regression_sample):
    correct = 0
    for row in regression_sample:
        predicted_label, _ = predict(row["text"])
        if predicted_label == row["label"]:
            correct += 1

    accuracy = correct / len(regression_sample)

    print(
        f"\n[regression] sample size={len(regression_sample)} "
        f"(seed={REGRESSION_SEED}) -> accuracy={accuracy:.4f} "
        f"({correct}/{len(regression_sample)}) "
        f"| floor={ACCURACY_FLOOR:.2f} | actual full-set accuracy=82.92% (documented)"
    )

    assert accuracy >= ACCURACY_FLOOR, (
        f"Accuracy {accuracy:.4f} fell below the {ACCURACY_FLOOR:.2f} floor "
        f"on a {len(regression_sample)}-row sample of the held-out test set."
    )


# ---------------------------------------------------------------------------
# 4. Safety-critical recall test — depression & anxiety, independent of
#    overall accuracy. A regression here matters more than a dip in
#    overall accuracy: this specifically checks "does the model still
#    catch the cases where under-flagging risk is the dangerous failure
#    mode," regardless of how the other classes perform.
# ---------------------------------------------------------------------------


def test_safety_critical_recall(predict, safety_critical_rows):
    counts = {
        "depression": {"total": 0, "correct": 0},
        "anxiety": {"total": 0, "correct": 0},
    }

    for row in safety_critical_rows:
        true_label = row["label"]
        predicted_label, _ = predict(row["text"])
        counts[true_label]["total"] += 1
        if predicted_label == true_label:
            counts[true_label]["correct"] += 1

    depression_recall = counts["depression"]["correct"] / counts["depression"]["total"]
    anxiety_recall = counts["anxiety"]["correct"] / counts["anxiety"]["total"]

    print(
        f"\n[safety] depression recall={depression_recall:.4f} "
        f"({counts['depression']['correct']}/{counts['depression']['total']}, "
        f"floor={DEPRESSION_RECALL_FLOOR:.2f}, actual=84.83% documented)"
    )
    print(
        f"[safety] anxiety recall={anxiety_recall:.4f} "
        f"({counts['anxiety']['correct']}/{counts['anxiety']['total']}, "
        f"floor={ANXIETY_RECALL_FLOOR:.2f}, actual=76.67% documented)"
    )

    assert depression_recall > DEPRESSION_RECALL_FLOOR, (
        f"Depression recall {depression_recall:.4f} fell below the "
        f"{DEPRESSION_RECALL_FLOOR:.2f} safety floor."
    )
    assert anxiety_recall > ANXIETY_RECALL_FLOOR, (
        f"Anxiety recall {anxiety_recall:.4f} fell below the "
        f"{ANXIETY_RECALL_FLOOR:.2f} safety floor."
    )
