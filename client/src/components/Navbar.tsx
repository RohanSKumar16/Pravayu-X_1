import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import ThemeToggle from "./ThemeToggle";
import { Wind, Menu } from "lucide-react";
import { useState } from "react";

const LINKS = [
  { href: "/dashboard", label: "Dashboard", testId: "link-dashboard" },
  { href: "/map", label: "Map", testId: "link-map" },
  { href: "/downscaling", label: "Downscaling", testId: "link-downscaling" },
  { href: "/forecasting", label: "Forecasting", testId: "link-forecasting" },
  { href: "/realtime", label: "Real-Time AQI", testId: "link-realtime" },
  { href: "/hotspots", label: "Hotspots", testId: "link-hotspots" },
  { href: "/source-influence", label: "Sources", testId: "link-source-influence" },
  { href: "/explainability", label: "Explainability", testId: "link-explainability" },
  { href: "/chatbot", label: "Chatbot", testId: "link-chatbot" },
  { href: "/report", label: "Report Issue", testId: "link-report" },
  { href: "/about", label: "About", testId: "link-about" },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 hover-elevate px-2 py-1 rounded-md" data-testid="link-home">
            <Wind className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">PraVayu-X</span>
          </Link>

          <div className="hidden md:flex items-center gap-4">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium hover:text-primary transition-colors"
                data-testid={link.testId}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 space-y-2 border-t">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block px-4 py-2 text-sm font-medium hover:bg-muted rounded-md"
                data-testid={`mobile-${link.testId}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
