const axios = require("axios");

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchWeather() {
  const url = "https://api.open-meteo.com/v1/forecast";
  let response;

  // On shared hosting, Open-Meteo can answer 429 (too many requests): retry a few times.
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      response = await axios.get(url, {
        params: {
          latitude: 36.75,
          longitude: 3.06,
          current: "temperature_2m,relative_humidity_2m"
        },
        timeout: 15000
      });
      break;
    } catch (error) {
      const status = error.response && error.response.status;
      if (status !== 429 || attempt === 4) {
        throw error;
      }
      await wait(attempt * 3000);
    }
  }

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
    timestamp: new Date()
  };
}

module.exports = fetchWeather;
