const temperatureElement = document.getElementById("temperature");
const humidityElement = document.getElementById("humidity");
const currentTimeElement = document.getElementById("current-time");
const readingsList = document.getElementById("readings-list");
const fetchButton = document.getElementById("fetch-button");
const messageElement = document.getElementById("message");

function formatDate(value) {
  return new Date(value).toLocaleString();
}

async function loadCurrentReading() {
  try {
    const response = await fetch("/api/readings/current");
    if (!response.ok) {
      throw new Error("Could not load current reading.");
    }

    const reading = await response.json();

    if (!reading) {
      temperatureElement.textContent = "-- °C";
      humidityElement.textContent = "-- %";
      currentTimeElement.textContent = "No reading available yet.";
      return;
    }

    temperatureElement.textContent = reading.temperature + " °C";
    humidityElement.textContent = reading.humidity + " %";
    currentTimeElement.textContent = "Last update: " + formatDate(reading.timestamp);
  } catch (error) {
    messageElement.textContent = error.message;
  }
}

async function loadLast24Hours() {
  try {
    const response = await fetch("/api/readings/last24");
    if (!response.ok) {
      throw new Error("Could not load readings.");
    }

    const readings = await response.json();
    readingsList.innerHTML = "";

    if (readings.length === 0) {
      readingsList.innerHTML = '<tr><td colspan="3">No readings in the last 24 hours.</td></tr>';
      return;
    }

    readings.forEach((reading) => {
      const row = document.createElement("tr");

      const dateCell = document.createElement("td");
      dateCell.textContent = formatDate(reading.timestamp);

      const temperatureCell = document.createElement("td");
      temperatureCell.textContent = reading.temperature;

      const humidityCell = document.createElement("td");
      humidityCell.textContent = reading.humidity;

      row.appendChild(dateCell);
      row.appendChild(temperatureCell);
      row.appendChild(humidityCell);
      readingsList.appendChild(row);
    });
  } catch (error) {
    readingsList.innerHTML = '<tr><td colspan="3">Could not load readings.</td></tr>';
    messageElement.textContent = error.message;
  }
}

async function refreshInterface() {
  await loadCurrentReading();
  await loadLast24Hours();
}

fetchButton.addEventListener("click", async () => {
  fetchButton.disabled = true;
  messageElement.textContent = "Fetching weather data...";

  try {
    const response = await fetch("/api/readings/fetch-now", {
      method: "POST"
    });

    if (!response.ok) {
      throw new Error("Fetch Now failed. Please try again.");
    }

    messageElement.textContent = "New reading saved successfully.";
    await refreshInterface();
  } catch (error) {
    messageElement.textContent = error.message;
  } finally {
    fetchButton.disabled = false;
  }
});

refreshInterface();
