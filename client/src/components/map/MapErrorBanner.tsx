/**
 * Map Error Banner Component
 * Displays user-friendly error messages
 */

import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MapErrorBannerProps {
    error: string | null;
    onDismiss: () => void;
}

export default function MapErrorBanner({ error, onDismiss }: MapErrorBannerProps) {
    if (!error) return null;

    return (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-md px-4">
            <Alert variant="destructive" className="shadow-lg">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="flex items-center justify-between">
                    <span>{error}</span>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onDismiss}
                        className="h-6 w-6 p-0 ml-2"
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </AlertDescription>
            </Alert>
        </div>
    );
}
