import ReportForm from "@/components/ReportForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AQIBadge from "@/components/AQIBadge";
import { Clock, MapPin } from "lucide-react";

export default function ReportPage() {
  const recentReports = [
    {
      id: "1",
      location: "Connaught Place",
      type: "Vehicle Emission",
      aqi: 195,
      time: "10 mins ago",
    },
    {
      id: "2",
      location: "Dwarka Sector 21",
      type: "Construction Dust",
      aqi: 178,
      time: "25 mins ago",
    },
    {
      id: "3",
      location: "Rohini Sector 15",
      type: "Open Burning",
      aqi: 165,
      time: "1 hour ago",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2" data-testid="text-page-title">
            Report Pollution Issue
          </h1>
          <p className="text-muted-foreground">
            Help improve air quality by reporting pollution sources in your area
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ReportForm />
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recent Community Reports</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentReports.map((report) => (
                  <div
                    key={report.id}
                    className="p-4 border rounded-md space-y-2 hover-elevate"
                    data-testid={`report-${report.id}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <span className="text-sm font-medium truncate">{report.location}</span>
                      </div>
                      <AQIBadge aqi={report.aqi} />
                    </div>
                    <p className="text-xs text-muted-foreground">{report.type}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>{report.time}</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Reporting Guidelines</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>• Be specific about the location</p>
                <p>• Include photos if possible</p>
                <p>• Describe the pollution source clearly</p>
                <p>• Reports are reviewed within 24 hours</p>
                <p>• Your contribution helps the community</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
