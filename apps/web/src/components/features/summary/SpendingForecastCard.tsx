"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, Calendar, Target } from "lucide-react";
import { formatMoney } from "@/lib/format";
import { getSpendingForecast } from "@/app/actions/summary";
import type { SpendingForecast } from "@dindin/shared";

interface SpendingForecastCardProps {
  initialData?: SpendingForecast | null;
}

export function SpendingForecastCard({ initialData }: SpendingForecastCardProps) {
  const [data, setData] = useState<SpendingForecast | null>(initialData ?? null);
  const [isLoading, setIsLoading] = useState(!initialData);

  useEffect(() => {
    if (initialData) return;

    getSpendingForecast().then((result) => {
      if (result.success && result.data) {
        setData(result.data);
      }
      setIsLoading(false);
    });
  }, [initialData]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Previsão do mês</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-40 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Previsão do mês</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-40 flex-col items-center justify-center gap-2">
            <span className="text-4xl">🔮</span>
            <p className="text-sm font-medium">Sem dados para previsão</p>
            <p className="text-xs text-muted-foreground">
              Registre transações para ver a previsão
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const progressPercent = data.daysElapsed / (data.daysElapsed + data.daysRemaining) * 100;
  const projectedPositive = data.projectedBalance >= 0;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Target className="h-5 w-5" />
          Previsão do mês
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progresso do mês */}
        <div>
          <div className="flex justify-between text-xs text-muted-foreground mb-1">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              Dia {data.daysElapsed}
            </span>
            <span>{data.daysRemaining} dias restantes</span>
          </div>
          <Progress value={progressPercent} className="h-2" />
        </div>

        {/* Gastos atuais vs projetados */}
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-lg bg-red-50 p-3 dark:bg-red-950/30">
            <p className="text-xs text-muted-foreground">Gasto atual</p>
            <p className="text-lg font-bold text-red-600 dark:text-red-400">
              {formatMoney(data.currentExpense)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Projetado: {formatMoney(data.projectedExpense)}
            </p>
            {data.comparedToLastMonth.expense !== 0 && (
              <div className="flex items-center gap-1 mt-1">
                {data.comparedToLastMonth.expense > 0 ? (
                  <TrendingUp className="h-3 w-3 text-red-500" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-green-500" />
                )}
                <span className={`text-xs ${data.comparedToLastMonth.expense > 0 ? "text-red-500" : "text-green-500"}`}>
                  {data.comparedToLastMonth.expense > 0 ? "+" : ""}
                  {data.comparedToLastMonth.expense}% vs mês passado
                </span>
              </div>
            )}
          </div>

          <div className="rounded-lg bg-green-50 p-3 dark:bg-green-950/30">
            <p className="text-xs text-muted-foreground">Entrada atual</p>
            <p className="text-lg font-bold text-green-600 dark:text-green-400">
              {formatMoney(data.currentIncome)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Projetado: {formatMoney(data.projectedIncome)}
            </p>
            {data.comparedToLastMonth.income !== 0 && (
              <div className="flex items-center gap-1 mt-1">
                {data.comparedToLastMonth.income > 0 ? (
                  <TrendingUp className="h-3 w-3 text-green-500" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-red-500" />
                )}
                <span className={`text-xs ${data.comparedToLastMonth.income > 0 ? "text-green-500" : "text-red-500"}`}>
                  {data.comparedToLastMonth.income > 0 ? "+" : ""}
                  {data.comparedToLastMonth.income}% vs mês passado
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Saldo projetado */}
        <div className={`rounded-lg p-4 ${projectedPositive ? "bg-green-100 dark:bg-green-950/50" : "bg-red-100 dark:bg-red-950/50"}`}>
          <p className="text-sm text-center text-muted-foreground">
            Saldo projetado para o final do mês
          </p>
          <p className={`text-2xl font-bold text-center ${projectedPositive ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
            {formatMoney(data.projectedBalance)}
          </p>
          <p className="text-xs text-center text-muted-foreground mt-1">
            Média diária: {formatMoney(data.dailyAverageExpense)} em gastos
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
