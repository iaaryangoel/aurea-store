import os
import joblib
import pandas as pd

from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()


#mongo ka connection
client = MongoClient(os.getenv("MONGODB_URI"))
db = client["test"]

history = db.restockhistories

#model load
model = joblib.load("ml/restock_model.pkl")

current_month = pd.Timestamp.now().month

count = 0

#waiting for prediction after stock out krke ye create hua hoga
pending_events = history.find({
    "actualRestockDate": None,
    "predictedDays": None
})

for event in pending_events:

    product_id = event["product"]
    seller_id = event["seller"]
    category_id = event["category"]

    # ==========================================
    # PRODUCT HISTORY
    # ==========================================

    product_history = list(history.find({
        "product": product_id,
        "actualRestockDays": {"$ne": None}
    }))

    # ==========================================
    # SELLER HISTORY
    # ==========================================

    seller_history = list(history.find({
        "seller": seller_id,
        "actualRestockDays": {"$ne": None}
    }))

    # ==========================================
    # CATEGORY HISTORY
    # ==========================================

    category_history = list(history.find({
        "category": category_id,
        "actualRestockDays": {"$ne": None}
    }))

    # ------------------------------------------
    # Same features used while training
    # ------------------------------------------

    product_avg = (
        sum(h["actualRestockDays"] for h in product_history) /
        len(product_history)
    ) if product_history else 0

    seller_avg = (
        sum(h["actualRestockDays"] for h in seller_history) /
        len(seller_history)
    ) if seller_history else 0

    category_avg = (
        sum(h["actualRestockDays"] for h in category_history) /
        len(category_history)
    ) if category_history else 0

    previous_restocks = len(product_history)

    stock_before_out = event.get("stockBeforeOut", 0)

    X = pd.DataFrame([{
        "productAvgRestockDays": product_avg,
        "sellerAvgRestockDays": seller_avg,
        "categoryAvgRestockDays": category_avg,
        "productPreviousRestocks": previous_restocks,
        "stockBeforeOut": stock_before_out,
        "month": current_month
    }])

    predicted = round(model.predict(X)[0])

    if predicted < 1:
        predicted = 1

    #saving prediction made
    history.update_one(
        {"_id": event["_id"]},
        {
            "$set": {
                "predictedDays": int(predicted),
                "predictionStatus": "Pending"
            }
        }
    )

    count += 1

print(f"Predicted {count} pending events.")