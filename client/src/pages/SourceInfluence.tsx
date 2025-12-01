import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Droplets, Factory, Car, Flame, Wind, TrendingUp } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { motion } from "framer-motion";

export default function SourceInfluence() {
  // Sample data (in production, fetch from API)
  const sourceData = [
    { name: "Vehicles", value: 35, color: "#E74C3C", icon: Car },
    { name: "Industry", value: 28, color: "#3498DB", icon: Factory },
    { name: "Biomass Burning", value: 20, color: "#E67E22", icon: Flame },
    { name: "Dust", value: 12, color: "#95A5A6", icon: Wind },
    { name: "Other", value: 5, color: "#9B59B6", icon: Droplets },
  ];

  const pollutantContribution = [
    { pollutant: "PM2.5", vehicles: 40, industry: 30, biomass: 20, dust: 10 },
    { pollutant: "PM10", vehicles: 25, industry: 20, biomass: 15, dust: 40 },
    { pollutant: "NO₂", vehicles: 60, industry: 30, biomass: 5, dust: 5 },
    { pollutant: "SO₂", vehicles: 10, industry: 70, biomass: 15, dust: 5 },
    { pollutant: "CO", vehicles: 50, industry: 20, biomass: 25, dust: 5 },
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
              <TrendingUp className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Pollution Source Analysis
              </h1>
              <p className="text-muted-foreground mt-1">
                Understand pollution source composition and health impacts
              </p>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Source Composition Pie Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="hover-elevate transition-all duration-300 rounded-2xl h-full">
              <CardHeader>
                <CardTitle>Source Composition</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={sourceData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {sourceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>

                <div className="grid grid-cols-2 gap-3 mt-6">
                  {sourceData.map((source) => {
                    const Icon = source.icon;
                    return (
                      <div key={source.name} className="flex items-center gap-2 p-3 bg-accent rounded-lg">
                        <Icon className="h-5 w-5" style={{ color: source.color }} />
                        <div className="flex-1">
                          <p className="text-sm font-medium">{source.name}</p>
                          <p className="text-xs text-muted-foreground">{source.value}%</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Pollutant Contribution Bar Chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="hover-elevate transition-all duration-300 rounded-2xl h-full">
              <CardHeader>
                <CardTitle>Pollutant Contribution by Source</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={pollutantContribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="pollutant" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} label={{ value: '%', angle: -90, position: 'insideLeft' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Bar dataKey="vehicles" stackId="a" fill="#E74C3C" />
                    <Bar dataKey="industry" stackId="a" fill="#3498DB" />
                    <Bar dataKey="biomass" stackId="a" fill="#E67E22" />
                    <Bar dataKey="dust" stackId="a" fill="#95A5A6" />
                  </BarChart>
                </ResponsiveContainer>

                <div className="flex flex-wrap gap-2 mt-6">
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: "#E74C3C" }} />
                    <span>Vehicles</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: "#3498DB" }} />
                    <span>Industry</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: "#E67E22" }} />
                    <span>Biomass</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: "#95A5A6" }} />
                    <span>Dust</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Health Impact Cards */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="hover-elevate transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Car className="h-5 w-5 text-red-500" />
                Vehicular Emissions
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p>Primary contributor to NO₂ and PM2.5. Causes respiratory issues and cardiovascular diseases.</p>
            </CardContent>
          </Card>

          <Card className="hover-elevate transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Factory className="h-5 w-5 text-blue-500" />
                Industrial Emissions
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p>Major source of SO₂ and heavy metals. Long-term exposure linked to chronic lung diseases.</p>
            </CardContent>
          </Card>

          <Card className="hover-elevate transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Flame className="h-5 w-5 text-orange-500" />
                Biomass Burning
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p>Seasonal contributor to PM2.5 and CO. Increases risk of asthma and eye irritation.</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}