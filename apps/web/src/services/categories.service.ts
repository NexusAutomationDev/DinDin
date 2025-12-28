import { api } from "./api";
import type { Category, CategoryType } from "@dindin/shared";

type CreateCategoryInput = {
  name: string;
  emoji: string;
  color: string;
  type: CategoryType;
};

export const categoriesService = {
  async getAll(type?: CategoryType): Promise<Category[]> {
    const query = type ? `?type=${type}` : "";
    return api.get<Category[]>(`/categories${query}`);
  },

  async create(input: CreateCategoryInput): Promise<Category> {
    return api.post<Category>("/categories", input);
  },
};
