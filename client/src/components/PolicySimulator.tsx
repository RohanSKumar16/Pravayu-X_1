import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";

export interface PolicyOption {
  id: string;
  label: string;
  description: string;
  impact: number;
}

export interface PolicySimulatorProps {
  policies: PolicyOption[];
  baseAQI: number;
}

export default function PolicySimulator({ policies, baseAQI }: PolicySimulatorProps) {
  const [enabledPolicies, setEnabledPolicies] = useState<Set<string>>(new Set());

  const togglePolicy = (policyId: string) => {
    const newSet = new Set(enabledPolicies);
    if (newSet.has(policyId)) {
      newSet.delete(policyId);
    } else {
      newSet.add(policyId);
    }
    setEnabledPolicies(newSet);
    console.log(`Policy ${policyId} toggled`);
  };

  const totalImpact = policies
    .filter(p => enabledPolicies.has(p.id))
    .reduce((sum, p) => sum + p.impact, 0);

  const projectedAQI = Math.max(0, baseAQI + totalImpact);

  return (
    <Card data-testid="card-policy-simulator">
      <CardHeader>
        <CardTitle className="text-xl">Policy Impact Simulator</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between p-4 bg-muted rounded-md">
          <div>
            <p className="text-sm text-muted-foreground">Current AQI</p>
            <p className="text-3xl font-mono font-bold" data-testid="text-current-aqi">{baseAQI}</p>
          </div>
          {totalImpact !== 0 && (
            <>
              <div className="flex items-center gap-2">
                {totalImpact < 0 ? (
                  <ArrowDown className="h-6 w-6 text-aqi-good" />
                ) : (
                  <ArrowUp className="h-6 w-6 text-aqi-unhealthy" />
                )}
                <span className={`text-2xl font-mono font-bold ${totalImpact < 0 ? 'text-aqi-good' : 'text-aqi-unhealthy'}`}>
                  {totalImpact > 0 ? '+' : ''}{totalImpact}
                </span>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Projected AQI</p>
                <p className="text-3xl font-mono font-bold" data-testid="text-projected-aqi">{projectedAQI}</p>
              </div>
            </>
          )}
        </div>

        <div className="space-y-4">
          {policies.map((policy) => (
            <div
              key={policy.id}
              className="flex items-start justify-between gap-4 p-4 rounded-md border hover-elevate"
              data-testid={`policy-${policy.id}`}
            >
              <div className="flex-1">
                <Label htmlFor={policy.id} className="text-sm font-medium cursor-pointer">
                  {policy.label}
                </Label>
                <p className="text-xs text-muted-foreground mt-1">{policy.description}</p>
                <p className={`text-xs font-medium mt-1 ${policy.impact < 0 ? 'text-aqi-good' : 'text-aqi-unhealthy'}`}>
                  Impact: {policy.impact > 0 ? '+' : ''}{policy.impact} AQI
                </p>
              </div>
              <Switch
                id={policy.id}
                checked={enabledPolicies.has(policy.id)}
                onCheckedChange={() => togglePolicy(policy.id)}
                data-testid={`switch-${policy.id}`}
              />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
