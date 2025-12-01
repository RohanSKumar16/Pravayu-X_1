import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Wind, Map, TrendingDown, MessageCircle, FileText, BarChart3 } from "lucide-react";
import AQIGauge from "@/components/AQIGauge";
import { useQuery } from "@tanstack/react-query";
import Chatbot from "@/components/Chatbot";

export default function Home() {
  const { data: zones } = useQuery<any[]>({
    queryKey: ["/api/zones"],
  });

  const mainZone = zones?.[0];

  return (
    <div className="min-h-screen">
      <section className="relative h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 to-teal-500 text-white">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-6xl mx-auto px-4 text-center space-y-8">
          <div className="flex flex-col md:flex-row items-center justify-center gap-12">
            <div className="flex-1 space-y-6">
              <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
                <Wind className="h-16 w-16" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold leading-tight text-left" data-testid="text-hero-title">
                Real-Time Air Quality Intelligence for India
              </h1>
              <p className="text-lg md:text-xl text-white/90 text-left">
                Monitor AQI levels, view pollution forecasts, and contribute to cleaner air through data-driven insights
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-start gap-4 pt-4">
                <Link href="/dashboard">
                  <Button size="lg" variant="default" className="bg-white text-blue-600 hover:bg-white/90 border-2 border-white" data-testid="button-view-dashboard">
                    View Dashboard
                  </Button>
                </Link>
                <Link href="/report">
                  <Button size="lg" variant="outline" className="backdrop-blur-md bg-white/10 border-2 border-white text-white hover:bg-white/20" data-testid="button-report-pollution">
                    Report Pollution
                  </Button>
                </Link>
              </div>
            </div>
            <div className="flex-shrink-0">
              {mainZone && <AQIGauge aqi={mainZone.aqi} size={240} />}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">Key Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="hover-elevate">
              <CardContent className="p-6 space-y-4">
                <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
                  <Map className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Interactive AQI Map</h3>
                <p className="text-muted-foreground">
                  Real-time air quality visualization across multiple zones with color-coded pollution levels
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate">
              <CardContent className="p-6 space-y-4">
                <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
                  <TrendingDown className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">24-72 Hour Forecasts</h3>
                <p className="text-muted-foreground">
                  Advanced prediction models to forecast air quality trends and help you plan ahead
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate">
              <CardContent className="p-6 space-y-4">
                <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
                  <BarChart3 className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Pollution Analytics</h3>
                <p className="text-muted-foreground">
                  Detailed breakdown of pollution sources including vehicles, industry, and construction
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate">
              <CardContent className="p-6 space-y-4">
                <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
                  <MessageCircle className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">AI-Powered Chatbot</h3>
                <p className="text-muted-foreground">
                  Get instant answers about air quality, health recommendations, and pollution data
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate">
              <CardContent className="p-6 space-y-4">
                <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Citizen Reports</h3>
                <p className="text-muted-foreground">
                  Report pollution issues in your area and contribute to community air quality awareness
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate">
              <CardContent className="p-6 space-y-4">
                <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
                  <Wind className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Policy Simulation</h3>
                <p className="text-muted-foreground">
                  Visualize the impact of environmental policies on air quality improvement
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-20 bg-muted/50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">Impact Statistics</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center space-y-2">
              <div className="text-4xl md:text-5xl font-bold font-mono text-primary">500+</div>
              <div className="text-sm text-muted-foreground">Cities Covered</div>
            </div>
            <div className="text-center space-y-2">
              <div className="text-4xl md:text-5xl font-bold font-mono text-primary">10K+</div>
              <div className="text-sm text-muted-foreground">Reports Submitted</div>
            </div>
            <div className="text-center space-y-2">
              <div className="text-4xl md:text-5xl font-bold font-mono text-primary">1M+</div>
              <div className="text-sm text-muted-foreground">Forecasts Generated</div>
            </div>
            <div className="text-center space-y-2">
              <div className="text-4xl md:text-5xl font-bold font-mono text-primary">24/7</div>
              <div className="text-sm text-muted-foreground">Real-Time Monitoring</div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-6">
          <h2 className="text-3xl md:text-4xl font-bold">Ready to Breathe Easier?</h2>
          <p className="text-lg">
            Join thousands of citizens monitoring and improving air quality across India
          </p>
          <Link href="/dashboard">
            <Button size="lg" variant="outline" className="border-2 border-white text-white bg-transparent hover:bg-white/10" data-testid="button-get-started">
              Get Started
            </Button>
          </Link>
        </div>
      </section>
      <Chatbot />
    </div >
  );
}
