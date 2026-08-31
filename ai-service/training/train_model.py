"""
Task 3 — fine-tune DistilBERT on the combined mental-health dataset.

Loads distilbert-base-uncased, fine-tunes it as a 4-class sequence
classifier (anxiety / depression / neutral / stress) on ../datasets/
train.csv + val.csv (produced by split_dataset.py), and saves the final
model + tokenizer to ../saved_model/ for classifier.py to load.

CLASS IMBALANCE — WEIGHTED LOSS, NOT OVERSAMPLING
--------------------------------------------------
The anxiety class has only 720 training examples (1.7% of the 42,298-row
train split) after Task 1's dataset combination. The chosen mitigation is
WEIGHTED CROSS-ENTROPY LOSS, not oversampling: duplicating those same 720
unique texts to numerically balance the class risks the model
memorizing those exact examples rather than learning the general
pattern, which would look good on paper (balanced counts) while actually
hurting generalization. Weighting instead penalizes a misclassified
anxiety example more heavily in the loss, without ever showing the model
the same text twice.

Weights are sklearn's `compute_class_weight('balanced', ...)`, i.e.
inverse class frequency, computed by split_dataset.py from the TRAIN
split only and saved to ../datasets/class_weights.csv. As computed:

    anxiety      14.6868
    depression    2.1559
    neutral       0.3365
    stress        2.0134

These are loaded at runtime below (not hardcoded) via WeightedTrainer,
a small Trainer subclass that overrides compute_loss to use a
class-weighted CrossEntropyLoss instead of the Trainer default.

CPU-TIME TUNING (post dry-run adjustments)
-------------------------------------------
A structural smoke test (tiny random model, offline — the dev sandbox
this was authored in has no network access to huggingface.co) confirmed
the pipeline works, but a real-architecture benchmark on that sandbox's
2-thread CPU projected ~20.7 hours for 4 epochs at max_length=256. Since
the actual training machine has 12 logical cores, not 2, three changes
were made before running for real:

  1. max_length: 256 -> 128. Journal entries are short-form (1-3
     sentences), so 256 tokens was unnecessary headroom that roughly
     doubles attention cost for no benefit.
  2. num_train_epochs: 4 -> 3. With 42,298 rows and weighted loss already
     addressing class imbalance, 3 epochs is a reasonable ceiling before
     diminishing returns / overfitting risk on a dataset this size.
  3. torch.set_num_threads(N): explicitly set to the training machine's
     logical core count (12, reported by the user via `os.cpu_count()`)
     rather than relying on whatever default torch picks, since PyTorch
     doesn't always use every available core out of the box.

RESUMABILITY
------------
Checkpoints are written to training/checkpoints/ every epoch. If this
script is interrupted, re-running it will automatically resume from the
latest checkpoint found there (see `resume_from_checkpoint` below) rather
than starting over. Verified with a smoke test: train for a few steps,
kill, re-run, confirm it picks up from the saved checkpoint instead of
restarting — see NOTES.md / conversation history for that check; nothing
about the max_length/epoch changes above affects this, since checkpoints
are keyed by optimizer/model state, not by tokenization settings.

WHY predict_emotion()'s SIGNATURE DOESN'T CHANGE
-------------------------------------------------
This script only produces artifacts in ../saved_model/. All prediction
logic changes for Task 5 live in model/classifier.py, not here.
"""

import os
import time
from pathlib import Path

import numpy as np
import pandas as pd
import torch
from torch.utils.data import Dataset
from transformers import (
    AutoModelForSequenceClassification,
    AutoTokenizer,
    EarlyStoppingCallback,
    Trainer,
    TrainerCallback,
    TrainingArguments,
)

BASE_DIR = Path(__file__).resolve().parent.parent
DATASETS_DIR = BASE_DIR / "datasets"
CHECKPOINT_DIR = BASE_DIR / "training" / "checkpoints"
SAVED_MODEL_DIR = BASE_DIR / "saved_model"

MODEL_NAME = "distilbert-base-uncased"
MAX_LENGTH = 128  # reduced from 256 — journal entries are short-form (1-3 sentences)
NUM_EPOCHS = 3  # reduced from 4 — see "CPU-TIME TUNING" in the module docstring

# Number of CPU threads torch uses for training. Auto-detected via
# os.cpu_count() so this stays correct on whatever machine runs the
# script (12 logical cores on the machine this was tuned for). Override
# with a literal int here if you ever want to pin a specific value
# instead (e.g. to leave a core free for other work).
CPU_THREADS = os.cpu_count() or 4

