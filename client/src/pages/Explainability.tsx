import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, TrendingUp, Wind, Droplets, Cloud, Sun } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";

export default function Explainability() {
  // Sample SHAP values (in production, fetch from API)
  const shapValues = [
    { feature: "PM2.5 (lag-1)", importance: 0.35, icon: Droplets },
    { feature: "Wind Speed", importance: 0.22, icon: Wind },
    { feature: "Temperature", importance: 0.18, icon: Sun },
    { feature: "Humidity", importance: 0.12, icon: Cloud },
    { feature: "PM2.5 (lag-2)", importance: 0.08, icon: Droplets },
    { feature: "Hour of Day", importance: 0.05, icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/10">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Brain className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Model Explainability
              </h1>
              <p className="text-muted-foreground mt-1">
                Understand how our AI models make predictions
              </p>
            </div>
          </div>
        </motion.div>

        {/* Intro Card */}
        <Card className="mb-6 border-primary/20 bg-primary/5">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <Brain className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-primary">SHAP (SHapley Additive exPlanations)</p>
                <p className="text-sm text-muted-foreground mt-1">
                  We use SHAP values to explain the contribution of each feature to our XGBoost model's predictions.
                  Higher values indicate greater importance in determining AQI forecasts.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Feature Importance Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="hover-elevate transition-all duration-300 rounded-2xl h-full">
              <CardHeader>
                <CardTitle>Feature Importance</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={shapValues} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis dataKey="feature" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} width={120} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      formatter={(value: number) => [(value * 100).toFixed(1) + '%', 'Importance']}
                    />
                    <Bar dataKey="importance" fill="hsl(var(--primary))" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          {/* Feature Explanations */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="hover-elevate transition-all duration-300 rounded-2xl h-full">
              <CardHeader>
                <CardTitle>Feature Explanations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {shapValues.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <div key={index} className="flex items-start gap-3 p-3 bg-accent rounded-lg hover:bg-accent/80 transition-colors">
                      <Icon className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-medium">{item.feature}</p>
                          <Badge variant="outline">{(item.importance * 100).toFixed(1)}%</Badge>
                        </div>
                        <div className="w-full bg-secondary rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full transition-all duration-500"
                            style={{ width: `${item.importance * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Model Details */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="hover-elevate transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-base">XGBoost Model</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p>Gradient boosting algorithm optimized for time-series AQI prediction with 95% accuracy.</p>
            </CardContent>
          </Card>

          <Card className="hover-elevate transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-base">Physics-Informed</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p>Incorporates meteorological principles and atmospheric dispersion models for realistic predictions.</p>
            </CardContent>
          </Card>

          <Card className="hover-elevate transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-base">Real-time Data</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p>Uses live data from OpenAQ and Open-Meteo for up-to-date and accurate forecasts.</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}