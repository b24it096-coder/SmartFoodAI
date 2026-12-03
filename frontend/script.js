async function predictFood() {

    const day = document.getElementById("day").value;
    const food = document.getElementById("food").value;
    const customers = Number(document.getElementById("customers").value);
    const price = Number(document.getElementById("price").value);
    const event = Number(document.getElementById("event").value);

    const message = document.getElementById("message");
    const button = document.getElementById("predictBtn");

    if (
        document.getElementById("customers").value === "" ||
        document.getElementById("price").value === "" ||
        !Number.isInteger(customers) ||
        customers < 0 ||
        price < 0
    ) {
        message.innerText = "Please enter valid details.";
        return;
    }

    message.innerText = "";
    button.disabled = true;
    button.innerText = "Predicting...";

    try {

        const response = await fetch(
            "https://smartfoodai-backend-03m5.onrender.com/predict",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    day: day,
                    food_item: food,
                    customers: customers,
                    price: price,
                    special_event: event
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Prediction failed");
        }

        document.getElementById("demand").innerText =
            data.predicted_demand + " portions";

        document.getElementById("preparation").innerText =
            data.recommended_quantity + " portions";

        document.getElementById("advice").innerText =
            "Prepare food according to predicted demand to reduce wastage.";

        document.getElementById("result").style.display = "block";

        message.innerText = "Prediction completed successfully!";

    } catch (error) {

        console.error("Prediction error:", error);

        message.innerText = "Error: " + error.message;

    } finally {

        button.disabled = false;
        button.innerText = "Predict Food Demand";
    }
}