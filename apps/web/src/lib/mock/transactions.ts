import type { Transaction } from "@dindin/shared";
import { getCategoryById } from "./categories";

// Helper para gerar data
const today = new Date();
const formatDate = (d: Date) => d.toISOString().split("T")[0];
const daysAgo = (n: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() - n);
  return formatDate(d);
};

export const transactions: Transaction[] = [
  // Hoje
  {
    id: "1",
    type: "expense",
    amount: 3500, // R$ 35,00
    description: "Almoco no trabalho",
    categoryId: "1",
    category: getCategoryById("1"),
    date: formatDate(today),
    createdAt: new Date(),
  },
  {
    id: "2",
    type: "expense",
    amount: 1200, // R$ 12,00
    description: "Uber pro trabalho",
    categoryId: "2",
    category: getCategoryById("2"),
    date: formatDate(today),
    createdAt: new Date(),
  },
  // Ontem
  {
    id: "3",
    type: "expense",
    amount: 8990, // R$ 89,90
    description: "Jogo novo na Steam",
    categoryId: "3",
    category: getCategoryById("3"),
    date: daysAgo(1),
    createdAt: new Date(),
  },
  {
    id: "4",
    type: "expense",
    amount: 2500,
    description: "Cafe da manha",
    categoryId: "1",
    category: getCategoryById("1"),
    date: daysAgo(1),
    createdAt: new Date(),
  },
  // 2 dias atras
  {
    id: "5",
    type: "income",
    amount: 350000, // R$ 3.500,00
    description: "Salario",
    categoryId: "9",
    category: getCategoryById("9"),
    date: daysAgo(2),
    createdAt: new Date(),
  },
  // 3 dias atras
  {
    id: "6",
    type: "expense",
    amount: 15000, // R$ 150,00
    description: "Mercado da semana",
    categoryId: "1",
    category: getCategoryById("1"),
    date: daysAgo(3),
    createdAt: new Date(),
  },
  {
    id: "7",
    type: "expense",
    amount: 4500,
    description: "Cinema com amigos",
    categoryId: "3",
    category: getCategoryById("3"),
    date: daysAgo(3),
    createdAt: new Date(),
  },
  // 5 dias atras
  {
    id: "8",
    type: "income",
    amount: 80000, // R$ 800,00
    description: "Freela de design",
    categoryId: "10",
    category: getCategoryById("10"),
    date: daysAgo(5),
    createdAt: new Date(),
  },
  // 7 dias atras
  {
    id: "9",
    type: "expense",
    amount: 25000,
    description: "Conta de luz",
    categoryId: "6",
    category: getCategoryById("6"),
    date: daysAgo(7),
    createdAt: new Date(),
  },
  {
    id: "10",
    type: "expense",
    amount: 9900,
    description: "Netflix + Spotify",
    categoryId: "3",
    category: getCategoryById("3"),
    date: daysAgo(7),
    createdAt: new Date(),
  },
  // 10 dias atras
  {
    id: "11",
    type: "expense",
    amount: 18000,
    description: "Farmacia",
    categoryId: "4",
    category: getCategoryById("4"),
    date: daysAgo(10),
    createdAt: new Date(),
  },
  // 15 dias atras
  {
    id: "12",
    type: "expense",
    amount: 12000,
    description: "Gasolina",
    categoryId: "2",
    category: getCategoryById("2"),
    date: daysAgo(15),
    createdAt: new Date(),
  },
  {
    id: "13",
    type: "income",
    amount: 50000, // R$ 500,00
    description: "Presente de aniversario",
    categoryId: "11",
    category: getCategoryById("11"),
    date: daysAgo(15),
    createdAt: new Date(),
  },
];

// Funcoes helper
export function getTransactionsByDate(date: string): Transaction[] {
  return transactions.filter((t) => t.date === date);
}

export function getTransactionsByMonth(month: string): Transaction[] {
  return transactions.filter((t) => t.date.startsWith(month));
}

export function getTodayTransactions(): Transaction[] {
  return getTransactionsByDate(formatDate(today));
}

export function getRecentTransactions(limit = 5): Transaction[] {
  return [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, limit);
}
