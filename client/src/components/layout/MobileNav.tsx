import { Link, useLocation } from "wouter";
import { Calendar, Home, Dumbbell, BarChart2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function MobileNav() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: Home, label: "Today", match: (path: string) => path === "/" || path.startsWith("/workout") },
    { href: "/calendar", icon: Calendar, label: "History", match: (path: string) => path.startsWith("/calendar") },
    { href: "/exercises", icon: Dumbbell, label: "Exercises", match: (path: string) => path.startsWith("/exercises") },
    { href: "/stats", icon: BarChart2, label: "Stats", match: (path: string) => path.startsWith("/stats") },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 border-t bg-background/95 backdrop-blur-xl z-50">
      {/* Fallback for safe-area if CSS env() doesn't work */}
      <div className="flex justify-around items-center h-16 pb-[env(safe-area-inset-bottom)]">
        {navItems.map((item) => {
          const isActive = item.match(location);
          return (
            <Link key={item.href} href={item.href}>
              <a className={cn(
                "flex flex-col items-center justify-center w-full h-full space-y-1 text-xs font-medium transition-colors cursor-pointer",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
              data-testid={`nav-${item.label.toLowerCase()}`}>
                <item.icon className="h-5 w-5" />
                <span>{item.label}</span>
              </a>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}