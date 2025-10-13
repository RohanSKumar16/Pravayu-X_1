import { useQuery } from "@tanstack/react-query";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function DemoModeBanner() {
  const { data: healthData } = useQuery<{ demoMode: boolean; features: any }>({
    queryKey: ["/api/health"],
  });

  if (!healthData?.demoMode) {
    return null;
  }

  return (
    <Alert className="mb-6">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>Demo Mode Active</AlertTitle>
      <AlertDescription>
        The application is running in demo mode with simulated data. To enable live features:
        <ul className="mt-2 ml-4 list-disc text-xs space-y-1">
          {!healthData.features.huggingFace && (
            <li>Add HUGGINGFACE_API_KEY for AI chatbot</li>
          )}
          {!healthData.features.supabase && (
            <li>Add SUPABASE_URL and keys for database storage</li>
          )}
          {!healthData.features.mapbox && (
            <li>Add VITE_MAPBOX_TOKEN for interactive maps</li>
          )}
        </ul>
        <p className="text-xs mt-2">Check .env.example for API key setup instructions.</p>
      </AlertDescription>
    </Alert>
  );
}
