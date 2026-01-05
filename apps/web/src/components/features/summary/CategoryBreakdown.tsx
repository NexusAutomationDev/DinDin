"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatMoney } from "@/lib/format";
import type { CategorySummary } from "@dindin/shared";

interface CategoryBreakdownProps {
  categories: CategorySummary[];
}

export function CategoryBreakdown({ categories }: CategoryBreakdownProps) {
  if (categories.length === 0) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="flex flex-col items-center gap-2">
            <span className="text-4xl">📊</span>
            <p className="text-sm font-medium">Sem gastos este mês</p>
            <p className="text-xs text-muted-foreground">
              Os gastos por categoria aparecerão aqui
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Por categoria</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {categories.map((item) => (
          <div key={item.categoryId} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl">{item.category.emoji}</span>
                <span className="font-medium">{item.category.name}</span>
              </div>
              <div className="text-right">
                <p className="font-semibold">{formatMoney(item.total)}</p>
                <p className="text-xs text-muted-foreground">
                  {Math.round(item.percentage)}%
                </p>
              </div>
            </div>
            <Progress
              value={item.percentage}
              className="h-2"
              style={
                {
                  "--progress-background": item.category.color,
                } as React.CSSProperties
              }
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
