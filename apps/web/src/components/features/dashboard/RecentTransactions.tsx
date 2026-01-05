"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getTransactions } from "@/app/actions/transactions";
import { formatMoney, formatDateFriendly } from "@/lib/format";
import { ChevronRight } from "lucide-react";
import type { Transaction } from "@dindin/shared";

interface RecentTransactionsProps {
  initialData?: Transaction[];
  refreshKey?: number;
}

export function RecentTransactions({ initialData, refreshKey }: RecentTransactionsProps) {
  const [transactions, setTransactions] = useState<Transaction[]>(initialData ?? []);
  const [isLoading, setIsLoading] = useState(!initialData);

  useEffect(() => {
    // Pula o fetch inicial se ja tem dados do servidor
    if (initialData && refreshKey === 0) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset loading on refresh
    setIsLoading(true);
    getTransactions({ limit: 5 }).then((result) => {
      if (result.success && result.data) {
        setTransactions(result.data.data);
      }
      setIsLoading(false);
    });
  }, [refreshKey, initialData]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base md:text-lg">Últimos movimentos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 md:space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between p-1.5 md:p-2">
              <div className="flex items-center gap-2 md:gap-3">
                <Skeleton className="h-8 w-8 rounded-full md:h-10 md:w-10" />
                <div>
                  <Skeleton className="h-3.5 w-20 md:h-4 md:w-24" />
                  <Skeleton className="mt-1 h-3 w-14 md:w-16" />
                </div>
              </div>
              <Skeleton className="h-4 w-16 md:h-5 md:w-20" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base md:text-lg">Últimos movimentos</CardTitle>
        <Link
          href="/transactions"
          className="flex items-center gap-0.5 text-xs text-muted-foreground hover:text-foreground md:gap-1 md:text-sm"
        >
          Ver todos
          <ChevronRight className="h-3.5 w-3.5 md:h-4 md:w-4" />
        </Link>
      </CardHeader>
      <CardContent className="space-y-2 md:space-y-3">
        {transactions.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8">
            <span className="text-4xl">💸</span>
            <p className="text-sm font-medium">Nenhum movimento ainda</p>
            <p className="text-xs text-muted-foreground">
              Registre seus gastos e entradas
            </p>
          </div>
        ) : (
          transactions.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between rounded-lg p-1.5 transition-colors active:bg-muted/50 md:p-2 md:hover:bg-muted/50"
            >
              <div className="flex items-center gap-2 md:gap-3">
                <span className="text-xl md:text-2xl">{t.category?.emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium md:text-base">{t.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDateFriendly(t.date)}
                  </p>
                </div>
              </div>
              <span
                className={`ml-2 flex-shrink-0 text-sm font-semibold md:text-base ${
                  t.type === "income"
                    ? "text-green-600 dark:text-green-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {t.type === "income" ? "+" : "-"}
                {formatMoney(t.amount)}
              </span>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
