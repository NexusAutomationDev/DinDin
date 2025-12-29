"use server";

import { serverApi, ServerApiError } from "@/lib/server-api";
import type { Category, CategoryType } from "@dindin/shared";

type ActionResult<T = void> = {
  success: boolean;
  data?: T;
  error?: string;
};

export async function getCategories(
  type?: CategoryType
): Promise<ActionResult<Category[]>> {
  try {
    const endpoint = type ? `/categories?type=${type}` : "/categories";
    const categories = await serverApi.get<Category[]>(endpoint);
    return { success: true, data: categories };
  } catch (error) {
    if (error instanceof ServerApiError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Erro ao buscar categorias" };
  }
}
