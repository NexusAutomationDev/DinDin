"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDailySummary, formatMoney } from "@/lib/mock";
import { ArrowUpCircle, ArrowDownCircle } from "lucide-react";

export function DailySummary() {
  const today = new Date().toISOString().split("T")[0];
  const summary = getDailySummary(today);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Hoje</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
            <ArrowUpCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Entrou</p>
            <p className="font-semibold text-green-600 dark:text-green-400">
              {formatMoney(summary.totalIncome)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
            <ArrowDownCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Gastei</p>
            <p className="font-semibold text-red-600 dark:text-red-400">
              {formatMoney(summary.totalExpense)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
