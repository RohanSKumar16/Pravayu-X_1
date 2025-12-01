import { AlertCircle, RefreshCw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

interface ForecastErrorBannerProps {
    message: string;
    onRetry?: () => void;
}

export function ForecastErrorBanner({ message, onRetry }: ForecastErrorBannerProps) {
    return (
        <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Forecast Generation Failed</AlertTitle>
            <AlertDescription className="flex items-center justify-between mt-2">
                <span>{message}</span>
                {onRetry && (
                    <Button variant="outline" size="sm" onClick={onRetry} className="bg-background text-foreground hover:bg-accent">
                        <RefreshCw className="mr-2 h-3 w-3" />
                        Retry
                    </Button>
                )}
            </AlertDescription>
        </Alert>
    );
}
