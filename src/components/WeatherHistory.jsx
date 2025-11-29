export default function WeatherHistory({ history }) {
  if (!history?.time) return null;

  return (
    <div className="bg-white text-black rounded-lg p-6 shadow-lg mb-6">
      <h2 className="text-xl font-semibold mb-2">Last 5 Days</h2>
      <ul>
        {history.time.map((date, i) => (
          <li key={date} className="mb-2">
            <span className="font-semibold">{date}:</span> 
            Max {history.temperature_2m_max[i]}°C, Min {history.temperature_2m_min[i]}°C
          </li>
        ))}
      </ul>
    </div>
  );
}
