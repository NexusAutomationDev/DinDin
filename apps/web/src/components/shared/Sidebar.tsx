"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ArrowLeftRight, PieChart, Target, Trophy, Settings, Wallet, CreditCard, MessageCircle, TrendingUp, BarChart3, LineChart, Banknote } from "lucide-react";
import { cn } from "@/lib/utils";
import { UnreadBadge } from "@/components/features/ai";
import { useAiPolling } from "@/lib/hooks/useAiPolling";

const navItems = [
  { href: "/dashboard", icon: Home, label: "Início" },
  { href: "/transactions", icon: ArrowLeftRight, label: "Transações" },
  { href: "/summary", icon: PieChart, label: "Resumo" },
  { href: "/goals", icon: Target, label: "Metas" },
  { href: "/budget", icon: Wallet, label: "Orçamento" },
  { href: "/debts", icon: CreditCard, label: "Dívidas" },
  { href: "/investments", icon: TrendingUp, label: "Investimentos" },
  { href: "/net-worth", icon: BarChart3, label: "Patrimônio" },
  { href: "/planning", icon: LineChart, label: "Planejamento" },
  { href: "/income", icon: Banknote, label: "Renda" },
  { href: "/badges", icon: Trophy, label: "Conquistas" },
  { href: "/settings", icon: Settings, label: "Configurações" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { unreadCount } = useAiPolling();

  return (
    <aside className="hidden w-56 shrink-0 border-r border-border/40 bg-muted/20 md:flex md:flex-col">
      <nav className="flex flex-1 flex-col gap-1 p-3">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              id={`tour-nav-${item.href.slice(1)}`}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        {/* DinDin AI — separado com badge de não lidas */}
        <Link
          href="/ai"
          id="tour-nav-ai"
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 relative",
            pathname === "/ai"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <div className="relative">
            <MessageCircle className="h-4 w-4" />
            <UnreadBadge count={unreadCount} />
          </div>
          <span>DinDin AI</span>
          {unreadCount > 0 && pathname !== "/ai" && (
            <span className="ml-auto text-xs bg-destructive text-destructive-foreground px-1.5 py-0.5 rounded-full">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Link>
      </nav>
    </aside>
  );
}
