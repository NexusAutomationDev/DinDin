"use client";

import { Card, CardContent } from "@/components/ui/card";
import { getTotalBalance, formatMoney } from "@/lib/mock";
import { TrendingUp, TrendingDown } from "lucide-react";

export function BalanceCard() {
  const balance = getTotalBalance();
  const isPositive = balance >= 0;

  return (
    <Card className="bg-gradient-to-br from-zinc-900 to-zinc-800 text-white dark:from-zinc-800 dark:to-zinc-900">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-zinc-400">Sua grana</p>
            <p className="mt-1 text-3xl font-bold">{formatMoney(balance)}</p>
          </div>
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-full ${
              isPositive ? "bg-green-500/20" : "bg-red-500/20"
            }`}
          >
            {isPositive ? (
              <TrendingUp className="h-6 w-6 text-green-400" />
            ) : (
              <TrendingDown className="h-6 w-6 text-red-400" />
            )}
          </div>
        </div>
        <p className="mt-4 text-sm text-zinc-400">
          {isPositive ? "Mandou bem! Ta sobrando grana 💪" : "Opa, ta no vermelho 😅"}
        </p>
      </CardContent>
    </Card>
  );
}
