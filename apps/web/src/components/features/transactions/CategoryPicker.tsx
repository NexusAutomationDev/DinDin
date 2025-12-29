"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategories } from "@/app/actions/categories";
import type { TransactionType, Category } from "@dindin/shared";

interface CategoryPickerProps {
  type: TransactionType;
  selected: string | null;
  onSelect: (category: Category) => void;
}

export function CategoryPicker({ type, selected, onSelect }: CategoryPickerProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: fetch categories when type changes
    setIsLoading(true);
    getCategories(type).then((result) => {
      if (result.success && result.data) {
        setCategories(result.data);
      }
      setIsLoading(false);
    });
  }, [type]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-4 gap-2">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} className="flex flex-col items-center gap-1 p-3">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-3 w-12" />
          </div>
        ))}
      </div>
    );
  }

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
