"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Lightbulb } from "lucide-react";

interface InsightCardProps {
  insight: string;
}

export function InsightCard({ insight }: InsightCardProps) {
  return (
    <Card className="border-yellow-200 bg-yellow-50 dark:border-yellow-900 dark:bg-yellow-950/30">
      <CardContent className="flex items-start gap-3 p-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-yellow-200 dark:bg-yellow-900">
          <Lightbulb className="h-4 w-4 text-yellow-700 dark:text-yellow-400" />
        </div>
        <div>
          <p className="font-medium text-yellow-800 dark:text-yellow-200">
            Insight do mês
          </p>
          <p className="mt-1 text-sm text-yellow-700 dark:text-yellow-300">
            {insight}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
