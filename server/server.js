const express = require("express");
const axios = require("axios");
const cors = require("cors");
require("dotenv").config();

const app = express(); // 🔥 THIS WAS MISSING

app.use(cors());

const PORT = 5000;

// 🌤 WEATHER ROUTE
app.get("/weather", async (req, res) => {
  const { city, lat, lon } = req.query;

  try {
    let weatherUrl = "";

    if (city) {
      weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${process.env.API_KEY}&units=metric`;
    } else if (lat && lon) {
      weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${process.env.API_KEY}&units=metric`;
    } else {
      return res.status(400).json({ error: "No location provided" });
    }

    const weatherRes = await axios.get(weatherUrl);

    let customName = weatherRes.data.name;

    // 🌍 Reverse Geocoding (FIX LOCATION NAME)
    if (lat && lon) {
      const geoRes = await axios.get(
        `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${process.env.API_KEY}`
      );

      console.log("📍 GEO DATA:", geoRes.data);

      if (geoRes.data && geoRes.data.length > 0) {
        const loc = geoRes.data[0];

        customName = `${loc.name}${loc.state ? ", " + loc.state : ""}, ${loc.country}`;
      }
    }

    res.json({
      ...weatherRes.data,
      customName,
    });

  } catch (error) {
    console.error("❌ ERROR:", error.response?.data || error.message);
    res.status(500).json({ error: "Error fetching weather" });
  }
});

app.get("/forecast", async (req, res) => {
  const { city, lat, lon } = req.query;

  try {
    let url = "";

    if (city) {
      url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${process.env.API_KEY}&units=metric`;
    } else if (lat && lon) {
      url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${process.env.API_KEY}&units=metric`;
    }

    const response = await axios.get(url);
    res.json(response.data);

  } catch (error) {
    res.status(500).json({ error: "Error fetching forecast" });
  }
});

// 🚀 START SERVER
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});