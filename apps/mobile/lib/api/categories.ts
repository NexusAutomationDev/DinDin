import { apiClient } from '../utils/api-client';
import type { Category, TransactionType } from '@dindin/shared';

export async function getCategories(type?: TransactionType): Promise<Category[]> {
  const url = type ? `/categories?type=${type}` : '/categories';
  const response = await apiClient.get<Category[]>(url);
  return response.data;
}
