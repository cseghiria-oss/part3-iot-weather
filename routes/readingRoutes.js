const express = require("express");
const Reading = require("../models/Reading");
const fetchWeather = require("../utils/fetchWeather");

const router = express.Router();

// POST /readings/fetch-now: fetch a new measurement and store it.
router.post("/readings/fetch-now", async (req, res) => {
  try {
    const weather = await fetchWeather();
    const reading = await Reading.create(weather);
    res.status(201).json(reading);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch and store weather reading." });
  }
});

// GET /readings/current: return the latest measurement.
router.get("/readings/current", async (req, res) => {
  try {
    const reading = await Reading.findOne().sort({ timestamp: -1 });
    res.json(reading);
  } catch (error) {
    res.status(500).json({ message: "Could not get the current reading." });
  }
});

// GET /readings/last24: return measurements from the last 24 hours.
router.get("/readings/last24", async (req, res) => {
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const readings = await Reading.find({ timestamp: { $gte: since } })
      .sort({ timestamp: -1 });
    res.json(readings);
  } catch (error) {
    res.status(500).json({ message: "Could not get readings from the last 24 hours." });
  }
});

// GET /readings: return all stored measurements.
router.get("/readings", async (req, res) => {
  try {
    const readings = await Reading.find().sort({ timestamp: -1 });
    res.json(readings);
  } catch (error) {
    res.status(500).json({ message: "Could not get all readings." });
  }
});

// DELETE /readings/:id: delete one measurement.
router.delete("/readings/:id", async (req, res) => {
  try {
    const reading = await Reading.findByIdAndDelete(req.params.id);
    if (!reading) {
      return res.status(404).json({ message: "Reading not found." });
    }
    res.json({ message: "Reading deleted." });
  } catch (error) {
    res.status(400).json({ message: "Invalid reading ID." });
  }
});

module.exports = router;
