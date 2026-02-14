"use client";

import { BarChart3, MapPin, TrendingUp } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navigationItems = [
  {
    name: "Overview",
    href: "/dashboard",
    icon: BarChart3,
  },
  {
    name: "Analytics",
    href: "/analytics",
    icon: TrendingUp,
  },
  {
    name: "Locations",
    href: "/locations",
    icon: MapPin,
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <>
      {/* Logo */}
      <div className="h-14 flex items-center px-4 md:px-6 border-b border-border">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center shrink-0">
            <BarChart3 className="w-5 h-5 text-accent-foreground" />
          </div>
          <span className="font-semibold text-foreground text-xs md:text-sm truncate">
            Location Intelligence
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 md:px-4 py-4 md:py-6 space-y-2">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm font-medium transition-colors",
                isActive
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
              title={item.name}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 md:px-4 py-3 md:py-4 border-t border-border">
        <p className="text-xs text-muted-foreground">Healthcare Network</p>
        <p className="text-xs text-muted-foreground mt-1">
          © 2024 Location Platform
        </p>
      </div>
    </>
  );
}
