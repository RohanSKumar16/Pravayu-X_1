import { Loader2 } from "lucide-react";

interface LoadingOverlayProps {
    visible: boolean;
    message?: string;
}

export default function LoadingOverlay({ visible, message = "Running Downscaling..." }: LoadingOverlayProps) {
    if (!visible) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-4 p-8 rounded-lg bg-card border shadow-lg">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <div className="text-center space-y-2">
                    <p className="text-lg font-semibold">{message}</p>
                    <p className="text-sm text-muted-foreground">
                        This may take a few moments...
                    </p>
                </div>
            </div>
        </div>
    );
}
