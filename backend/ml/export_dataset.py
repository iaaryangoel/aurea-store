import os
from dotenv import load_dotenv
from pymongo import MongoClient
import pandas as pd

load_dotenv()

client = MongoClient(os.getenv("MONGODB_URI"))
db = client["test"]

history = list(
    db.restockhistories.find(
        {
            "actualRestockDate": {"$ne": None}
        }
    ).sort("stockOutDate", 1)
)

rows = []

for i, current in enumerate(history):

    stock_out = current["stockOutDate"]
    restocked = current["actualRestockDate"]

    actual_days = (restocked - stock_out).days

    product_history = [
        h["actualRestockDays"]
        for h in history[:i]
        if str(h["product"]) == str(current["product"])
        and h.get("actualRestockDays") is not None
    ]

    seller_history = [
        h["actualRestockDays"]
        for h in history[:i]
        if str(h["seller"]) == str(current["seller"])
        and h.get("actualRestockDays") is not None
    ]

    category_history = [
        h["actualRestockDays"]
        for h in history[:i]
        if str(h["category"]) == str(current["category"])
        and h.get("actualRestockDays") is not None
    ]

    product_avg = (
        sum(product_history) / len(product_history)
        if product_history
        else 0
    )

    seller_avg = (
        sum(seller_history) / len(seller_history)
        if seller_history
        else 0
    )

    category_avg = (
        sum(category_history) / len(category_history)
        if category_history
        else 0
    )

    rows.append({

        "productAvgRestockDays": product_avg,

        "sellerAvgRestockDays": seller_avg,

        "categoryAvgRestockDays": category_avg,

        "productPreviousRestocks": len(product_history),

        "stockBeforeOut": current["stockBeforeOut"],

        "month": stock_out.month,

        "actualRestockDays": actual_days

    })

df = pd.DataFrame(rows)

os.makedirs("ml", exist_ok=True)

df.to_csv("ml/dataset.csv", index=False)

print(f"Dataset exported ({len(df)} rows)")