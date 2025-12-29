import { api } from "./api";
import type {
  RecurringTransaction,
  CreateRecurringTransactionDTO,
  UpdateRecurringTransactionDTO,
} from "@dindin/shared";

type RecurringResponse = {
  data: RecurringTransaction[];
  total: number;
};

export const recurringTransactionsService = {
  async getAll(): Promise<RecurringResponse> {
    return api.get<RecurringResponse>("/recurring-transactions");
  },

  async getById(id: string): Promise<RecurringTransaction> {
    return api.get<RecurringTransaction>(`/recurring-transactions/${id}`);
  },

  async create(
    input: CreateRecurringTransactionDTO
  ): Promise<RecurringTransaction> {
    return api.post<RecurringTransaction>("/recurring-transactions", input);
  },

  async update(
    id: string,
    input: UpdateRecurringTransactionDTO
  ): Promise<RecurringTransaction> {
    return api.put<RecurringTransaction>(`/recurring-transactions/${id}`, input);
  },

  async pause(id: string): Promise<RecurringTransaction> {
    return api.patch<RecurringTransaction>(
      `/recurring-transactions/${id}/pause`,
      {}
    );
  },

  async resume(id: string): Promise<RecurringTransaction> {
    return api.patch<RecurringTransaction>(
      `/recurring-transactions/${id}/resume`,
      {}
    );
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/recurring-transactions/${id}`);
  },
};
