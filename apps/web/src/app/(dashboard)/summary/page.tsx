import { getMonthlySummary } from "@/app/actions/summary";
import { SummaryContent } from "./summary-content";

export default async function SummaryPage() {
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  // Busca dados do mes atual no servidor
  const result = await getMonthlySummary(currentMonth);
  const initialData = result.success ? result.data ?? null : null;

  return (
    <SummaryContent
      initialData={initialData}
      initialMonth={currentMonth}
    />
  );
}
