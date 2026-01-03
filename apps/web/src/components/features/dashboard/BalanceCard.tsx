"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getBalance } from "@/app/actions/summary";
import { formatMoney } from "@/lib/format";
import { TrendingUp, TrendingDown } from "lucide-react";
import type { BalanceInfo } from "@dindin/shared";

interface BalanceCardProps {
  initialData?: BalanceInfo | null;
  refreshKey?: number;
}

export function BalanceCard({ initialData, refreshKey }: BalanceCardProps) {
  const [balance, setBalance] = useState(initialData?.balance ?? 0);
  const [isLoading, setIsLoading] = useState(!initialData);

  useEffect(() => {
    // Pula o fetch inicial se ja tem dados do servidor
    if (initialData && refreshKey === 0) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset loading on refresh
    setIsLoading(true);
    getBalance().then((result) => {
      if (result.success && result.data) {
        setBalance(result.data.balance);
      }
      setIsLoading(false);
    });
  }, [refreshKey, initialData]);

  const isPositive = balance >= 0;

  if (isLoading) {
    return (
      <Card className="bg-gradient-to-br from-zinc-900 to-zinc-800 text-white dark:from-zinc-800 dark:to-zinc-900">
        <CardContent className="p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <Skeleton className="h-4 w-20 bg-zinc-700" />
              <Skeleton className="mt-2 h-7 w-28 bg-zinc-700 md:h-8 md:w-32" />
            </div>
            <Skeleton className="h-10 w-10 rounded-full bg-zinc-700 md:h-12 md:w-12" />
          </div>
          <Skeleton className="mt-3 h-4 w-44 bg-zinc-700 md:mt-4 md:w-48" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card id="tour-balance" className="bg-gradient-to-br from-zinc-900 to-zinc-800 text-white dark:from-zinc-800 dark:to-zinc-900">
      <CardContent className="p-4 md:p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-zinc-400 md:text-sm">Sua grana</p>
            <p className="mt-0.5 text-2xl font-bold md:mt-1 md:text-3xl">{formatMoney(balance)}</p>
          </div>
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-full md:h-12 md:w-12 ${
              isPositive ? "bg-green-500/20" : "bg-red-500/20"
            }`}
          >
            {isPositive ? (
              <TrendingUp className="h-5 w-5 text-green-400 md:h-6 md:w-6" />
            ) : (
              <TrendingDown className="h-5 w-5 text-red-400 md:h-6 md:w-6" />
            )}
          </div>
        </div>
        <p className="mt-3 text-xs text-zinc-400 md:mt-4 md:text-sm">
          {isPositive ? "Mandou bem! Ta sobrando grana" : "Opa, ta no vermelho"}
        </p>
      </CardContent>
    </Card>
  );
}
