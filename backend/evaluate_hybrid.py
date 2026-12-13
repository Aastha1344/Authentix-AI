import pandas as pd
from sklearn.metrics import accuracy_score, precision_recall_fscore_support
from fake_detector import analyze_news

FAKE_PATH = "dataset/Fake.csv"
REAL_PATH = "dataset/True.csv"

fake_df = pd.read_csv(FAKE_PATH)
real_df = pd.read_csv(REAL_PATH)

fake_df["label"] = "Fake"
real_df["label"] = "Real"

df = pd.concat([fake_df, real_df], ignore_index=True)

# Use titles only
df["combined_text"] = df["title"].fillna("")
df = df[["combined_text", "label"]].dropna()

df = df[df["combined_text"].str.strip() != ""]

# Sample subset
df = df.sample(n=100, random_state=42)

y_true = []
y_pred = []

for _, row in df.iterrows():

    result = analyze_news(row["combined_text"])
    prediction = result["verdict"]

    # Convert Uncertain → Fake for binary evaluation
    if prediction == "Uncertain":
        prediction = "Fake"

    y_true.append(row["label"])
    y_pred.append(prediction)

accuracy = accuracy_score(y_true, y_pred)

precision, recall, f1, _ = precision_recall_fscore_support(
    y_true,
    y_pred,
    average="weighted",
    zero_division=0
)

print("\nHybrid System Evaluation")
print("------------------------")
print(f"Samples Tested: {len(df)}")
print(f"Accuracy: {accuracy:.4f}")
print(f"Precision: {precision:.4f}")
print(f"Recall: {recall:.4f}")
print(f"F1-score: {f1:.4f}")

print("Prediction Counts:", pd.Series(y_pred).value_counts().to_dict())
print("True Label Counts:", pd.Series(y_true).value_counts().to_dict())