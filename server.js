const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const readingRoutes = require("./routes/readingRoutes");
const Reading = require("./models/Reading");
const fetchWeather = require("./utils/fetchWeather");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/WeatherDB";

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/api", readingRoutes);

async function fetchAndStore() {
  try {
    const weather = await fetchWeather();
    const reading = new Reading(weather);
    await reading.save();
    console.log("Weather reading saved:", reading);
  } catch (error) {
    console.error("Automatic weather collection failed:", error.message);
  }
}

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB");

    // Collect one reading immediately, then automatically every hour.
    fetchAndStore();
    setInterval(fetchAndStore, 60 * 60 * 1000);

    app.listen(PORT, () => {
      console.log("Server running on port " + PORT);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  });
