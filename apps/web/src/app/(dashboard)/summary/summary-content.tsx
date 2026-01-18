"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DonutChart,
  MonthlySummaryCard,
  CategoryBreakdown,
  InsightCard,
  ExpensiveDayCard,
  MonthlyComparisonChart,
  SpendingTrendChart,
  SpendingForecastCard,
} from "@/components/features/summary";
import type {
  MonthlySummary,
  ExpensiveDayAnalysis,
  SpendingForecast,
  MonthlyComparison,
  SpendingTrend,
} from "@dindin/shared";

interface SummaryContentProps {
  summary: MonthlySummary | null;
  expensiveDay: ExpensiveDayAnalysis | null;
  forecast: SpendingForecast | null;
  comparison: MonthlyComparison | null;
  trend: SpendingTrend | null;
  currentMonth: string;
}

export function SummaryContent({
  summary,
  expensiveDay,
  forecast,
  comparison,
  trend,
  currentMonth,
}: SummaryContentProps) {
  const router = useRouter();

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
    const newMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    router.push(`/summary?month=${newMonth}`);
  };

  return (
    <div className="space-y-6">
      {/* Header com navegação */}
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
      <Card id="tour-summary-chart">
        <CardHeader>
          <CardTitle className="text-lg">Gastos por categoria</CardTitle>
        </CardHeader>
        <CardContent>
          <DonutChart data={summary?.byCategory ?? []} />
        </CardContent>
      </Card>

      {/* Detalhamento */}
      <CategoryBreakdown categories={summary?.byCategory ?? []} />

      {/* Dia mais caro */}
      <ExpensiveDayCard data={expensiveDay} isLoading={false} />

      {/* Previsão do mês */}
      <SpendingForecastCard initialData={forecast} />

      {/* Comparação mensal */}
      <MonthlyComparisonChart initialData={comparison} />

      {/* Evolução dos gastos */}
      <SpendingTrendChart initialData={trend} />
    </div>
  );
}
