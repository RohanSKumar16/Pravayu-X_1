import PollutionSourcesChart from "../PollutionSourcesChart";

export default function PollutionSourcesChartExample() {
  const mockData = [
    { source: "Vehicles", percentage: 35, color: "hsl(0 84% 60%)" },
    { source: "Industry", percentage: 28, color: "hsl(27 96% 61%)" },
    { source: "Construction", percentage: 18, color: "hsl(48 89% 60%)" },
    { source: "Biomass Burning", percentage: 12, color: "hsl(291 64% 42%)" },
    { source: "Other", percentage: 7, color: "hsl(215 16% 47%)" },
  ];

  return <PollutionSourcesChart data={mockData} />;
}
