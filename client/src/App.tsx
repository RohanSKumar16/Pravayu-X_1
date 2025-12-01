import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Dashboard from "@/pages/Dashboard";
import MapPage from "@/pages/MapPage";
import ReportPage from "@/pages/ReportPage";
import DownscalingPage from "@/pages/Downscaling";
import ForecastingPage from "@/pages/Forecasting";
import RealtimePage from "@/pages/Realtime";
import HotspotsPage from "@/pages/Hotspots";
import SourceInfluencePage from "@/pages/SourceInfluence";
import ExplainabilityPage from "@/pages/Explainability";
import ChatbotPage from "@/pages/Chatbot";
import AboutPage from "@/pages/About";
import Navbar from "@/components/Navbar";
import ChatWidget from "@/components/ChatWidget";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/map" component={MapPage} />
      <Route path="/report" component={ReportPage} />
      <Route path="/downscaling" component={DownscalingPage} />
      <Route path="/forecasting" component={ForecastingPage} />
      <Route path="/realtime" component={RealtimePage} />
      <Route path="/hotspots" component={HotspotsPage} />
      <Route path="/source-influence" component={SourceInfluencePage} />
      <Route path="/explainability" component={ExplainabilityPage} />
      <Route path="/chatbot" component={ChatbotPage} />
      <Route path="/about" component={AboutPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen">
          <Navbar />
          <Router />
          <ChatWidget />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
