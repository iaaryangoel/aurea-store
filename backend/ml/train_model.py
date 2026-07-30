import pandas as pd
import joblib
from sklearn.ensemble import RandomForestRegressor

# -------------------------
# Load Dataset
# -------------------------

df = pd.read_csv("ml/dataset.csv")

if len(df) == 0:
    print("Dataset is empty.")
    exit()

# -------------------------
# Features
# -------------------------

X = df[
    [
        "productAvgRestockDays",
        "sellerAvgRestockDays",
        "categoryAvgRestockDays",
        "productPreviousRestocks",
        "stockBeforeOut",
        "month",
    ]
]

y = df["actualRestockDays"]

# -------------------------
# Train Model
# -------------------------

model = RandomForestRegressor(
    n_estimators=200,
    random_state=42
)

model.fit(X, y)

# -------------------------
# Save Model
# -------------------------

joblib.dump(model, "ml/restock_model.pkl")

print("Model trained successfully.")