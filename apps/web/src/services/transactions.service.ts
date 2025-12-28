import { api } from "./api";
import type { Transaction, CreateTransactionDTO, TransactionType } from "@dindin/shared";

type TransactionsResponse = {
  data: Transaction[];
  total: number;
  page: number;
  totalPages: number;
};

type QueryParams = {
  startDate?: string;
  endDate?: string;
  type?: TransactionType;
  categoryId?: string;
  page?: number;
  limit?: number;
};

type UpdateTransactionInput = Partial<CreateTransactionDTO>;

export const transactionsService = {
  async getAll(params: QueryParams = {}): Promise<TransactionsResponse> {
    const searchParams = new URLSearchParams();

    if (params.startDate) searchParams.set("startDate", params.startDate);
    if (params.endDate) searchParams.set("endDate", params.endDate);
    if (params.type) searchParams.set("type", params.type);
    if (params.categoryId) searchParams.set("categoryId", params.categoryId);
    if (params.page) searchParams.set("page", String(params.page));
    if (params.limit) searchParams.set("limit", String(params.limit));

    const query = searchParams.toString();
    return api.get<TransactionsResponse>(`/transactions${query ? `?${query}` : ""}`);
  },

  async getById(id: string): Promise<Transaction> {
    return api.get<Transaction>(`/transactions/${id}`);
  },

  async create(input: CreateTransactionDTO): Promise<Transaction> {
    return api.post<Transaction>("/transactions", input);
  },

  async update(id: string, input: UpdateTransactionInput): Promise<Transaction> {
    return api.put<Transaction>(`/transactions/${id}`, input);
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/transactions/${id}`);
  },
};
