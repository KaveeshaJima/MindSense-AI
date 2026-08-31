from datasets import load_dataset

print("Downloading GoEmotions dataset...")
dataset = load_dataset("google-research-datasets/go_emotions", "simplified")

dataset["train"].to_csv("datasets/goemotions_train.csv")
dataset["validation"].to_csv("datasets/goemotions_val.csv")
dataset["test"].to_csv("datasets/goemotions_test.csv")

print("Done! Saved to datasets/ folder")