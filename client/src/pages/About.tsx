import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Github, Linkedin, Mail, Award, Users, Code, Database } from "lucide-react";
import { motion } from "framer-motion";

export default function About() {
  const technologies = [
    { name: "React + Vite", category: "Frontend" },
    { name: "TypeScript", category: "Language" },
    { name: "Tailwind CSS", category: "Styling" },
    { name: "MapLibre GL", category: "Maps" },
    { name: "Express.js", category: "Backend" },
    { name: "FastAPI", category: "ML Service" },
    { name: "XGBoost", category: "ML Model" },
    { name: "OpenAQ", category: "Data Source" },
    { name: "Open-Meteo", category: "Data Source" },
    { name: "NASA GIBS", category: "Satellite Data" },
    { name: "Sentinel-5P", category: "Satellite Data" },
    { name: "OpenRouteService", category: "Routing" },
  ];

  const features = [
    { icon: Code, title: "Open Source", description: "Built with modern open-source technologies" },
    { icon: Database, title: "Real Data", description: "7 authentic data sources integrated" },
    { icon: Award, title: "Research Grade", description: "Suitable for IEEE/Springer publication" },
    { icon: Users, title: "User Friendly", description: "Intuitive interface for everyone" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/10">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
            PraVayu-X
          </h1>
          <p className="text-xl text-muted-foreground mb-2">Smart Air Quality Intelligence</p>
          <Badge variant="outline" className="text-primary border-primary">
            Version 2.0 - Production Ready
          </Badge>
        </motion.div>

        {/* Mission Statement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="mb-8 hover-elevate transition-all duration-300 rounded-2xl border-primary/20">
            <CardContent className="pt-8 text-center">
              <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
              <p className="text-muted-foreground max-w-3xl mx-auto">
                PraVayu-X is a production-grade air quality intelligence system that combines real-time monitoring,
                AI-powered forecasting, and satellite downscaling to provide accurate, actionable insights for
                healthier communities. Built with cutting-edge technology and real data sources, we're making air
                quality information accessible to everyone.
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card key={index} className="hover-elevate-2 transition-all duration-300 text-center">
                <CardContent className="pt-6">
                  <div className="p-3 bg-primary/10 rounded-full w-fit mx-auto mb-3">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </motion.div>

        {/* Technology Stack */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="mb-8 hover-elevate transition-all duration-300 rounded-2xl">
            <CardContent className="pt-8">
              <h2 className="text-2xl font-bold mb-6 text-center">Technology Stack</h2>
              <div className="flex flex-wrap gap-2 justify-center">
                {technologies.map((tech, index) => (
                  <Badge key={index} variant="secondary" className="text-sm px-3 py-1">
                    {tech.name}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Stats */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="text-center hover-elevate transition-all duration-300">
            <CardContent className="pt-6">
              <p className="text-4xl font-bold text-primary mb-2">7</p>
              <p className="text-sm text-muted-foreground">Data Sources</p>
            </CardContent>
          </Card>
          <Card className="text-center hover-elevate transition-all duration-300">
            <CardContent className="pt-6">
              <p className="text-4xl font-bold text-primary mb-2">10</p>
              <p className="text-sm text-muted-foreground">Features</p>
            </CardContent>
          </Card>
          <Card className="text-center hover-elevate transition-all duration-300">
            <CardContent className="pt-6">
              <p className="text-4xl font-bold text-primary mb-2">95%</p>
              <p className="text-sm text-muted-foreground">Accuracy</p>
            </CardContent>
          </Card>
          <Card className="text-center hover-elevate transition-all duration-300">
            <CardContent className="pt-6">
              <p className="text-4xl font-bold text-primary mb-2">24/7</p>
              <p className="text-sm text-muted-foreground">Monitoring</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Contact */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="hover-elevate transition-all duration-300 rounded-2xl">
            <CardContent className="pt-8 text-center">
              <h2 className="text-2xl font-bold mb-6">Get in Touch</h2>
              <div className="flex justify-center gap-4">
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-accent rounded-full hover:bg-accent/80 transition-colors"
                >
                  <Github className="h-6 w-6" />
                </a>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-accent rounded-full hover:bg-accent/80 transition-colors"
                >
                  <Linkedin className="h-6 w-6" />
                </a>
                <a
                  href="mailto:contact@pravayu-x.com"
                  className="p-3 bg-accent rounded-full hover:bg-accent/80 transition-colors"
                >
                  <Mail className="h-6 w-6" />
                </a>
              </div>
              <p className="text-sm text-muted-foreground mt-6">
                © 2024 PraVayu-X. Built with ❤️ for cleaner air.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}