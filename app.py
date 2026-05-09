from flask import Flask, request
import requests
import os
from dotenv import load_dotenv

# 🔥 load .env file
load_dotenv()

app = Flask(__name__)

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

TABLE_URL = f"{SUPABASE_URL}/rest/v1/parking_spots"

headers = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Content-Type": "application/json"
}

@app.route('/update', methods=['POST'])
def update():
    data = request.json
    print("Received:", data)

    spot_id = data["spot_id"]
    status = data["status"]

    response = requests.patch(
        f"{TABLE_URL}?id=eq.{spot_id}",
        json={"status": status},
        headers=headers
    )

    print("Supabase response:", response.text)

    return "OK"

if __name__ == "__main__":
    app.run(host='0.0.0.0', port=5000)