# Fixed label order — MUST match split_dataset.py and model/classifier.py,
# since this determines which integer id each class name is trained
# against. Stored in the saved model's config (id2label/label2id) so
# classifier.py doesn't need to hardcode this list separately.
LABELS = ["anxiety", "depression", "neutral", "stress"]
LABEL2ID = {label: i for i, label in enumerate(LABELS)}
ID2LABEL = {i: label for i, label in enumerate(LABELS)}


class TextClassificationDataset(Dataset):
    """Simple in-memory tokenized dataset — small enough (~50k rows of
    short text) that pre-tokenizing everything up front is fine and keeps
    this script dependency-light (no need for the separate `datasets`
    library)."""

    def __init__(self, texts, label_ids, tokenizer, max_length=MAX_LENGTH):
        self.encodings = tokenizer(
            list(texts),
            truncation=True,
            padding="max_length",
            max_length=max_length,
        )
        self.label_ids = list(label_ids)

    def __len__(self):
        return len(self.label_ids)

    def __getitem__(self, idx):
        item = {key: torch.tensor(values[idx]) for key, values in self.encodings.items()}
        item["labels"] = torch.tensor(self.label_ids[idx])
        return item


def load_split(name: str, tokenizer) -> TextClassificationDataset:
    df = pd.read_csv(DATASETS_DIR / f"{name}.csv")
    label_ids = df["label"].map(LABEL2ID)
    if label_ids.isna().any():
        bad = df.loc[label_ids.isna(), "label"].unique()
        raise ValueError(f"Found labels in {name}.csv not in LABELS={LABELS}: {bad}")
    return TextClassificationDataset(df["text"].tolist(), label_ids.tolist(), tokenizer)


def load_class_weights() -> torch.Tensor:
    weights_df = pd.read_csv(DATASETS_DIR / "class_weights.csv").set_index("label")
    ordered = [weights_df.loc[label, "weight"] for label in LABELS]
    return torch.tensor(ordered, dtype=torch.float)


def compute_metrics(eval_pred):
    from sklearn.metrics import accuracy_score, precision_recall_fscore_support

    logits, labels = eval_pred
    preds = np.argmax(logits, axis=-1)
    precision, recall, f1, _ = precision_recall_fscore_support(
        labels, preds, average="weighted", zero_division=0
    )
    return {
        "accuracy": accuracy_score(labels, preds),
        "precision": precision,
        "recall": recall,
        "f1": f1,
    }


class WeightedTrainer(Trainer):
    """Trainer subclass that swaps the default (unweighted) cross-entropy
    loss for one weighted by class frequency — see module docstring."""

    def __init__(self, *args, class_weights: torch.Tensor, **kwargs):
        super().__init__(*args, **kwargs)
        self.class_weights = class_weights

    def compute_loss(self, model, inputs, return_outputs=False, **kwargs):
        labels = inputs.pop("labels")
        outputs = model(**inputs)
        logits = outputs.logits
        loss_fct = torch.nn.CrossEntropyLoss(weight=self.class_weights.to(logits.device))
        loss = loss_fct(logits.view(-1, len(LABELS)), labels.view(-1))
        return (loss, outputs) if return_outputs else loss


class EpochTimingCallback(TrainerCallback):
    """
    Prints how long each epoch actually took on THIS machine, and — once,
    right after epoch 1 — extrapolates that to an estimated total training
    time. The sandbox benchmark used to plan max_length/epochs above ran
    on a 2-thread container and was explicitly not representative of the
    real training machine; this callback gives a live, real number instead
    of trusting that estimate further.
    """

    def __init__(self):
        self._epoch_start = None
        self._reported_estimate = False

    def on_epoch_begin(self, args, state, control, **kwargs):
        self._epoch_start = time.time()

    def on_epoch_end(self, args, state, control, **kwargs):
        if self._epoch_start is None:
            return
        epoch_elapsed = time.time() - self._epoch_start
        completed_epoch = round(state.epoch)
        print(f"\n[timing] Epoch {completed_epoch} took {epoch_elapsed / 60:.1f} min.")

        if not self._reported_estimate:
            total_epochs = int(args.num_train_epochs)
            remaining_epochs = max(total_epochs - completed_epoch, 0)
            est_total_seconds = epoch_elapsed * total_epochs
            est_remaining_seconds = epoch_elapsed * remaining_epochs
            print(
                f"[timing] Estimated total training time on this machine: "
                f"{est_total_seconds / 60:.1f} min ({est_total_seconds / 3600:.2f} hours) "
                f"for {total_epochs} epochs — "
                f"~{est_remaining_seconds / 60:.1f} min remaining after this epoch."
            )
            self._reported_estimate = True


