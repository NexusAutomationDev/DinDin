"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useDailySummary } from "@/hooks";
import { formatMoney } from "@/lib/format";
import { ArrowUpCircle, ArrowDownCircle } from "lucide-react";

export function DailySummary() {
  const today = new Date().toISOString().split("T")[0];
  const { data: summary, isLoading } = useDailySummary(today);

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
