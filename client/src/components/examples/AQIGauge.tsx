import AQIGauge from "../AQIGauge";

export default function AQIGaugeExample() {
  return (
    <div className="flex flex-col items-center gap-8">
      <AQIGauge aqi={185} size={200} />
      <div className="grid grid-cols-3 gap-4">
        <AQIGauge aqi={45} size={120} />
        <AQIGauge aqi={125} size={120} />
        <AQIGauge aqi={250} size={120} />
      </div>
    </div>
  );
}
