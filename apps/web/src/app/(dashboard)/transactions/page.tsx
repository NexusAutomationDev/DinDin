import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getTransactions } from "@/app/actions/transactions";
import { TransactionsContent } from "./transactions-content";

export const metadata: Metadata = {
  title: "Transacoes",
  description: "Veja e gerencie todas as suas transacoes financeiras",
};

function TransactionsLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-24 mt-1" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-20" />
          <Skeleton className="h-9 w-24" />
        </div>
      </div>
      <Skeleton className="h-10 w-full" />
      <div className="space-y-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    </div>
  );
}

async function TransactionsContentWrapper() {
  // Busca dados iniciais no servidor
  const result = await getTransactions({});
  const initialData = result.success ? result.data : null;

  return <TransactionsContent initialData={initialData} />;
}

export default function TransactionsPage() {
  return (
    <Suspense fallback={<TransactionsLoading />}>
      <TransactionsContentWrapper />
    </Suspense>
  );
}
