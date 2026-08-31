"""
Task 2 — train / validation / test split.

Splits ../datasets/combined_mental_health.csv 80/10/10, stratified by
label so class proportions are preserved in every split. Also computes
the class weights used later by the weighted-loss Trainer in
train_model.py (see that file's docstring for why class weighting, not
oversampling, was chosen to handle the anxiety class imbalance).

Outputs (in ../datasets/):
    train.csv, val.csv, test.csv
"""

from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.utils.class_weight import compute_class_weight

DATASETS_DIR = Path(__file__).resolve().parent.parent / "datasets"
RANDOM_STATE = 42

# Fixed label order used everywhere downstream (dataset splits, class
# weights, and the model's num_labels / id2label mapping) so index 0 always
# means "anxiety", etc. Alphabetical, arbitrary but consistent.
LABELS = ["anxiety", "depression", "neutral", "stress"]


def split_and_save() -> None:
    combined = pd.read_csv(DATASETS_DIR / "combined_mental_health.csv")

    # First carve off 80% train / 20% temp, then split temp 50/50 into
    # val/test (10%/10% of the original), stratifying by label both times
    # so class proportions hold in all three splits.
    train_df, temp_df = train_test_split(
        combined,
        test_size=0.20,
        stratify=combined["label"],
        random_state=RANDOM_STATE,
    )
    val_df, test_df = train_test_split(
        temp_df,
        test_size=0.50,
        stratify=temp_df["label"],
        random_state=RANDOM_STATE,
    )

    for name, df in (("train", train_df), ("val", val_df), ("test", test_df)):
        out_path = DATASETS_DIR / f"{name}.csv"
        df.to_csv(out_path, index=False)
        print(f"[{name}] {len(df)} rows -> {out_path}")

    print("\nPer-class row counts:")
    print(f"{'label':<12} {'train':>8} {'val':>8} {'test':>8}")
    for label in LABELS:
        print(
            f"{label:<12} "
            f"{(train_df['label'] == label).sum():>8} "
            f"{(val_df['label'] == label).sum():>8} "
            f"{(test_df['label'] == label).sum():>8}"
        )

    # Class weights for the weighted cross-entropy loss (see train_model.py):
    # inverse class frequency via sklearn's 'balanced' scheme, computed from
    # the TRAINING split only (weights must never be informed by val/test).
    weights = compute_class_weight(
        class_weight="balanced",
        classes=np.array(LABELS),
        y=train_df["label"].values,
    )
    print("\nClass weights (balanced, computed from train split only):")
    for label, weight in zip(LABELS, weights):
        print(f"  {label:<12} {weight:.4f}")

    weights_path = DATASETS_DIR / "class_weights.csv"
    pd.DataFrame({"label": LABELS, "weight": weights}).to_csv(weights_path, index=False)
    print(f"\nSaved class weights to {weights_path} (train_model.py loads this file directly)")


if __name__ == "__main__":
    split_and_save()
