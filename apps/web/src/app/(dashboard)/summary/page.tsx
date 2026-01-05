import { getMonthlySummary, getExpensiveDayAnalysis } from "@/app/actions/summary";
import { SummaryContent } from "./summary-content";

export default async function SummaryPage() {
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  // Busca dados do mês atual no servidor em paralelo
  const [summaryResult, expensiveDayResult] = await Promise.all([
    getMonthlySummary(currentMonth),
    getExpensiveDayAnalysis(currentMonth),
  ]);

  return (
    <SummaryContent
      initialData={summaryResult.success ? summaryResult.data ?? null : null}
      initialExpensiveDay={expensiveDayResult.success ? expensiveDayResult.data ?? null : null}
      initialMonth={currentMonth}
    />
  );
}
