import {
  getMonthlySummary,
  getExpensiveDayAnalysis,
  getSpendingForecast,
  getMonthlyComparison,
  getSpendingTrend,
} from "@/app/actions/summary";
import { SummaryContent } from "./summary-content";

interface SummaryPageProps {
  searchParams?: Promise<{ month?: string }>;
}

export default async function SummaryPage({ searchParams }: SummaryPageProps) {
  const params = await searchParams;
  const now = new Date();
  const currentMonth = params?.month ?? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  // Busca TODOS os dados no servidor em paralelo (muito mais rápido!)
  const [summaryResult, expensiveDayResult, forecastResult, comparisonResult, trendResult] =
    await Promise.all([
      getMonthlySummary(currentMonth),
      getExpensiveDayAnalysis(currentMonth),
      getSpendingForecast(),
      getMonthlyComparison(6),
      getSpendingTrend(30),
    ]);

  return (
    <SummaryContent
      summary={summaryResult.success ? summaryResult.data ?? null : null}
      expensiveDay={expensiveDayResult.success ? expensiveDayResult.data ?? null : null}
      forecast={forecastResult.success ? forecastResult.data ?? null : null}
      comparison={comparisonResult.success ? comparisonResult.data ?? null : null}
      trend={trendResult.success ? trendResult.data ?? null : null}
      currentMonth={currentMonth}
    />
  );
}
