"use client";

import { cn } from "@/lib/utils";
import { expenseCategories, incomeCategories } from "@/lib/mock";
import type { TransactionType, Category } from "@dindin/shared";

interface CategoryPickerProps {
  type: TransactionType;
  selected: string | null;
  onSelect: (category: Category) => void;
}

export function CategoryPicker({ type, selected, onSelect }: CategoryPickerProps) {
  const categories = type === "expense" ? expenseCategories : incomeCategories;

  return (
    <div className="grid grid-cols-4 gap-2">
      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          onClick={() => onSelect(category)}
          className={cn(
            "flex flex-col items-center gap-1 rounded-xl p-3 transition-all",
            selected === category.id
              ? "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2"
              : "bg-muted hover:bg-muted/80"
          )}
        >
          <span className="text-2xl">{category.emoji}</span>
          <span className="text-xs font-medium truncate w-full text-center">
            {category.name}
          </span>
        </button>
      ))}
    </div>
  );
}
