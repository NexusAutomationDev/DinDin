// Re-export types from Prisma client
export type {
  User,
  Category,
  Transaction,
  Goal,
  RefreshToken,
  CategoryType,
  TransactionType,
  GoalType,
} from ".prisma/client";

export { Prisma } from ".prisma/client";
