// src/App.jsx
import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function App() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [coords, setCoords] = useState({ lat: null, lon: null });
  const [placeLabel, setPlaceLabel] = useState("Your Location");
  const [current, setCurrent] = useState(null);
  const [daily, setDaily] = useState(null);

  // 🔹 On first load: get browser location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setCoords({ lat, lon });

        // Current weather
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=auto`
        );
        const data = await res.json();
        setCurrent(data.current_weather);

        // Last 5 days history
        const today = new Date();
        const endDate = today.toISOString().split("T")[0];
        const startDate = new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0];

        const histRes = await fetch(
          `https://archive.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${startDate}&end_date=${endDate}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`
        );
        const hist = await histRes.json();
        setDaily(hist.daily);
      });
    }
  }, []);

  // 🔹 Fetch suggestions as user types
  const handleChange = async (e) => {
    const value = e.target.value;
    setQuery(value);

    if (value.length < 2) {
      setSuggestions([]);
      return;
    }

    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(value)}&count=5&language=en&format=json`
    );
    const data = await res.json();
    setSuggestions(data.results || []);
  };

  // 🔹 When user clicks a suggestion
  const handleSelect = async (place) => {
    setQuery(place.name);
    setSuggestions([]);

    setCoords({ lat: place.latitude, lon: place.longitude });
    setPlaceLabel(`${place.name}${place.admin1 ? ", " + place.admin1 : ""}${place.country ? ", " + place.country : ""}`);

    // Current weather
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current_weather=true&timezone=auto`
    );
    const data = await res.json();
    setCurrent(data.current_weather);

    // Last 5 days history
    const today = new Date();
    const endDate = today.toISOString().split("T")[0];
    const startDate = new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0];

    const histRes = await fetch(
      `https://archive.open-meteo.com/v1/archive?latitude=${place.latitude}&longitude=${place.longitude}&start_date=${startDate}&end_date=${endDate}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`
    );
    const hist = await histRes.json();
    setDaily(hist.daily);
  };

  // 🔹 Helper: decide background + icon
  const getWeatherStyle = (temp, rain) => {
    if (rain > 0) {
      return { bg: "bg-blue-100", icon: "🌧️" };
    } else if (temp <= 15) {
      return { bg: "bg-green-100", icon: "🥶" };
    } else if (temp >= 30) {
      return { bg: "bg-yellow-100", icon: "☀️" };
    } else {
      return { bg: "bg-white", icon: "🌤️" };
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-500 via-indigo-600 to-purple-600 text-white p-6">
      <h1 className="text-3xl font-bold mb-4 text-center">🌤 Weather App</h1>

      {/* Search bar */}
      <div className="relative w-full max-w-xl mx-auto mb-6 z-10">
        <input
          type="text"
          placeholder="Enter city or country"
          value={query}
          onChange={handleChange}
          className="w-full px-4 py-2 rounded-lg text-black bg-white z-10"
        />

        {suggestions.length > 0 && (
          <ul className="absolute bg-white text-black w-full rounded-lg shadow-lg mt-1 max-h-60 overflow-y-auto z-10 ">
            {suggestions.map((place) => (
              <li
                key={place.id}
                onClick={() => handleSelect(place)}
                className="px-4 py-2 hover:bg-gray-200 cursor-pointer"
              >
                {place.name}{place.admin1 ? `, ${place.admin1}` : ""}{place.country ? `, ${place.country}` : ""}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Side-by-side layout: Map 3/4, Report 1/4 */}
      <div className="flex gap-6">
        {/* Map view (3/4 width) */}
        {coords.lat && coords.lon && (
          <div className="w-3/4 rounded-lg z-0 shadow-lg">
            <MapContainer center={[coords.lat, coords.lon]} zoom={8} className="h-[500px] w-full">
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker position={[coords.lat, coords.lon]}>
                <Popup>{placeLabel}</Popup>
              </Marker>
            </MapContainer>
          </div>
        )}

        {/* Weather report (1/4 width) */}
        <div className="w-1/4 bg-white text-black rounded-lg p-6 shadow-lg flex flex-col">
          {current && (
            <>
              <h2 className="text-xl font-semibold mb-2">Current Weather</h2>
              <p className="font-semibold">{placeLabel}</p>
              <p>Temperature: {current.temperature}°C</p>
              <p>Wind Speed: {current.windspeed} km/h</p>
            </>
          )}

          {/* 5-day report scroll cards */}
          {daily?.time && (
            <div className="mt-4">
              <h3 className="text-lg font-semibold mb-2">Last 5 Days</h3>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {daily.time.map((date, i) => {
                  const style = getWeatherStyle(daily.temperature_2m_max[i], daily.precipitation_sum[i]);
                  return (
                    <div
                      key={date}
                      className={`min-w-[120px] ${style.bg} text-black rounded-lg p-3 shadow flex flex-col items-center`}
                    >
                      <span className="text-2xl">{style.icon}</span>
                      <p className="font-semibold text-sm mt-1">{date}</p>
                      <p className="text-sm">Max: {daily.temperature_2m_max[i]}°C</p>
                      <p className="text-sm">Min: {daily.temperature_2m_min[i]}°C</p>
                      <p className="text-sm">Rain: {daily.precipitation_sum[i]}mm</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
