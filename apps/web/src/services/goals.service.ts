import { api } from "./api";
import type { Goal, CreateGoalDTO } from "@dindin/shared";

type UpdateGoalInput = Partial<CreateGoalDTO> & {
  currentAmount?: number;
  isCompleted?: boolean;
};

export const goalsService = {
  async getAll(): Promise<Goal[]> {
    return api.get<Goal[]>("/goals");
  },

  async getById(id: string): Promise<Goal> {
    return api.get<Goal>(`/goals/${id}`);
  },

  async create(input: CreateGoalDTO): Promise<Goal> {
    return api.post<Goal>("/goals", input);
  },

  async update(id: string, input: UpdateGoalInput): Promise<Goal> {
    return api.patch<Goal>(`/goals/${id}`, input);
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/goals/${id}`);
  },
};