def build_training_args(**overrides) -> TrainingArguments:
    """
    Reasonable defaults for CPU-only fine-tuning of a small (4-class,
    ~42k row) dataset: 3 epochs, batch size 16, lr 2e-5, weight_decay
    0.01. `eval_strategy` is the current TrainingArguments field name;
    older transformers versions call it `evaluation_strategy` — if you
    hit a TypeError on that kwarg, rename it to match your installed
    version (check with `pip show transformers`).
    """
    defaults = dict(
        output_dir=str(CHECKPOINT_DIR),
        num_train_epochs=NUM_EPOCHS,
        per_device_train_batch_size=16,
        per_device_eval_batch_size=32,
        learning_rate=2e-5,
        weight_decay=0.01,
        eval_strategy="epoch",
        save_strategy="epoch",
        save_total_limit=2,
        load_best_model_at_end=True,
        metric_for_best_model="f1",
        greater_is_better=True,
        logging_strategy="steps",
        logging_steps=50,
        report_to=[],
    )
    defaults.update(overrides)
    try:
        return TrainingArguments(**defaults)
    except TypeError:
        # Older transformers: evaluation_strategy instead of eval_strategy.
        defaults["evaluation_strategy"] = defaults.pop("eval_strategy")
        return TrainingArguments(**defaults)


def find_latest_checkpoint():
    if not CHECKPOINT_DIR.exists():
        return None
    checkpoints = sorted(
        CHECKPOINT_DIR.glob("checkpoint-*"),
        key=lambda p: int(p.name.split("-")[-1]),
    )
    return str(checkpoints[-1]) if checkpoints else None


def main():
    torch.set_num_threads(CPU_THREADS)
    print(f"torch using {CPU_THREADS} CPU threads (os.cpu_count()={os.cpu_count()})")

    print(f"Loading tokenizer and base model: {MODEL_NAME}")
    tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
    model = AutoModelForSequenceClassification.from_pretrained(
        MODEL_NAME,
        num_labels=len(LABELS),
        id2label=ID2LABEL,
        label2id=LABEL2ID,
    )

    print(f"Tokenizing train/val splits (max_length={MAX_LENGTH})...")
    train_dataset = load_split("train", tokenizer)
    val_dataset = load_split("val", tokenizer)
    print(f"  train: {len(train_dataset)} rows | val: {len(val_dataset)} rows")

    class_weights = load_class_weights()
    print(f"Class weights loaded (order {LABELS}): {class_weights.tolist()}")

    training_args = build_training_args()
    print(f"Training for {NUM_EPOCHS} epochs, batch size {training_args.per_device_train_batch_size}")

    trainer = WeightedTrainer(
        model=model,
        args=training_args,
        train_dataset=train_dataset,
        eval_dataset=val_dataset,
        compute_metrics=compute_metrics,
        class_weights=class_weights,
        callbacks=[EarlyStoppingCallback(early_stopping_patience=2), EpochTimingCallback()],
    )

    resume_from = find_latest_checkpoint()
    if resume_from:
        print(f"Found existing checkpoint, resuming from: {resume_from}")
    else:
        print("No existing checkpoint found, starting fresh.")

    print("\nStarting training...")
    start = time.time()
    trainer.train(resume_from_checkpoint=resume_from)
    elapsed = time.time() - start
    print(f"\nTraining finished in {elapsed / 60:.1f} minutes ({elapsed:.0f}s).")

    print("\nFinal validation metrics:")
    metrics = trainer.evaluate()
    for key, value in metrics.items():
        print(f"  {key}: {value:.4f}" if isinstance(value, float) else f"  {key}: {value}")

    SAVED_MODEL_DIR.mkdir(parents=True, exist_ok=True)
    trainer.save_model(str(SAVED_MODEL_DIR))
    tokenizer.save_pretrained(str(SAVED_MODEL_DIR))
    print(f"\nSaved fine-tuned model + tokenizer to {SAVED_MODEL_DIR}")


if __name__ == "__main__":
    main()
