"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DonutChart,
  MonthlySummaryCard,
  CategoryBreakdown,
  InsightCard,
} from "@/components/features/summary";
import { getMonthlySummary } from "@/app/actions/summary";
import type { MonthlySummary } from "@dindin/shared";

export default function SummaryPage() {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });

  const [summary, setSummary] = useState<MonthlySummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: fetch data on mount and when month changes
    setIsLoading(true);
    getMonthlySummary(currentMonth).then((result) => {
      if (result.success && result.data) {
        setSummary(result.data);
      }
      setIsLoading(false);
    });
  }, [currentMonth]);

  const formatMonthDisplay = (month: string) => {
    const [year, m] = month.split("-");
    const date = new Date(parseInt(year), parseInt(m) - 1);
    return date.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  };

  const navigateMonth = (direction: "prev" | "next") => {
    const [year, month] = currentMonth.split("-").map(Number);
    const date = new Date(year, month - 1);
    if (direction === "prev") {
      date.setMonth(date.getMonth() - 1);
    } else {
      date.setMonth(date.getMonth() + 1);
    }
    setCurrentMonth(
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Header com navegacao */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Resumo</h1>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" disabled>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="min-w-32 text-center font-medium capitalize">
              {formatMonthDisplay(currentMonth)}
            </span>
            <Button variant="outline" size="icon" disabled>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Loading skeleton */}
        <Card>
          <CardContent className="p-6">
            <div className="grid grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i}>
                  <Skeleton className="h-4 w-16 mb-2" />
                  <Skeleton className="h-8 w-24" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <Skeleton className="h-48 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header com navegacao */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Resumo</h1>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigateMonth("prev")}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="min-w-32 text-center font-medium capitalize">
            {formatMonthDisplay(currentMonth)}
          </span>
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigateMonth("next")}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Cards de resumo */}
      <MonthlySummaryCard
        totalIncome={summary?.totalIncome ?? 0}
        totalExpense={summary?.totalExpense ?? 0}
        balance={summary?.balance ?? 0}
      />

      {/* Insight */}
      <InsightCard insight={summary?.insight ?? ""} />

      {/* Grafico */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Gastos por categoria</CardTitle>
        </CardHeader>
        <CardContent>
          <DonutChart data={summary?.byCategory ?? []} />
        </CardContent>
      </Card>

      {/* Detalhamento */}
      <CategoryBreakdown categories={summary?.byCategory ?? []} />
    </div>
  );
}
