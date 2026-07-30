import os
import random
from datetime import timedelta

from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

client = MongoClient(os.getenv("MONGODB_URI"))
db = client["test"]

products = list(db.products.find())

if len(products) == 0:
    print("No products found.")
    exit()

db.restockhistories.delete_many({})

count = 0

for product in products:

    # Give each product 3-6 historical stockouts
    for _ in range(random.randint(3, 6)):

        # Random date in last year
        stock_out = (
            __import__("datetime").datetime.now()
            - timedelta(days=random.randint(30, 360))
        )

        # Restocked after 2-20 days
        restock_days = random.randint(2, 20)

        restock_date = stock_out + timedelta(days=restock_days)

        db.restockhistories.insert_one({
            "product": product["_id"],
            "seller": product["seller"],
            "category": product["category"],

            "stockBeforeOut": random.randint(5, 40),

            "stockOutDate": stock_out,

            "predictedDays": None,
            "sellerFinalDays": None,

            "predictionStatus": "Approved",

            "actualRestockDate": restock_date,
            "actualRestockDays": restock_days,

            "createdAt": stock_out,
            "updatedAt": restock_date
        })

        count += 1

print(f"Created {count} historical restock records.")