"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DebtCard,
  DebtForm,
  DebtPaymentDialog,
  PayoffPlanView,
} from "@/components/features/debts";
import { getDebts, getPayoffPlan } from "@/app/actions/debts";
import { Debt, DebtPayoffPlan } from "@dindin/shared";

export default function DebtsPage() {
  const [debts, setDebts] = useState<Debt[]>([]);
  const [payoffPlan, setPayoffPlan] = useState<{
    snowball: DebtPayoffPlan;
    avalanche: DebtPayoffPlan;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [paymentDebt, setPaymentDebt] = useState<Debt | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    const [debtsResult, planResult] = await Promise.all([
      getDebts(),
      getPayoffPlan(),
    ]);
    if (debtsResult.success && debtsResult.data) setDebts(debtsResult.data);
    if (planResult.success && planResult.data) setPayoffPlan(planResult.data);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const activeDebts = debts.filter((d) => d.isActive);
  const paidDebts = debts.filter((d) => !d.isActive);

  const totalBalance = activeDebts.reduce((sum, d) => sum + d.currentBalance, 0);

  const debtNames = Object.fromEntries(debts.map((d) => [d.id, `${d.emoji} ${d.name}`]));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dívidas</h1>
          {activeDebts.length > 0 && (
            <p className="text-sm text-destructive font-medium">
              Total: {(totalBalance / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
            </p>
          )}
        </div>
        <Button onClick={() => setFormOpen(true)} size="sm" className="gap-1">
          <Plus className="h-4 w-4" />
          Nova dívida
        </Button>
      </div>

      <Tabs defaultValue="list">
        <TabsList className="w-full">
          <TabsTrigger value="list" className="flex-1">
            Dívidas {activeDebts.length > 0 && `(${activeDebts.length})`}
          </TabsTrigger>
          <TabsTrigger value="plan" className="flex-1">
            Plano de Quitação
          </TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-3 mt-4">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="h-48 rounded-2xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : activeDebts.length === 0 && paidDebts.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <p className="text-4xl mb-3">✅</p>
              <p className="font-semibold">Nenhuma dívida cadastrada</p>
              <p className="text-sm mt-1">Cadastre suas dívidas para ver o plano de quitação.</p>
              <Button onClick={() => setFormOpen(true)} className="mt-4" variant="outline">
                Cadastrar dívida
              </Button>
            </div>
          ) : (
            <>
              {activeDebts.map((debt) => (
                <DebtCard
                  key={debt.id}
                  debt={debt}
                  onPay={() => setPaymentDebt(debt)}
                  onEdit={() => {}}
                />
              ))}
              {paidDebts.length > 0 && (
                <div className="space-y-2">
                  <h2 className="text-sm font-medium text-muted-foreground mt-4">🎉 Quitadas</h2>
                  {paidDebts.map((debt) => (
                    <DebtCard
                      key={debt.id}
                      debt={debt}
                      onPay={() => {}}
                      onEdit={() => {}}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="plan" className="mt-4">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="h-48 rounded-2xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : payoffPlan ? (
            <PayoffPlanView
              snowball={payoffPlan.snowball}
              avalanche={payoffPlan.avalanche}
              debtNames={debtNames}
            />
          ) : null}
        </TabsContent>
      </Tabs>

      <DebtForm open={formOpen} onOpenChange={setFormOpen} onSuccess={load} />

      <DebtPaymentDialog
        open={!!paymentDebt}
        onOpenChange={(open) => !open && setPaymentDebt(null)}
        debt={paymentDebt}
        onSuccess={load}
      />
    </div>
  );
}
