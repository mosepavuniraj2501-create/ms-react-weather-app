import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
} from "chart.js";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement);

export default function ForecastChart({ forecast }) {
  if (!forecast?.time) return null;

  const data = {
    labels: forecast.time,
    datasets: [
      {
        label: "Temperature (°C)",
        data: forecast.temperature_2m,
        borderColor: "rgb(75, 192, 192)",
        fill: false,
      },
    ],
  };

  return (
    <div className="bg-white text-black rounded-lg p-6 shadow-lg mb-6">
      <h2 className="text-xl font-semibold mb-2">Forecast</h2>
      <Line data={data} />
    </div>
  );
}
