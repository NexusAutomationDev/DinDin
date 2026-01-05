"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getDailySummary } from "@/app/actions/summary";
import { formatMoney } from "@/lib/format";
import { ArrowUpCircle, ArrowDownCircle } from "lucide-react";
import type { DailySummary as DailySummaryType } from "@dindin/shared";

interface DailySummaryProps {
  initialData?: DailySummaryType | null;
  refreshKey?: number;
}

export function DailySummary({ initialData, refreshKey }: DailySummaryProps) {
  const [summary, setSummary] = useState<DailySummaryType | null>(initialData ?? null);
  const [isLoading, setIsLoading] = useState(!initialData);

  useEffect(() => {
    // Pula o fetch inicial se ja tem dados do servidor
    if (initialData && refreshKey === 0) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset loading on refresh
    setIsLoading(true);
    const today = new Date().toISOString().split("T")[0];
    getDailySummary(today).then((result) => {
      if (result.success && result.data) {
        setSummary(result.data);
      }
      setIsLoading(false);
    });
  }, [refreshKey, initialData]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base md:text-lg">Hoje</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 md:gap-4">
          <div className="flex items-center gap-2 md:gap-3">
            <Skeleton className="h-9 w-9 rounded-full md:h-10 md:w-10" />
            <div>
              <Skeleton className="h-3 w-12" />
              <Skeleton className="mt-1 h-4 w-16 md:h-5 md:w-20" />
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-3">
            <Skeleton className="h-9 w-9 rounded-full md:h-10 md:w-10" />
            <div>
              <Skeleton className="h-3 w-12" />
              <Skeleton className="mt-1 h-4 w-16 md:h-5 md:w-20" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base md:text-lg">Hoje</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-3 md:gap-4">
        <div className="flex items-center gap-2 md:gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30 md:h-10 md:w-10">
            <ArrowUpCircle className="h-4 w-4 text-green-600 dark:text-green-400 md:h-5 md:w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Entrou</p>
            <p className="text-sm font-semibold text-green-600 dark:text-green-400 md:text-base">
              {formatMoney(summary?.totalIncome ?? 0)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30 md:h-10 md:w-10">
            <ArrowDownCircle className="h-4 w-4 text-red-600 dark:text-red-400 md:h-5 md:w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Gastei</p>
            <p className="text-sm font-semibold text-red-600 dark:text-red-400 md:text-base">
              {formatMoney(summary?.totalExpense ?? 0)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
