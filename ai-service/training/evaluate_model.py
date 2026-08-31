"""
Task 4 — evaluate the fine-tuned model on the held-out test split.

Loads the model saved by train_model.py from ../saved_model/, runs
predictions on ../datasets/test.csv (never touched during training or
validation), and reports:
  - overall accuracy
  - per-class precision / recall / F1 (via sklearn's classification_report)
  - a confusion matrix, saved as an image to training/confusion_matrix.png

WHY DEPRESSION/ANXIETY RECALL GETS CALLED OUT SEPARATELY
-----------------------------------------------------------
This is a mental-health risk classifier, not a generic text classifier.
A false negative here — the model predicting "neutral" or "stress" for
text that's actually depression or anxiety — means a real risk signal
gets missed and the crisis-response flow in main.py never triggers.
That's a materially worse failure than a false positive (predicting
depression when the text was actually just stress), which just shows an
unnecessary risk badge. So this script prints depression/anxiety recall
as its own highlighted section rather than leaving it buried inside the
full classification report, specifically because that's the number
class weighting (see train_model.py) was meant to protect, and anxiety
in particular started from only 720 training examples (1.7% of train).
"""

from pathlib import Path

import matplotlib

matplotlib.use("Agg")  # headless — this script only writes a PNG, never shows a window
import matplotlib.pyplot as plt
import pandas as pd
import torch
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    precision_recall_fscore_support,
)
from transformers import AutoModelForSequenceClassification, AutoTokenizer

BASE_DIR = Path(__file__).resolve().parent.parent
DATASETS_DIR = BASE_DIR / "datasets"
SAVED_MODEL_DIR = BASE_DIR / "saved_model"
CONFUSION_MATRIX_PATH = Path(__file__).resolve().parent / "confusion_matrix.png"

BATCH_SIZE = 32
MAX_LENGTH = 128  # must match the max_length train_model.py tokenized with


def load_test_split():
    df = pd.read_csv(DATASETS_DIR / "test.csv")
    return df["text"].tolist(), df["label"].tolist()


def predict_all(model, tokenizer, texts, id2label, batch_size=BATCH_SIZE):
    model.eval()
    predictions = []
    with torch.no_grad():
        for start in range(0, len(texts), batch_size):
            batch = texts[start:start + batch_size]
            encoded = tokenizer(
                batch,
                truncation=True,
                padding=True,
                max_length=MAX_LENGTH,
                return_tensors="pt",
            )
            logits = model(**encoded).logits
            batch_preds = torch.argmax(logits, dim=-1).tolist()
            predictions.extend(id2label[p] for p in batch_preds)
    return predictions


def main():
    print(f"Loading fine-tuned model + tokenizer from {SAVED_MODEL_DIR}")
    tokenizer = AutoTokenizer.from_pretrained(str(SAVED_MODEL_DIR))
    model = AutoModelForSequenceClassification.from_pretrained(str(SAVED_MODEL_DIR))

    # Read the label order straight from the saved model's config (set during
    # training via id2label=ID2LABEL) rather than hardcoding it here, so this
    # script can't silently drift out of sync with what the model was
    # actually trained on.
    id2label = {int(k): v for k, v in model.config.id2label.items()}
    labels_order = [id2label[i] for i in range(len(id2label))]
    print(f"Label order (from model config): {labels_order}")

    texts, true_labels = load_test_split()
    print(f"Loaded {len(texts)} test rows from {DATASETS_DIR / 'test.csv'}")

    print("Running predictions...")
    pred_labels = predict_all(model, tokenizer, texts, id2label)

    accuracy = accuracy_score(true_labels, pred_labels)
    print(f"\nOverall accuracy: {accuracy:.4f}")

    print("\nPer-class precision / recall / F1:")
    print(classification_report(true_labels, pred_labels, labels=labels_order, digits=4, zero_division=0))

    precision, recall, f1, support = precision_recall_fscore_support(
        true_labels, pred_labels, labels=labels_order, zero_division=0
    )

    print("=" * 70)
    print("RISK-SENSITIVE HIGHLIGHT — depression / anxiety recall")
    print("(false negatives here are more dangerous than false positives —")
    print(" they mean a real risk signal was missed)")
    print("=" * 70)
    for label in ("depression", "anxiety"):
        if label not in labels_order:
            continue
        idx = labels_order.index(label)
        print(
            f"  {label:<12} recall: {recall[idx]:.4f}  |  "
            f"precision: {precision[idx]:.4f}  |  f1: {f1[idx]:.4f}  |  "
            f"support: {support[idx]}"
        )
    print("=" * 70)

    cm = confusion_matrix(true_labels, pred_labels, labels=labels_order)

    fig, ax = plt.subplots(figsize=(6.5, 5.5))
    im = ax.imshow(cm, cmap="Blues")
    ax.set_xticks(range(len(labels_order)))
    ax.set_yticks(range(len(labels_order)))
    ax.set_xticklabels(labels_order, rotation=45, ha="right")
    ax.set_yticklabels(labels_order)
    ax.set_xlabel("Predicted label")
    ax.set_ylabel("True label")
    ax.set_title("MindSense AI — confusion matrix (test split)")
    threshold = cm.max() / 2 if cm.max() > 0 else 0
    for i in range(len(labels_order)):
        for j in range(len(labels_order)):
            ax.text(
                j, i, str(cm[i, j]),
                ha="center", va="center",
                color="white" if cm[i, j] > threshold else "black",
            )
    fig.colorbar(im, ax=ax, label="count")
    fig.tight_layout()
    fig.savefig(CONFUSION_MATRIX_PATH, dpi=150)
    print(f"\nSaved confusion matrix to {CONFUSION_MATRIX_PATH}")


if __name__ == "__main__":
    main()
