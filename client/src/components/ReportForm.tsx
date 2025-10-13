import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { MapPin, Camera, Send } from "lucide-react";

export default function ReportForm() {
  const [location, setLocation] = useState("");
  const [issueType, setIssueType] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Report submitted:", { location, issueType, description });
    setLocation("");
    setIssueType("");
    setDescription("");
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
            <Label htmlFor="location">Location</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="location"
                placeholder="Enter location or use current location"
                className="pl-9"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                data-testid="input-location"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="issue-type">Issue Type</Label>
            <Select value={issueType} onValueChange={setIssueType}>
              <SelectTrigger id="issue-type" data-testid="select-issue-type">
                <SelectValue placeholder="Select issue type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="vehicle-emission">Vehicle Emission</SelectItem>
                <SelectItem value="industrial">Industrial Pollution</SelectItem>
                <SelectItem value="construction">Construction Dust</SelectItem>
                <SelectItem value="burning">Open Burning</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe the pollution issue..."
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              data-testid="textarea-description"
            />
          </div>

          <div className="space-y-2">
            <Label>Photo (Optional)</Label>
            <div className="border-2 border-dashed rounded-md p-8 text-center hover-elevate cursor-pointer">
              <Camera className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Click to upload photo</p>
            </div>
          </div>

          <Button type="submit" className="w-full" data-testid="button-submit-report">
            <Send className="h-4 w-4 mr-2" />
            Submit Report
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
