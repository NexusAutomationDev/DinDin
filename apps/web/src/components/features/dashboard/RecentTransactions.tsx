"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getRecentTransactions, formatMoney, formatDateFriendly } from "@/lib/mock";
import { ChevronRight } from "lucide-react";

export function RecentTransactions() {
  const transactions = getRecentTransactions(5);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg">Ultimos movimentos</CardTitle>
        <Link
          href="/transactions"
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          Ver todos
          <ChevronRight className="h-4 w-4" />
        </Link>
      </CardHeader>
      <CardContent className="space-y-3">
        {transactions.length === 0 ? (
          <p className="py-4 text-center text-muted-foreground">
            Nenhum movimento ainda
          </p>
        ) : (
          transactions.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between rounded-lg p-2 transition-colors hover:bg-muted/50"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{t.category?.emoji}</span>
                <div>
                  <p className="font-medium">{t.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDateFriendly(t.date)}
                  </p>
                </div>
              </div>
              <span
                className={`font-semibold ${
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
