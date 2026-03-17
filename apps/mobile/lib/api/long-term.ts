import { apiClient } from '../utils/api-client';
import type {
  LongTermPlan,
  UpsertLongTermPlanDTO,
  RetirementSimulation,
  FinancialIndependenceSimulation,
  CompoundInterestProjection,
  CompoundInterestDTO,
} from '@dindin/shared';

export async function getLongTermPlan(): Promise<LongTermPlan> {
  const res = await apiClient.get<LongTermPlan>('/long-term/plan');
  return res.data;
}

export async function upsertLongTermPlan(dto: UpsertLongTermPlanDTO): Promise<LongTermPlan> {
  const res = await apiClient.put<LongTermPlan>('/long-term/plan', dto);
  return res.data;
}

export async function getRetirementSimulation(): Promise<RetirementSimulation> {
  const res = await apiClient.get<RetirementSimulation>('/long-term/retirement');
  return res.data;
}

export async function getFISimulation(): Promise<FinancialIndependenceSimulation> {
  const res = await apiClient.get<FinancialIndependenceSimulation>('/long-term/financial-independence');
  return res.data;
}

export async function calcCompoundInterest(dto: CompoundInterestDTO): Promise<CompoundInterestProjection> {
  const res = await apiClient.post<CompoundInterestProjection>('/long-term/compound-interest', dto);
  return res.data;
}
