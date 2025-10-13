import ForecastChart from "../ForecastChart";

export default function ForecastChartExample() {
  const mockData = [
    { time: "00:00", aqi: 145 },
    { time: "03:00", aqi: 132 },
    { time: "06:00", aqi: 118 },
    { time: "09:00", aqi: 165 },
    { time: "12:00", aqi: 178 },
    { time: "15:00", aqi: 192 },
    { time: "18:00", aqi: 185 },
    { time: "21:00", aqi: 158 },
    { time: "24:00", aqi: 142 },
  ];

  return <ForecastChart data={mockData} />;
}
