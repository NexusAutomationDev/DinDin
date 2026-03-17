"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { upsertLongTermPlan, getRetirementSimulation } from "@/app/actions/long-term";
import type { RetirementSimulation } from "@dindin/shared";

function formatMoney(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

interface Props {
  initialSimulation: RetirementSimulation | null;
}

export function RetirementSimulator({ initialSimulation }: Props) {
  const plan = initialSimulation?.plan;
  const [currentAge, setCurrentAge] = useState(String(plan?.currentAge ?? 30));
  const [retirementAge, setRetirementAge] = useState(String(plan?.retirementAge ?? 65));
  const [desiredIncome, setDesiredIncome] = useState(
    plan ? String((plan.desiredMonthlyIncome / 100).toFixed(0)) : "5000"
  );
  const [returnRate, setReturnRate] = useState(String(plan?.expectedReturnRate ?? 8));
  const [inflationRate, setInflationRate] = useState(String(plan?.inflationRate ?? 4));
  const [simulation, setSimulation] = useState<RetirementSimulation | null>(initialSimulation);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSimulate() {
    setIsSaving(true);
    await upsertLongTermPlan({
      currentAge: parseInt(currentAge),
      retirementAge: parseInt(retirementAge),
      desiredMonthlyIncome: Math.round(parseFloat(desiredIncome.replace(",", ".")) * 100),
      expectedReturnRate: parseFloat(returnRate),
      inflationRate: parseFloat(inflationRate),
    });
    const result = await getRetirementSimulation();
    if (result.success && result.data) setSimulation(result.data);
    setIsSaving(false);
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Sua idade atual</Label>
          <Input type="number" value={currentAge} onChange={(e) => setCurrentAge(e.target.value)} min={18} max={80} />
        </div>
        <div className="space-y-2">
          <Label>Idade de aposentadoria</Label>
          <Input type="number" value={retirementAge} onChange={(e) => setRetirementAge(e.target.value)} min={40} max={90} />
        </div>
        <div className="space-y-2">
          <Label>Renda mensal desejada (R$)</Label>
          <Input value={desiredIncome} onChange={(e) => setDesiredIncome(e.target.value)} placeholder="5000" />
        </div>
        <div className="space-y-2">
          <Label>Retorno esperado (% a.a.)</Label>
          <Input type="number" value={returnRate} onChange={(e) => setReturnRate(e.target.value)} step="0.5" />
        </div>
        <div className="space-y-2 col-span-2">
          <Label>Inflação estimada (% a.a.)</Label>
          <Input type="number" value={inflationRate} onChange={(e) => setInflationRate(e.target.value)} step="0.5" />
        </div>
      </div>

      <Button onClick={handleSimulate} disabled={isSaving} className="w-full">
        {isSaving ? "Calculando..." : "🔢 Simular Aposentadoria"}
      </Button>

      {simulation && (
        <div className="space-y-3">
          <div className={`rounded-2xl border-2 p-4 text-center ${simulation.isOnTrack ? "border-green-400 bg-green-50 dark:bg-green-950/30" : "border-orange-400 bg-orange-50 dark:bg-orange-950/30"}`}>
            <p className="text-2xl font-bold mb-1">
              {simulation.isOnTrack ? "✅ No caminho certo!" : "⚠️ Precisa acelerar"}
            </p>
            <p className="text-sm text-muted-foreground">
              {simulation.yearsToRetirement} anos para a aposentadoria
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-muted/50 p-4 space-y-1">
              <p className="text-xs text-muted-foreground">Patrimônio necessário</p>
              <p className="font-bold text-lg">{formatMoney(simulation.requiredPatrimony)}</p>
              <p className="text-xs text-muted-foreground">Ajustado pela inflação</p>
            </div>
            <div className="rounded-xl bg-muted/50 p-4 space-y-1">
              <p className="text-xs text-muted-foreground">Patrimônio atual</p>
              <p className="font-bold text-lg">{formatMoney(simulation.currentPatrimony)}</p>
              <p className="text-xs text-muted-foreground">Investimentos + metas</p>
            </div>
            <div className={`rounded-xl p-4 space-y-1 ${simulation.isOnTrack ? "bg-green-50 dark:bg-green-950/30" : "bg-orange-50 dark:bg-orange-950/30"}`}>
              <p className="text-xs text-muted-foreground">Você precisa poupar</p>
              <p className={`font-bold text-lg ${simulation.isOnTrack ? "text-green-600" : "text-orange-600"}`}>
                {formatMoney(simulation.monthlyContributionNeeded)}/mês
              </p>
            </div>
            <div className="rounded-xl bg-muted/50 p-4 space-y-1">
              <p className="text-xs text-muted-foreground">Você está poupando</p>
              <p className="font-bold text-lg">{formatMoney(simulation.monthlyContributionCurrent)}/mês</p>
              <p className="text-xs text-muted-foreground">Estimativa (3 meses)</p>
            </div>
          </div>

          <div className="rounded-xl bg-blue-50 dark:bg-blue-950/30 p-3 text-xs text-blue-700 dark:text-blue-300">
            💡 Baseado na <strong>regra dos 4%</strong> (SWR): ao se aposentar com esse patrimônio,
            você pode retirar 4% ao ano sem esgotar em 30+ anos.
          </div>
        </div>
      )}
    </div>
  );
}
