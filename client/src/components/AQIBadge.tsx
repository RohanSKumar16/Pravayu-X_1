import { Badge } from "@/components/ui/badge";

export interface AQIBadgeProps {
  aqi: number;
  size?: "sm" | "default" | "lg";
}

export function getAQILevel(aqi: number): {
  label: string;
  color: string;
  bgColor: string;
  textColor: string;
} {
  if (aqi <= 50) {
    return {
      label: "Good",
      color: "aqi-good",
      bgColor: "bg-aqi-good",
      textColor: "text-white",
    };
  } else if (aqi <= 100) {
    return {
      label: "Moderate",
      color: "aqi-moderate",
      bgColor: "bg-aqi-moderate",
      textColor: "text-gray-900",
    };
  } else if (aqi <= 150) {
    return {
      label: "Unhealthy for Sensitive",
      color: "aqi-sensitive",
      bgColor: "bg-aqi-sensitive",
      textColor: "text-white",
    };
  } else if (aqi <= 200) {
    return {
      label: "Unhealthy",
      color: "aqi-unhealthy",
      bgColor: "bg-aqi-unhealthy",
      textColor: "text-white",
    };
  } else if (aqi <= 300) {
    return {
      label: "Very Unhealthy",
      color: "aqi-veryUnhealthy",
      bgColor: "bg-aqi-veryUnhealthy",
      textColor: "text-white",
    };
  } else {
    return {
      label: "Hazardous",
      color: "aqi-hazardous",
      bgColor: "bg-aqi-hazardous",
      textColor: "text-white",
    };
  }
}

export default function AQIBadge({ aqi, size = "default" }: AQIBadgeProps) {
  const level = getAQILevel(aqi);

  return (
    <Badge
      className={`${level.bgColor} ${level.textColor} border-0`}
      data-testid={`badge-aqi-${level.label.toLowerCase().replace(/\s+/g, "-")}`}
    >
      {level.label}
    </Badge>
  );
}
