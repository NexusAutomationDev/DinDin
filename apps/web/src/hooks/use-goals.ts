"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { goalsService } from "@/services";
import type { CreateGoalDTO } from "@dindin/shared";

export function useGoals() {
  return useQuery({
    queryKey: ["goals"],
    queryFn: () => goalsService.getAll(),
  });
}

export function useGoal(id: string) {
  return useQuery({
    queryKey: ["goal", id],
    queryFn: () => goalsService.getById(id),
    enabled: !!id,
  });
}

export function useCreateGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateGoalDTO) => goalsService.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
    },
  });
}

export function useUpdateGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<CreateGoalDTO> & { currentAmount?: number; isCompleted?: boolean };
    }) => goalsService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
    },
  });
}

export function useDeleteGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => goalsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
    },
  });
}
