import AQIBadge from "../AQIBadge";

export default function AQIBadgeExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <AQIBadge aqi={25} />
      <AQIBadge aqi={75} />
      <AQIBadge aqi={125} />
      <AQIBadge aqi={175} />
      <AQIBadge aqi={250} />
      <AQIBadge aqi={350} />
    </div>
  );
}
