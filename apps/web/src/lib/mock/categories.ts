import type { Category } from "@dindin/shared";

export const categories: Category[] = [
  // Gastos
  { id: "1", name: "Alimentacao", emoji: "🍔", color: "#FF6B6B", type: "expense" },
  { id: "2", name: "Transporte", emoji: "🚗", color: "#4ECDC4", type: "expense" },
  { id: "3", name: "Lazer", emoji: "🎮", color: "#9B59B6", type: "expense" },
  { id: "4", name: "Saude", emoji: "🏥", color: "#E74C3C", type: "expense" },
  { id: "5", name: "Educacao", emoji: "📚", color: "#3498DB", type: "expense" },
  { id: "6", name: "Casa", emoji: "🏠", color: "#F39C12", type: "expense" },
  { id: "7", name: "Roupas", emoji: "👕", color: "#1ABC9C", type: "expense" },
  { id: "8", name: "Outros", emoji: "📱", color: "#95A5A6", type: "expense" },
  // Ganhos
  { id: "9", name: "Salario", emoji: "💰", color: "#27AE60", type: "income" },
  { id: "10", name: "Freelance", emoji: "💼", color: "#2ECC71", type: "income" },
  { id: "11", name: "Presente", emoji: "🎁", color: "#E91E63", type: "income" },
  { id: "12", name: "Investimento", emoji: "📈", color: "#00BCD4", type: "income" },
  { id: "13", name: "Outros", emoji: "💵", color: "#8BC34A", type: "income" },
];

export const expenseCategories = categories.filter((c) => c.type === "expense");
export const incomeCategories = categories.filter((c) => c.type === "income");

export function getCategoryById(id: string): Category | undefined {
  return categories.find((c) => c.id === id);
}
