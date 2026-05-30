import razorpay
import os
from dotenv import load_dotenv

load_dotenv()

RAZORPAY_KEY_ID = os.getenv("RAZORPAY_KEY_ID")
RAZORPAY_KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET")

print(f"Testing with Key: {RAZORPAY_KEY_ID}")

client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))

try:
    order = client.order.create({
        "amount": 100,
        "currency": "INR",
        "payment_capture": "1"
    })
    print("Order Created Successfully!")
    print(order)
except Exception as e:
    print(f"Error: {e}")
