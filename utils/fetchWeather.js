const axios = require("axios");

async function fetchWeather() {
  const url = "https://api.open-meteo.com/v1/forecast";
  const response = await axios.get(url, {
    params: {
      latitude: 36.75,
      longitude: 3.06,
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
    throw new Error("The weather API did not return temperature and humidity.");
  }

  return {
    temperature: current.temperature_2m,
    humidity: current.relative_humidity_2m,
    timestamp: current.time ? new Date(current.time + "Z") : new Date()
  };
}

module.exports = fetchWeather;
