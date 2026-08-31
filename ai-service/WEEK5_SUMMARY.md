# Week 5 — Real DistilBERT Classifier: Files Changed/Added

Summary of every file touched in `ai-service/` while replacing the Week 4
keyword-matching stub with a fine-tuned DistilBERT model. Raw source
datasets (`goemotions_*.csv`, `depression_dataset_reddit_cleaned.csv`) and
`backend/`, `frontend/` were not modified, per constraints.

## Task 1 — Dataset inspection, label mapping, combination

| File | Status | Purpose |
|---|---|---|
| `training/prepare_dataset.py` | added | Inspects raw datasets, maps GoEmotions' 28 labels + the binary Reddit depression label down to the app's 4 classes, combines into one dataset |
| `datasets/combined_mental_health.csv` | added | Output of the above — 52,873 rows, columns `text, label` |

**Mapping used:** depression ← sadness, grief, remorse, disappointment. anxiety ← fear, nervousness, embarrassment. stress ← anger, annoyance, disgust, disapproval, confusion. neutral ← neutral + all clearly positive emotions. GoEmotions multi-label rows (16.2% of raw data) were dropped rather than guessing a priority order.

**Class balance after mapping:** neutral 74.3% / stress 12.4% / depression 11.6% / anxiety 1.7% — anxiety's underrepresentation was flagged and addressed via class weighting (Task 3), not oversampling.

## Task 2 — Train/val/test split

| File | Status | Purpose |
|---|---|---|
| `training/split_dataset.py` | added | Stratified 80/10/10 split; computes class weights |
| `datasets/train.csv` | added | 42,298 rows |
| `datasets/val.csv` | added | 5,287 rows |
| `datasets/test.csv` | added | 5,288 rows — held out, never used in training or validation |
| `datasets/class_weights.csv` | added | `compute_class_weight('balanced', ...)`, computed from train split only |

**Class weights:** anxiety 14.6868, depression 2.1559, neutral 0.3365, stress 2.0134.

## Task 3 — Fine-tuning

| File | Status | Purpose |
|---|---|---|
| `training/train_model.py` | added | Fine-tunes `distilbert-base-uncased`, 4-class head, `WeightedTrainer` (class-weighted cross-entropy loss) |
| `saved_model/config.json`, `model.safetensors`, `tokenizer.json`, `tokenizer_config.json`, `training_args.bin` | added | The fine-tuned model + tokenizer artifacts |
| `requirements.txt` | modified | Added `accelerate>=1.1.0` (required by `Trainer`, missing from the original freeze) and `matplotlib` (needed for Task 4) |

**Final hyperparameters** (tuned down from an initial CPU-time estimate of ~20.7 hours): `max_length=128` (from 256 — journal entries are short-form), `num_train_epochs=3` (from 4), batch size 16, lr 2e-5, weight_decay 0.01, `torch.set_num_threads(12)` (auto-detected via `os.cpu_count()`, matching the training machine's core count). Per-epoch checkpointing with automatic resume; a live per-epoch timing estimate prints after epoch 1.

**Final validation metrics (epoch 3):** accuracy 0.8163, precision 0.8393, recall 0.8163, F1 0.8251.

## Task 4 — Evaluation

| File | Status | Purpose |
|---|---|---|
| `training/evaluate_model.py` | added | Runs the fine-tuned model against the held-out test split; reports accuracy, per-class precision/recall/F1, confusion matrix |
| `training/confusion_matrix.png` | added | Confusion matrix over the 4 classes on the test split |

**Test-set results:** overall accuracy 82.92%. Depression recall 84.83% (safety-critical class — strong). Anxiety recall 76.67% (from just 1.7% of training data — confirms class weighting was an effective mitigation). Weakest class: stress, F1 56.18% — documented limitation, attributed to semantic overlap between the GoEmotions labels mapped to "stress" (annoyance/anger/disgust/disapproval/confusion) and neutral text.

## Task 5 — Swap stub for real model

| File | Status | Purpose |
|---|---|---|
| `model/classifier.py` | rewritten | Loads the fine-tuned model from `saved_model/` once at import time; `predict_emotion()` now returns `softmax(logits)[predicted_class]` as confidence instead of a random value. Signature unchanged: `predict_emotion(text: str) -> tuple[str, float]` |
| `model/classifier_stub.py` | added | The original Week 4 keyword-matching logic, preserved verbatim (not deleted) as a baseline/fallback reference; not imported anywhere |
| `main.py` | **untouched** | No changes required — this was the point of keeping the function signature stable |

## Task 6 — End-to-end verification

No files changed — verification only, run on the training machine (the ~260MB model couldn't transfer into the sandbox used for this session, so Tasks 4 and 6 were executed locally rather than by Claude directly).

- Health check (`GET /`): passing
- `POST /analyze`, "market/vegetables" → neutral, 0.9939 confidence, LOW risk
- `POST /analyze`, "overwhelmed with workload" → neutral, 0.9299 confidence, LOW risk (expected stress; consistent with stress being the weakest class in evaluation, not a bug)
- `POST /analyze`, "hopeless and worthless" → depression, 0.8643 confidence, HIGH risk
- Startup logs confirmed the real model loaded (not the stub), via the `[classifier] Model loaded. Labels: [...]` print line

## Full file tree — `ai-service/` after this session

```
ai-service/
├── venv/                              (untouched)
├── main.py                            (untouched)
├── requirements.txt                   modified — added accelerate, matplotlib
├── .env                                (untouched)
├── .gitignore                          (untouched)
├── model/
│   ├── __init__.py                    (untouched)
│   ├── classifier.py                  rewritten — real model
│   └── classifier_stub.py             added — archived Week 4 stub
├── training/
│   ├── prepare_dataset.py             added — Task 1
│   ├── split_dataset.py               added — Task 2
│   ├── train_model.py                 added — Task 3
│   ├── evaluate_model.py              added — Task 4
│   └── confusion_matrix.png           added — Task 4 output
├── datasets/
│   ├── goemotions_train.csv           (untouched — raw source)
│   ├── goemotions_val.csv             (untouched — raw source)
│   ├── goemotions_test.csv            (untouched — raw source)
│   ├── depression_dataset_reddit_cleaned.csv   (untouched — raw source)
│   ├── combined_mental_health.csv     added — Task 1 output
│   ├── train.csv                      added — Task 2 output
│   ├── val.csv                        added — Task 2 output
│   ├── test.csv                       added — Task 2 output
│   └── class_weights.csv              added — Task 2 output
└── saved_model/
    ├── config.json                    added — Task 3 output
    ├── model.safetensors              added — Task 3 output (~260MB)
    ├── tokenizer.json                 added — Task 3 output
    ├── tokenizer_config.json          added — Task 3 output
    └── training_args.bin              added — Task 3 output
```
