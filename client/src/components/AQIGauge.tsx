import { useEffect, useState } from "react";
import { getAQILevel } from "./AQIBadge";

interface AQIGaugeProps {
  aqi: number;
  size?: number;
}

export default function AQIGauge({ aqi, size = 200 }: AQIGaugeProps) {
  const [animatedAQI, setAnimatedAQI] = useState(0);
  const level = getAQILevel(aqi);
  
  useEffect(() => {
    const duration = 1500;
    const steps = 60;
    const increment = aqi / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= aqi) {
        setAnimatedAQI(aqi);
        clearInterval(timer);
      } else {
        setAnimatedAQI(Math.floor(current));
      }
    }, duration / steps);
    
    return () => clearInterval(timer);
  }, [aqi]);

  const radius = size / 2 - 10;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(aqi / 500, 1);
  const strokeDashoffset = circumference - (percentage * circumference);

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(var(--muted))"
          strokeWidth="12"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`hsl(${level.color})`}
          strokeWidth="12"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-5xl font-mono font-bold" data-testid="text-gauge-aqi">
          {animatedAQI}
        </div>
        <div className="text-sm text-muted-foreground mt-1">AQI</div>
        <div className={`text-xs font-medium mt-1 ${level.textColor.replace('text-white', 'text-foreground')}`}>
          {level.label}
        </div>
      </div>
    </div>
  );
}
