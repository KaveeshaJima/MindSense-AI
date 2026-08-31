"""
Task 1 — dataset inspection, label mapping, and combination.

Maps two raw datasets down to the 4-class label set the rest of the app
already expects (neutral / stress / anxiety / depression), and combines
them into a single (text, label) CSV for later train/val/test splitting
and fine-tuning.

Inputs (already present in ../datasets/, not modified by this script):
    goemotions_train.csv, goemotions_val.csv, goemotions_test.csv
        Columns: text, labels, id
        `labels` is a string like "[8 20]" — a space-separated list of
        integer indices into the 28-class GoEmotions label set (27 fine
        emotions + neutral), NOT one-hot columns as originally assumed.
        Confirmed by inspection: 43,410 rows in train, single ints 0-27,
        83.6% of rows carry exactly one label, the rest 2-5 (multi-label).

    depression_dataset_reddit_cleaned.csv
        Columns: clean_text, is_depression (0/1)
        7,731 rows, close to balanced (3,900 non-depression / 3,831
        depression). Text is already lowercased and lightly cleaned.

Output:
    ../datasets/combined_mental_health.csv — columns: text, label
"""

from pathlib import Path

import pandas as pd

DATASETS_DIR = Path(__file__).resolve().parent.parent / "datasets"

# GoEmotions "simplified" config label order (27 fine-grained emotions +
# neutral), alphabetical with neutral last — this is the standard ordering
# used by the Hugging Face google-research-datasets/go_emotions dataset,
# and confirmed against sample rows during inspection (e.g. id 27 landed on
# a clearly neutral sentence, id 2 on an angry one).
GOEMOTIONS_LABELS = [
    "admiration", "amusement", "anger", "annoyance", "approval", "caring",
    "confusion", "curiosity", "desire", "disappointment", "disapproval",
    "disgust", "embarrassment", "excitement", "fear", "gratitude", "grief",
    "joy", "love", "nervousness", "optimism", "pride", "realization",
    "relief", "remorse", "sadness", "surprise", "neutral",
]

# Clinical/semantic grouping of the 28 GoEmotions labels into our 4 classes.
# Every one of the 28 names above appears in exactly one bucket below.
#
# Rationale:
# - depression: emotions most associated with low mood / loss (sadness,
#   grief, remorse, disappointment).
# - anxiety: emotions tied to fear/threat response and social self-
#   consciousness (fear, nervousness, embarrassment).
# - stress: irritation/frustration-adjacent emotions (anger, annoyance,
#   disgust, disapproval, confusion). This is the weakest-represented
#   category conceptually — GoEmotions doesn't have a clean "stress"
#   analogue, so this bucket is a judgment call and the resulting stress
#   class is expected to be the smallest and least precise of the four.
# - neutral: true neutral plus all clearly positive/pro-social emotions,
#   since none of them indicate mental-health risk.
GOEMOTIONS_TO_4CLASS = {
    "sadness": "depression",
    "grief": "depression",
    "remorse": "depression",
    "disappointment": "depression",
    "fear": "anxiety",
    "nervousness": "anxiety",
    "embarrassment": "anxiety",
    "anger": "stress",
    "annoyance": "stress",
    "disgust": "stress",
    "disapproval": "stress",
    "confusion": "stress",
    "neutral": "neutral",
    "joy": "neutral",
    "love": "neutral",
    "admiration": "neutral",
    "amusement": "neutral",
    "gratitude": "neutral",
    "optimism": "neutral",
    "pride": "neutral",
    "relief": "neutral",
    "excitement": "neutral",
    "approval": "neutral",
    "caring": "neutral",
    "curiosity": "neutral",
    "desire": "neutral",
    "realization": "neutral",
    "surprise": "neutral",
}

assert set(GOEMOTIONS_TO_4CLASS) == set(GOEMOTIONS_LABELS), "every GoEmotions label must be mapped exactly once"


def _parse_label_ids(raw: str) -> list[int]:
    """Parses a GoEmotions `labels` cell like "[8 20]" into [8, 20]."""
    inner = raw.strip("[]").strip()
    if not inner:
        return []
    return [int(x) for x in inner.split()]


def load_and_map_goemotions() -> pd.DataFrame:
    """
    Loads all three GoEmotions splits (train/val/test — we re-split later
    ourselves in Task 2, so the original split boundaries don't matter
    here), keeps only single-label rows, and maps each to our 4 classes.

    Multi-label rows (~16% of the data) are dropped rather than guessing
    a priority order — GoEmotions' own docs note multi-label rows are
    often genuinely ambiguous (e.g. "amusement + joy"), and picking one
    label arbitrarily would inject noise into a mental-health classifier.
    """
    frames = []
    for filename in ("goemotions_train.csv", "goemotions_val.csv", "goemotions_test.csv"):
        frames.append(pd.read_csv(DATASETS_DIR / filename))
    raw = pd.concat(frames, ignore_index=True)

    raw["label_ids"] = raw["labels"].apply(_parse_label_ids)
    single_label = raw[raw["label_ids"].apply(len) == 1].copy()
    dropped_multi = len(raw) - len(single_label)

    single_label["emotion"] = single_label["label_ids"].apply(lambda ids: GOEMOTIONS_LABELS[ids[0]])
    single_label["label"] = single_label["emotion"].map(GOEMOTIONS_TO_4CLASS)

    print(f"[GoEmotions] loaded {len(raw)} rows across train/val/test")
    print(f"[GoEmotions] dropped {dropped_multi} multi-label rows ({dropped_multi / len(raw):.1%})")
    print(f"[GoEmotions] kept {len(single_label)} single-label rows")

    return single_label[["text", "label"]]


def load_and_map_depression() -> pd.DataFrame:
    """
    Maps the binary Reddit depression dataset directly: is_depression=1 ->
    "depression", is_depression=0 -> "neutral" (this dataset doesn't
    distinguish stress/anxiety/neutral, so the negative class can only
    honestly be mapped to "neutral").
    """
    df = pd.read_csv(DATASETS_DIR / "depression_dataset_reddit_cleaned.csv")
    df["label"] = df["is_depression"].map({1: "depression", 0: "neutral"})
    df = df.rename(columns={"clean_text": "text"})

    print(f"[Depression/Reddit] loaded {len(df)} rows")

    return df[["text", "label"]]


def combine_and_save() -> pd.DataFrame:
    goemotions = load_and_map_goemotions()
    depression = load_and_map_depression()

    combined = pd.concat([goemotions, depression], ignore_index=True)

    # Basic cleanup: drop empty/null text, strip whitespace, drop exact
    # duplicate (text, label) pairs.
    combined["text"] = combined["text"].astype(str).str.strip()
    combined = combined[combined["text"].str.len() > 0]
    before_dedup = len(combined)
    combined = combined.drop_duplicates(subset=["text", "label"]).reset_index(drop=True)
    dropped_dupes = before_dedup - len(combined)

    print(f"\n[Combined] {len(combined)} rows after cleanup (dropped {dropped_dupes} exact duplicates)")
    print("\n[Combined] class balance:")
    counts = combined["label"].value_counts()
    for label, count in counts.items():
        print(f"  {label:<12} {count:>6}  ({count / len(combined):.1%})")

    out_path = DATASETS_DIR / "combined_mental_health.csv"
    combined.to_csv(out_path, index=False)
    print(f"\nSaved combined dataset to {out_path}")

    return combined


if __name__ == "__main__":
    combine_and_save()
