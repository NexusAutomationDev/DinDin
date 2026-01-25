"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ArrowLeftRight, PieChart, Target, Trophy, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", icon: Home, label: "Início" },
  { href: "/transactions", icon: ArrowLeftRight, label: "Transações" },
  { href: "/summary", icon: PieChart, label: "Resumo" },
  { href: "/goals", icon: Target, label: "Metas" },
  { href: "/badges", icon: Trophy, label: "Conquistas" },
  { href: "/settings", icon: Settings, label: "Config" },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/40 bg-background/95 backdrop-blur-xl md:hidden">
      <div className="safe-area-inset-bottom flex h-16 items-center justify-around px-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              id={`tour-mobile-nav-${item.href.slice(1)}`}
              className={cn(
                "flex flex-1 flex-col items-center gap-0.5 rounded-xl py-2 text-xs transition-all duration-200 active:scale-95",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground"
              )}
            >
              <div
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-200",
                  isActive ? "bg-primary/10 scale-105" : "active:bg-muted/50"
                )}
              >
                <Icon className={cn("h-5 w-5 transition-all", isActive && "scale-110")} />
              </div>
              <span className={cn("text-[10px] transition-all", isActive ? "font-semibold" : "font-normal")}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
