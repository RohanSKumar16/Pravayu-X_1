import AQIMap from "../AQIMap";

export default function AQIMapExample() {
  const mockZones = [
    { id: "1", name: "Connaught Place", aqi: 195, lat: 28.6315, lng: 77.2167 },
    { id: "2", name: "Dwarka", aqi: 178, lat: 28.5921, lng: 77.0460 },
    { id: "3", name: "Rohini", aqi: 165, lat: 28.7495, lng: 77.0736 },
    { id: "4", name: "Nehru Place", aqi: 188, lat: 28.5494, lng: 77.2501 },
    { id: "5", name: "Anand Vihar", aqi: 205, lat: 28.6469, lng: 77.3158 },
  ];

  return <AQIMap zones={mockZones} onZoneClick={(zone) => console.log("Selected zone:", zone)} />;
}
