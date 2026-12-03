const express = require("express");
const mongoose = require("mongoose");
const axios = require("axios");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Cloud configuration
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/SmartFoodAI";
const ML_API_URL = process.env.ML_API_URL || "https://smartfoodai.onrender.com/predict";
const PORT = process.env.PORT || 3000;

// Connect to MongoDB
mongoose.connect(MONGO_URI)
    .then(() => console.log("MongoDB Connected Successfully"))
    .catch(err => console.log("MongoDB Error:", err));

// Prediction Schema
const predictionSchema = new mongoose.Schema({
    day: String,
    food_item: String,
    customers: Number,
    price: Number,
    special_event: Number,
    predicted_demand: Number,
    recommended_quantity: Number,
    date: {
        type: Date,
        default: Date.now
    }
});

const Prediction = mongoose.model("Prediction", predictionSchema);

// Home Route
app.get("/", (req, res) => {
    res.send("Smart Food AI Backend is Running!");
});

// Prediction Route
app.post("/predict", async (req, res) => {
    try {
        const mlResponse = await axios.post(
            ML_API_URL,
            req.body
        );

        const result = mlResponse.data;

        const record = new Prediction({
            ...req.body,
            predicted_demand: result.predicted_demand,
            recommended_quantity: result.recommended_quantity
        });

        await record.save();

        res.json({
            predicted_demand: result.predicted_demand,
            recommended_quantity: result.recommended_quantity,
            message: "Prediction saved successfully!"
        });

    } catch (error) {
        console.log(error.message);
        res.status(500).json({
            error: "Prediction failed. Check ML API and MongoDB connection."
        });
    }
});

// View Prediction History
app.get("/history", async (req, res) => {
    try {
        const history = await Prediction.find().sort({ date: -1 });
        res.json(history);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`Backend running on port ${PORT}`);
});