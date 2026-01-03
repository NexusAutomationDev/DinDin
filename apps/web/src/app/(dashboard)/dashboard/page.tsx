import { getBalance, getDailySummary } from "@/app/actions/summary";
import { getTransactions } from "@/app/actions/transactions";
import { getStreak } from "@/app/actions/user";
import { DashboardContent } from "./dashboard-content";

export default async function DashboardPage() {
  const today = new Date().toISOString().split("T")[0];

  // Busca todos os dados em paralelo no servidor
  const [balanceResult, summaryResult, transactionsResult, streakResult] = await Promise.all([
    getBalance(),
    getDailySummary(today),
    getTransactions({ limit: 5 }),
    getStreak(),
  ]);

  return (
    <DashboardContent
      initialBalance={balanceResult.success ? balanceResult.data ?? null : null}
      initialDailySummary={summaryResult.success ? summaryResult.data ?? null : null}
      initialTransactions={transactionsResult.success ? transactionsResult.data?.data ?? [] : []}
      initialStreak={streakResult.success ? streakResult.data ?? null : null}
    />
  );
}
