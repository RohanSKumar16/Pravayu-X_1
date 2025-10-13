import PolicySimulator from "../PolicySimulator";

export default function PolicySimulatorExample() {
  const mockPolicies = [
    {
      id: "odd-even",
      label: "Odd-Even Vehicle Rule",
      description: "Restrict vehicles based on registration number",
      impact: -25,
    },
    {
      id: "construction-ban",
      label: "Construction Activity Ban",
      description: "Temporary halt on construction during high pollution",
      impact: -18,
    },
    {
      id: "public-transport",
      label: "Free Public Transport",
      description: "Encourage public transport usage",
      impact: -12,
    },
    {
      id: "industrial-limit",
      label: "Industrial Emission Limits",
      description: "Stricter emission controls for industries",
      impact: -20,
    },
  ];

  return <PolicySimulator policies={mockPolicies} baseAQI={185} />;
}
