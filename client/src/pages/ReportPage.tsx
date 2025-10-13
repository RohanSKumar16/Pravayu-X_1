import ReportForm from "@/components/ReportForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AQIBadge from "@/components/AQIBadge";
import { Clock, MapPin } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";

interface Report {
  id: string;
  location: string;
  issueType: string;
  createdAt: string;
}

interface Zone {
  id: string;
  name: string;
  aqi: number;
}

export default function ReportPage() {
  const { data: reports, isLoading: reportsLoading } = useQuery<Report[]>({
    queryKey: ["/api/reports"],
    queryFn: async () => {
      const response = await fetch("/api/reports?limit=5");
      if (!response.ok) throw new Error("Failed to fetch reports");
      return response.json();
    },
  });

  const { data: zones } = useQuery<Zone[]>({
    queryKey: ["/api/zones"],
  });

  const formatTimestamp = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - date.getTime()) / 60000);
    
    if (diffMinutes < 1) return "Just now";
    if (diffMinutes < 60) return `${diffMinutes} mins ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours} hours ago`;
    return date.toLocaleDateString();
  };

  const getZoneAQI = (location: string): number => {
    const zone = zones?.find(z => location.toLowerCase().includes(z.name.toLowerCase()));
    return zone?.aqi || 150;
  };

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
                {reportsLoading ? (
                  <>
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-24" />
                    ))}
                  </>
                ) : reports && reports.length > 0 ? (
                  reports.map((report) => (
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
                        <AQIBadge aqi={getZoneAQI(report.location)} />
                      </div>
                      <p className="text-xs text-muted-foreground">{report.issueType}</p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>{formatTimestamp(report.createdAt)}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No reports yet. Be the first to contribute!
                  </p>
                )}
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
