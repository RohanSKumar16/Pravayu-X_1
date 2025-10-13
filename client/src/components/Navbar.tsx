import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import ThemeToggle from "./ThemeToggle";
import { Wind, Menu } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/">
            <a className="flex items-center gap-2 hover-elevate px-2 py-1 rounded-md" data-testid="link-home">
              <Wind className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold">PraVayu-X</span>
            </a>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link href="/dashboard">
              <a className="text-sm font-medium hover:text-primary transition-colors" data-testid="link-dashboard">
                Dashboard
              </a>
            </Link>
            <Link href="/map">
              <a className="text-sm font-medium hover:text-primary transition-colors" data-testid="link-map">
                Map
              </a>
            </Link>
            <Link href="/report">
              <a className="text-sm font-medium hover:text-primary transition-colors" data-testid="link-report">
                Report Issue
              </a>
            </Link>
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
            <Link href="/dashboard">
              <a className="block px-4 py-2 text-sm font-medium hover:bg-muted rounded-md" data-testid="link-mobile-dashboard">
                Dashboard
              </a>
            </Link>
            <Link href="/map">
              <a className="block px-4 py-2 text-sm font-medium hover:bg-muted rounded-md" data-testid="link-mobile-map">
                Map
              </a>
            </Link>
            <Link href="/report">
              <a className="block px-4 py-2 text-sm font-medium hover:bg-muted rounded-md" data-testid="link-mobile-report">
                Report Issue
              </a>
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
