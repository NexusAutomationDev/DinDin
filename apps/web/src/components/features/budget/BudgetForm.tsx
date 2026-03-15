"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Category, UpsertBudgetDTO } from "@dindin/shared";
import { upsertBudget } from "@/app/actions/budgets";
import { toast } from "sonner";

interface BudgetFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
  onSuccess: () => void;
  currentMonth: string; // YYYY-MM
}

export function BudgetForm({
  open,
  onOpenChange,
  categories,
  onSuccess,
  currentMonth,
}: BudgetFormProps) {
  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");
  const [isPending, setIsPending] = useState(false);

  const expenseCategories = categories.filter((c) => c.type === "expense");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!categoryId || !amount) return;

    setIsPending(true);
    const dto: UpsertBudgetDTO = {
      categoryId,
      limitAmount: Math.round(parseFloat(amount.replace(",", ".")) * 100),
      month: currentMonth,
      ruleType: "custom",
    };

    const result = await upsertBudget(dto);
    setIsPending(false);

    if (result.success) {
      toast.success("Orçamento salvo!");
      setCategoryId("");
      setAmount("");
      onOpenChange(false);
      onSuccess();
    } else {
      toast.error(result.error ?? "Erro ao salvar orçamento");
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-3xl pb-8">
        <SheetHeader className="mb-6">
          <SheetTitle>Definir limite de gasto</SheetTitle>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Categoria */}
          <div className="space-y-2">
            <Label>Categoria</Label>
            <div className="grid grid-cols-3 gap-2">
              {expenseCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryId(cat.id)}
                  className={`flex flex-col items-center gap-1 p-3 rounded-xl border text-sm transition-colors ${
                    categoryId === cat.id
                      ? "border-primary bg-primary/10"
                      : "border-border hover:bg-accent"
                  }`}
                >
                  <span className="text-2xl">{cat.emoji}</span>
                  <span className="text-xs text-muted-foreground truncate w-full text-center">
                    {cat.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Valor */}
          <div className="space-y-2">
            <Label htmlFor="amount">Limite mensal (R$)</Label>
            <Input
              id="amount"
              type="text"
              inputMode="decimal"
              placeholder="0,00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="text-lg h-12"
            />
          </div>

          <Button
            type="submit"
            className="w-full h-12"
            disabled={isPending || !categoryId || !amount}
          >
            {isPending ? "Salvando..." : "Salvar limite"}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
