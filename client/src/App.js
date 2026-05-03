import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import "leaflet-defaulticon-compatibility";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";

import clearBg from "./assets/clear.jpg";
import cloudsBg from "./assets/clouds.jpg";
import rainBg from "./assets/rain.jpg";
import snowBg from "./assets/snow.jpg";
import thunderBg from "./assets/thunder.jpg";

// 🖱 Map click handler
function MapClickHandler({ setWeather, setLoading }) {
  useMapEvents({
    click: async (e) => {
      const { lat, lng } = e.latlng;

      setLoading(true);

      try {
        const res = await axios.get(
          `http://localhost:5000/weather?lat=${lat}&lon=${lng}`
        );

        if (res.data && res.data.weather) {
          setWeather(res.data);
        }
      } catch {
        alert("Error fetching location weather");
      }

      setLoading(false);
    },
  });

  return null;
}

// 🗺 Smooth map movement
function ChangeMapView({ center }) {
  const map = useMapEvents({});

  useEffect(() => {
    map.flyTo(center, map.getZoom(), {
      duration: 2,
    });
  }, [center, map]);

  return null;
}

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);

  const getWeather = async (defaultCity) => {
    const searchCity = defaultCity || city;

    if (!searchCity) return;

    setLoading(true);

    try {
      const res = await axios.get(
        `http://localhost:5000/weather?city=${searchCity}`
      );

      setWeather(res.data);
      setCity("");
    } catch {
      alert("City not found");
    }

    setLoading(false);
  };

  useEffect(() => {
    getWeather("Hyderabad");
    // eslint-disable-next-line
  }, []);

  const condition = weather?.weather?.[0]?.main || "";

  // 🌄 DYNAMIC WEATHER BACKGROUNDS
  let backgroundImage = clearBg;

  if (condition.includes("Cloud")) {
    backgroundImage = cloudsBg;
  } else if (condition.includes("Rain")) {
    backgroundImage = rainBg;
  } else if (condition.includes("Snow")) {
    backgroundImage = snowBg;
  } else if (condition.includes("Thunder")) {
    backgroundImage = thunderBg;
  } else if (condition.includes("Clear")) {
    backgroundImage = clearBg;
  }

  // 🎨 CARD COLORS
  let cardStyle = "bg-white/20";

  if (condition.includes("Clear")) {
    cardStyle = "bg-yellow-200/20";
  } else if (condition.includes("Cloud")) {
    cardStyle = "bg-gray-300/20";
  } else if (condition.includes("Rain")) {
    cardStyle = "bg-blue-900/20";
  } else if (condition.includes("Snow")) {
    cardStyle = "bg-white/30";
  }

  return (
    <div
      className="min-h-screen bg-cover bg-center flex flex-col items-center justify-center p-6 relative transition-all duration-700"
      style={{
        backgroundImage: `url(${backgroundImage})`,
      }}
    >
      {/* 🌑 DARK OVERLAY */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"></div>

      {/* SEARCH */}
      <div className="relative z-10 w-full max-w-xl flex gap-3 mb-6">
        <input
          type="text"
          placeholder="Search city..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && getWeather()}
          className="flex-1 p-4 rounded-full shadow-2xl outline-none bg-white/80 text-black"
        />

        <button
          onClick={() => getWeather()}
          className="bg-white text-blue-600 px-6 rounded-full shadow-xl hover:scale-105 transition font-semibold"
        >
          Search
        </button>
      </div>

      {/* LOADING */}
      {loading && (
        <p className="relative z-10 text-white text-lg">
          Loading...
        </p>
      )}

      {/* WEATHER CARD */}
      {weather && weather.coord && (
        <div
          className={`relative z-10 ${cardStyle} backdrop-blur-2xl p-8 rounded-3xl shadow-2xl w-full max-w-md text-center text-white border border-white/30 transition-all duration-300 hover:scale-105`}
        >
          {/* 🌤 WEATHER ANIMATIONS */}
          {condition.includes("Clear") && (
            <div className="absolute top-4 right-4 text-5xl animate-pulse">
              ☀
            </div>
          )}

          {condition.includes("Cloud") && (
            <div className="absolute top-4 right-4 text-5xl animate-bounce">
              ☁
            </div>
          )}

          {condition.includes("Rain") && (
            <div className="absolute top-4 right-4 text-5xl animate-pulse">
              🌧
            </div>
          )}

          {condition.includes("Snow") && (
            <div className="absolute top-4 right-4 text-5xl animate-bounce">
              ❄
            </div>
          )}

          {/* LOCATION */}
          <h2 className="text-3xl font-bold mb-2 drop-shadow-lg">
            📍 {weather.customName || weather.name}
          </h2>

          {/* COORDINATES */}
          <p className="text-sm opacity-80 mb-2">
            {weather.coord.lat.toFixed(3)},{" "}
            {weather.coord.lon.toFixed(3)}
          </p>

          {/* WEATHER ICON */}
          <img
            src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png`}
            alt=""
            className="mx-auto drop-shadow-2xl"
          />

          {/* TEMPERATURE */}
          <p className="text-7xl font-bold drop-shadow-xl">
            {Math.round(weather.main.temp)}°C
          </p>

          {/* DESCRIPTION */}
          <p className="capitalize text-xl mb-6 tracking-wide">
            {weather.weather[0].description}
          </p>

          {/* HUMIDITY + WIND */}
          <div className="grid grid-cols-2 gap-4 mt-6">

            {/* HUMIDITY */}
            <div className="bg-white/20 p-5 rounded-2xl flex flex-col items-center shadow-xl backdrop-blur-lg">
              <span className="text-5xl mb-2">💧</span>

              <p className="text-2xl font-bold">
                {weather.main.humidity}%
              </p>

              <p className="text-sm opacity-80">
                Humidity
              </p>
            </div>

            {/* WIND */}
            <div className="bg-white/20 p-5 rounded-2xl flex flex-col items-center shadow-xl backdrop-blur-lg">
              <span className="text-5xl mb-2">🌬</span>

              <p className="text-2xl font-bold">
                {weather.wind.speed} m/s
              </p>

              <p className="text-sm opacity-80">
                Wind
              </p>
            </div>

          </div>

          {/* MAP */}
          <div className="mt-6 rounded-2xl overflow-hidden shadow-2xl border border-white/20">
            <MapContainer
              center={[weather.coord.lat, weather.coord.lon]}
              zoom={10}
              scrollWheelZoom={true}
              className="h-64 w-full"
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

              {/* 🗺 Smooth fly animation */}
              <ChangeMapView
                center={[weather.coord.lat, weather.coord.lon]}
              />

              <MapClickHandler
                setWeather={setWeather}
                setLoading={setLoading}
              />

              <Marker position={[weather.coord.lat, weather.coord.lon]}>
                <Popup>{weather.name}</Popup>
              </Marker>
            </MapContainer>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;