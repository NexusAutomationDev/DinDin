"use client";

import { useState, useEffect } from "react";
import { getRetirementSimulation, getFISimulation } from "@/app/actions/long-term";
import { RetirementSimulator } from "@/components/features/long-term/RetirementSimulator";
import { FISimulator } from "@/components/features/long-term/FISimulator";
import { CompoundInterestCalc } from "@/components/features/long-term/CompoundInterestCalc";
import type { RetirementSimulation, FinancialIndependenceSimulation } from "@dindin/shared";

const TABS = [
  { key: "retirement", label: "🏖️ Aposentadoria" },
  { key: "fi", label: "🏝️ Independência" },
  { key: "calc", label: "📊 Calculadora" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export default function PlanningPage() {
  const [tab, setTab] = useState<TabKey>("retirement");
  const [retirement, setRetirement] = useState<RetirementSimulation | null>(null);
  const [fi, setFi] = useState<FinancialIndependenceSimulation | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      const [ret, fiRes] = await Promise.all([
        getRetirementSimulation(),
        getFISimulation(),
      ]);
      if (ret.success && ret.data) setRetirement(ret.data);
      if (fiRes.success && fiRes.data) setFi(fiRes.data);
      setIsLoading(false);
    }
    load();
  }, []);

  return (
    <div className="p-6 space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Planejamento Longo Prazo 🔭</h1>
        <p className="text-sm text-muted-foreground">
          Simule sua aposentadoria, independência financeira e o poder dos juros compostos
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-muted rounded-xl p-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 rounded-lg py-2 text-xs font-medium transition-all ${
              tab === t.key
                ? "bg-background shadow text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading && tab !== "calc" ? (
        <div className="h-64 rounded-2xl bg-muted animate-pulse" />
      ) : (
        <>
          {tab === "retirement" && (
            <RetirementSimulator
              initialSimulation={retirement}
            />
          )}
          {tab === "fi" && <FISimulator simulation={fi} />}
          {tab === "calc" && <CompoundInterestCalc />}
        </>
      )}
    </div>
  );
}
