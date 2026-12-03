from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import joblib
import numpy as np
import os

app = Flask(__name__)
CORS(app)

# Load trained model
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(BASE_DIR, "food_model.pkl")

model = joblib.load(model_path)

print("Food prediction model loaded successfully!")

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Smart Food AI API is running!"
    })


@app.route("/predict", methods=["POST"])
def predict():

    try:
        data = request.get_json()

        new_data = pd.DataFrame([{
            "day": data["day"],
            "food_item": data["food_item"],
            "customers": int(data["customers"]),
            "price": float(data["price"]),
            "special_event": int(data["special_event"])
        }])

        prediction = float(model.predict(new_data)[0])

        prediction = max(0, prediction)

        recommended = int(np.ceil(prediction * 1.05))

        return jsonify({
            "predicted_demand": round(prediction),
            "recommended_quantity": recommended
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 400


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)