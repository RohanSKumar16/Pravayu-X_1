import AQICard from "../AQICard";

export default function AQICardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <AQICard location="Delhi" aqi={185} timestamp="5 mins ago" onClick={() => console.log("Delhi clicked")} />
      <AQICard location="Mumbai" aqi={95} timestamp="10 mins ago" onClick={() => console.log("Mumbai clicked")} />
      <AQICard location="Bangalore" aqi={45} timestamp="2 mins ago" onClick={() => console.log("Bangalore clicked")} />
    </div>
  );
}
