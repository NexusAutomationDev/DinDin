"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Loader2, CreditCard } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CategoryPicker } from "./CategoryPicker";
import { createTransactionWithOffline } from "@/lib/offline";
import type { Category } from "@dindin/shared";

interface FaturaItem {
  id: string;
  categoryId: string | null;
  category: Category | null;
  description: string;
  amount: string; // raw string input, e.g. "49,90"
}

interface FaturaSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}

function parseBRL(value: string): number {
  // Accepts "49,90" or "49.90" → returns centavos
  const normalized = value.replace(/\./g, "").replace(",", ".");
  const n = parseFloat(normalized);
  return isNaN(n) ? 0 : Math.round(n * 100);
}

function newItem(): FaturaItem {
  return {
    id: crypto.randomUUID(),
    categoryId: null,
    category: null,
    description: "",
    amount: "",
  };
}

export function FaturaSheet({ open, onOpenChange, onSaved }: FaturaSheetProps) {
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [items, setItems] = useState<FaturaItem[]>([newItem()]);
  const [isPending, startTransition] = useTransition();

  const totalCentavos = items.reduce((sum, i) => sum + parseBRL(i.amount), 0);
  const totalBRL = (totalCentavos / 100).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const isValid =
    items.length > 0 &&
    items.every((i) => i.categoryId && parseBRL(i.amount) > 0);

  function updateItem(id: string, patch: Partial<FaturaItem>) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  function addItem() {
    setItems((prev) => [...prev, newItem()]);
  }

  function reset() {
    setDate(today);
    setItems([newItem()]);
  }

  function handleSubmit() {
    if (!isValid || isPending) return;

    startTransition(async () => {
      const results = await Promise.all(
        items.map((item) =>
          createTransactionWithOffline({
            type: "expense",
            amount: parseBRL(item.amount),
            categoryId: item.categoryId!,
            description: item.description || item.category?.name || "Fatura",
            date,
          })
        )
      );

      const failed = results.filter((r) => !r.success);

      if (failed.length === 0) {
        toast.success(
          `${items.length} ${items.length === 1 ? "item lançado" : "itens lançados"} — R$ ${totalBRL}`
        );
        reset();
        onOpenChange(false);
        onSaved();
      } else {
        toast.error(`${failed.length} item(s) falharam. Tente novamente.`);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-blue-500" />
            Lançar fatura
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Detalhe os itens da fatura — cada um vira uma transação separada.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 overflow-y-auto flex-1 pr-1">
          {/* Data da fatura */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-muted-foreground">
              Data de vencimento / pagamento
            </label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          {/* Itens */}
          <div className="flex flex-col gap-3">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-xl border p-3 flex flex-col gap-3 bg-muted/20"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Item {idx + 1}
                  </span>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                      aria-label="Remover item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Categoria */}
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">
                    Categoria
                  </label>
                  <CategoryPicker
                    type="expense"
                    selected={item.categoryId}
                    onSelect={(cat) =>
                      updateItem(item.id, { categoryId: cat.id, category: cat })
                    }
                  />
                </div>

                {/* Descrição + Valor */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-xs text-muted-foreground">
                      Descrição (opcional)
                    </label>
                    <Input
                      placeholder="Ex: Uber, iFood…"
                      value={item.description}
                      onChange={(e) =>
                        updateItem(item.id, { description: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-muted-foreground">
                      Valor (R$)
                    </label>
                    <Input
                      inputMode="decimal"
                      placeholder="0,00"
                      value={item.amount}
                      onChange={(e) =>
                        updateItem(item.id, { amount: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Adicionar item */}
          <Button type="button" variant="outline" onClick={addItem} className="gap-1.5">
            <Plus className="h-4 w-4" />
            Adicionar item
          </Button>
        </div>

        {/* Footer */}
        <div className="border-t pt-4 flex items-center justify-between gap-3 mt-2">
          <div className="text-sm">
            <span className="text-muted-foreground">Total: </span>
            <span className="font-bold text-red-600">R$ {totalBRL}</span>
          </div>
          <Button
            onClick={handleSubmit}
            disabled={!isValid || isPending}
            className="gap-1.5"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Lançando…
              </>
            ) : (
              <>
                <CreditCard className="h-4 w-4" />
                Lançar {items.length} {items.length === 1 ? "item" : "itens"}
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
