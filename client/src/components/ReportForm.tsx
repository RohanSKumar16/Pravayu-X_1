import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { MapPin, Camera, Send } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function ReportForm() {
  const [location, setLocation] = useState("");
  const [issueType, setIssueType] = useState("");
  const [description, setDescription] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const reportMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/report", data);
      return response.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "Report Submitted",
        description: data.message || "Thank you for contributing to cleaner air!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
      setLocation("");
      setIssueType("");
      setDescription("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit report. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!location || !issueType || !description) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    reportMutation.mutate({
      location,
      issueType,
      description,
    });
  };

  return (
    <Card data-testid="card-report-form">
      <CardHeader>
        <CardTitle className="text-xl">Report Pollution Issue</CardTitle>
        <CardDescription>
          Help improve air quality by reporting pollution sources in your area
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="location">Location *</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="location"
                placeholder="Enter location or use current location"
                className="pl-9"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                data-testid="input-location"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="issue-type">Issue Type *</Label>
            <Select value={issueType} onValueChange={setIssueType} required>
              <SelectTrigger id="issue-type" data-testid="select-issue-type">
                <SelectValue placeholder="Select issue type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Vehicle Emission">Vehicle Emission</SelectItem>
                <SelectItem value="Industrial Pollution">Industrial Pollution</SelectItem>
                <SelectItem value="Construction Dust">Construction Dust</SelectItem>
                <SelectItem value="Open Burning">Open Burning</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              placeholder="Describe the pollution issue..."
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              data-testid="textarea-description"
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Photo (Optional)</Label>
            <div className="border-2 border-dashed rounded-md p-8 text-center hover-elevate cursor-pointer">
              <Camera className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Click to upload photo</p>
              <p className="text-xs text-muted-foreground mt-1">Coming soon with Supabase integration</p>
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full" 
            data-testid="button-submit-report"
            disabled={reportMutation.isPending}
          >
            <Send className="h-4 w-4 mr-2" />
            {reportMutation.isPending ? "Submitting..." : "Submit Report"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
