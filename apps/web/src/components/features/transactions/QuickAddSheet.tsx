"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CategoryPicker } from "./CategoryPicker";
import { AmountInput } from "./AmountInput";
import type { TransactionType, Category } from "@dindin/shared";

interface QuickAddSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: TransactionType;
  onSave: (data: { amount: number; categoryId: string; description: string }) => void;
}

export function QuickAddSheet({
  open,
  onOpenChange,
  type,
  onSave,
}: QuickAddSheetProps) {
  const [amount, setAmount] = useState(0);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [description, setDescription] = useState("");

  const handleCategorySelect = (category: Category) => {
    setCategoryId(category.id);
  };

  const handleSubmit = () => {
    if (amount > 0 && categoryId) {
      onSave({ amount, categoryId, description });
      // Reset form
      setAmount(0);
      setCategoryId(null);
      setDescription("");
    }
  };

  const isValid = amount > 0 && categoryId;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {type === "expense" ? (
              <>
                <span className="text-red-500">➖</span>
                Registrar gasto
              </>
            ) : (
              <>
                <span className="text-green-500">➕</span>
                Registrar entrada
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-5 pt-2">
          {/* Valor */}
          <div>
            <label className="mb-2 block text-sm font-medium text-muted-foreground">
              Quanto?
            </label>
            <AmountInput type={type} value={amount} onChange={setAmount} />
          </div>

          {/* Categoria */}
          <div>
            <label className="mb-2 block text-sm font-medium text-muted-foreground">
              Categoria
            </label>
            <CategoryPicker
              type={type}
              selected={categoryId}
              onSelect={handleCategorySelect}
            />
          </div>

          {/* Descricao */}
          <div>
            <label className="mb-2 block text-sm font-medium text-muted-foreground">
              Descricao (opcional)
            </label>
            <Input
              placeholder={type === "expense" ? "Ex: Almoco" : "Ex: Salario"}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Botao */}
          <Button
            onClick={handleSubmit}
            disabled={!isValid}
            className="w-full"
          >
            {type === "expense" ? "Registrar gasto" : "Registrar entrada"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
