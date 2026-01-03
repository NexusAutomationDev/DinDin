"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney } from "@/lib/format";
import type { ExpensiveDayAnalysis } from "@dindin/shared";

interface ExpensiveDayCardProps {
  data: ExpensiveDayAnalysis | null;
  isLoading?: boolean;
}

export function ExpensiveDayCard({ data, isLoading }: ExpensiveDayCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Dia mais caro</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-20 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!data?.mostExpensiveDay) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Dia mais caro</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Sem dados suficientes ainda
          </p>
        </CardContent>
      </Card>
    );
  }

  const { mostExpensiveDay, leastExpensiveDay, byDayOfWeek } = data;

  // Encontra o maior valor para calcular a barra de progresso
  const maxExpense = Math.max(...byDayOfWeek.map((d) => d.averageExpense));

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <span>📅</span>
          Dia mais caro
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Destaque do dia mais caro */}
        <div className="flex items-center justify-between rounded-lg bg-red-50 p-3 dark:bg-red-950/30">
          <div>
            <p className="text-sm text-muted-foreground">Voce gasta mais na</p>
            <p className="text-xl font-bold text-red-600 dark:text-red-400">
              {mostExpensiveDay.dayName}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Media</p>
            <p className="text-lg font-semibold text-red-600 dark:text-red-400">
              {formatMoney(mostExpensiveDay.averageExpense)}
            </p>
          </div>
        </div>

        {/* Dia mais economico */}
        {leastExpensiveDay && leastExpensiveDay.dayOfWeek !== mostExpensiveDay.dayOfWeek && (
          <div className="flex items-center justify-between rounded-lg bg-green-50 p-3 dark:bg-green-950/30">
            <div>
              <p className="text-sm text-muted-foreground">Mais economico</p>
              <p className="font-medium text-green-600 dark:text-green-400">
                {leastExpensiveDay.dayName}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Media</p>
              <p className="font-medium text-green-600 dark:text-green-400">
                {formatMoney(leastExpensiveDay.averageExpense)}
              </p>
            </div>
          </div>
        )}

        {/* Grafico de barras por dia */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Por dia da semana</p>
          {byDayOfWeek
            .filter((d) => d.averageExpense > 0)
            .sort((a, b) => b.averageExpense - a.averageExpense)
            .map((day) => (
              <div key={day.dayOfWeek} className="flex items-center gap-2">
                <span className="w-16 text-sm">{day.dayName.slice(0, 3)}</span>
                <div className="flex-1">
                  <div
                    className={`h-4 rounded-full ${
                      day.dayOfWeek === mostExpensiveDay.dayOfWeek
                        ? "bg-red-500"
                        : "bg-zinc-200 dark:bg-zinc-700"
                    }`}
                    style={{
                      width: `${(day.averageExpense / maxExpense) * 100}%`,
                      minWidth: "8px",
                    }}
                  />
                </div>
                <span className="w-20 text-right text-sm text-muted-foreground">
                  {formatMoney(day.averageExpense)}
                </span>
              </div>
            ))}
        </div>
      </CardContent>
    </Card>
  );
}
