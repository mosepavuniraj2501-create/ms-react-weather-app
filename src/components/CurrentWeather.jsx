export default function CurrentWeather({ data }) {
  if (!data) return null;

  return (
    <div className="bg-white text-black rounded-lg p-6 shadow-lg mb-6">
      <h2 className="text-xl font-semibold mb-2">Current Weather</h2>
      <p>Temperature: {data.temperature}°C</p>
      <p>Wind Speed: {data.windspeed} km/h</p>
    </div>
  );
}
