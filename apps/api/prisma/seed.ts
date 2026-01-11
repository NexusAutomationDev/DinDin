import { PrismaClient } from ".prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import "dotenv/config";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool, { schema: "public" });
const prisma = new PrismaClient({ adapter });

const defaultBadges = [
  {
    id: "badge-1",
    code: "first_transaction",
    name: "Primeiro Passo",
    description: "Registrou sua primeira transação",
    emoji: "🎯",
  },
  {
    id: "badge-2",
    code: "streak_7",
    name: "Consistente",
    description: "Manteve um streak de 7 dias",
    emoji: "🔥",
  },
  {
    id: "badge-3",
    code: "streak_30",
    name: "Dedicado",
    description: "Manteve um streak de 30 dias",
    emoji: "⭐",
  },
  {
    id: "badge-4",
    code: "streak_100",
    name: "Lenda",
    description: "Manteve um streak de 100 dias",
    emoji: "👑",
  },
  {
    id: "badge-5",
    code: "saver",
    name: "Economizador",
    description: "Terminou um mês com saldo positivo",
    emoji: "💰",
  },
  {
    id: "badge-6",
    code: "goal_completed",
    name: "Meta Cumprida",
    description: "Completou sua primeira meta",
    emoji: "🏆",
  },
  {
    id: "badge-7",
    code: "organizer",
    name: "Organizador",
    description: "Registrou 50 transações",
    emoji: "📊",
  },
  {
    id: "badge-8",
    code: "veteran",
    name: "Veterano",
    description: "Usando o app há 6 meses",
    emoji: "🎖️",
  },
];

const defaultCategories = [
  // Gastos (expense)
  { id: "cat-expense-1", name: "Alimentação", emoji: "🍔", color: "#FF6B6B", type: "expense" as const, isDefault: true },
  { id: "cat-expense-2", name: "Transporte", emoji: "🚗", color: "#4ECDC4", type: "expense" as const, isDefault: true },
  { id: "cat-expense-3", name: "Lazer", emoji: "🎮", color: "#9B59B6", type: "expense" as const, isDefault: true },
  { id: "cat-expense-4", name: "Saúde", emoji: "🏥", color: "#E74C3C", type: "expense" as const, isDefault: true },
  { id: "cat-expense-5", name: "Educação", emoji: "📚", color: "#3498DB", type: "expense" as const, isDefault: true },
  { id: "cat-expense-6", name: "Casa", emoji: "🏠", color: "#F39C12", type: "expense" as const, isDefault: true },
  { id: "cat-expense-7", name: "Roupas", emoji: "👕", color: "#1ABC9C", type: "expense" as const, isDefault: true },
  { id: "cat-expense-9", name: "Cartão de Crédito", emoji: "💳", color: "#FF9F43", type: "expense" as const, isDefault: true },
  { id: "cat-expense-8", name: "Outros", emoji: "📦", color: "#95A5A6", type: "expense" as const, isDefault: true },
  // Entradas (income)
  { id: "cat-income-1", name: "Salário", emoji: "💰", color: "#27AE60", type: "income" as const, isDefault: true },
  { id: "cat-income-2", name: "Freelance", emoji: "💼", color: "#2ECC71", type: "income" as const, isDefault: true },
  { id: "cat-income-3", name: "Presente", emoji: "🎁", color: "#E91E63", type: "income" as const, isDefault: true },
  { id: "cat-income-4", name: "Investimento", emoji: "📈", color: "#00BCD4", type: "income" as const, isDefault: true },
  { id: "cat-income-5", name: "Outros", emoji: "💵", color: "#8BC34A", type: "income" as const, isDefault: true },
];

async function main() {
  console.log("Seeding database...");

  // Seed badges
  for (const badge of defaultBadges) {
    await prisma.badge.upsert({
      where: { id: badge.id },
      update: { name: badge.name, description: badge.description, emoji: badge.emoji },
      create: badge,
    });
  }
  console.log(`Created ${defaultBadges.length} badges`);

  // Seed categories
  for (const category of defaultCategories) {
    await prisma.category.upsert({
      where: { id: category.id },
      update: { name: category.name, emoji: category.emoji },
      create: category,
    });
  }
  console.log(`Created ${defaultCategories.length} default categories`);

  console.log("Seeding completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
