const axios = require("axios");

const LATITUDE = 36.75;
const LONGITUDE = 3.06;

// Main source: Open-Meteo.
async function fromOpenMeteo() {
  const response = await axios.get("https://api.open-meteo.com/v1/forecast", {
    params: {
      latitude: LATITUDE,
      longitude: LONGITUDE,
      current: "temperature_2m,relative_humidity_2m"
    },
    timeout: 15000
  });

  const current = response.data.current;

  if (
    !current ||
    typeof current.temperature_2m !== "number" ||
    typeof current.relative_humidity_2m !== "number"
  ) {
    throw new Error("Open-Meteo did not return temperature and humidity.");
  }

  return {
    temperature: current.temperature_2m,
    humidity: current.relative_humidity_2m
  };
}

// Backup source, used only when Open-Meteo fails (for example HTTP 429): MET Norway.
async function fromMetNorway() {
  const response = await axios.get(
    "https://api.met.no/weatherapi/locationforecast/2.0/compact",
    {
      params: { lat: LATITUDE, lon: LONGITUDE },
      headers: { "User-Agent": "seghiria-iot-weather/1.0 (university PSet project)" },
      timeout: 15000
    }
  );

  const details = response.data.properties.timeseries[0].data.instant.details;

  if (
    typeof details.air_temperature !== "number" ||
    typeof details.relative_humidity !== "number"
  ) {
    throw new Error("MET Norway did not return temperature and humidity.");
  }

  return {
    temperature: details.air_temperature,
    humidity: details.relative_humidity
  };
}

async function fetchWeather() {
  let values;

  try {
    values = await fromOpenMeteo();
  } catch (error) {
    console.error("Open-Meteo failed, using backup source:", error.message);
    values = await fromMetNorway();
  }

  return {
    temperature: values.temperature,
    humidity: values.humidity,
    timestamp: new Date()
  };
}

module.exports = fetchWeather;
