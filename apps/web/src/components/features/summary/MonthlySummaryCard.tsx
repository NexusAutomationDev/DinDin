"use client";

import { Card, CardContent } from "@/components/ui/card";
import { formatMoney } from "@/lib/format";
import { ArrowUpCircle, ArrowDownCircle, Wallet } from "lucide-react";

interface MonthlySummaryCardProps {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

export function MonthlySummaryCard({
  totalIncome,
  totalExpense,
  balance,
}: MonthlySummaryCardProps) {
  const isPositive = balance >= 0;

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {/* Entradas */}
      <Card>
        <CardContent className="flex items-center gap-3 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
            <ArrowUpCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Entrou</p>
            <p className="text-lg font-bold text-green-600 dark:text-green-400">
              {formatMoney(totalIncome)}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Saidas */}
      <Card>
        <CardContent className="flex items-center gap-3 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
            <ArrowDownCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Gastei</p>
            <p className="text-lg font-bold text-red-600 dark:text-red-400">
              {formatMoney(totalExpense)}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Saldo */}
      <Card>
        <CardContent className="flex items-center gap-3 p-4">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-full ${
              isPositive
                ? "bg-blue-100 dark:bg-blue-900/30"
                : "bg-orange-100 dark:bg-orange-900/30"
            }`}
          >
            <Wallet
              className={`h-5 w-5 ${
                isPositive
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-orange-600 dark:text-orange-400"
              }`}
            />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Sobrou</p>
            <p
              className={`text-lg font-bold ${
                isPositive
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-orange-600 dark:text-orange-400"
              }`}
            >
              {formatMoney(balance)}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
