"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { userService } from "@/services";

export function useUser() {
  return useQuery({
    queryKey: ["user"],
    queryFn: () => userService.getMe(),
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { name?: string; avatarEmoji?: string }) =>
      userService.update(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });
}

export function useStreak() {
  return useQuery({
    queryKey: ["streak"],
    queryFn: () => userService.getStreak(),
  });
}
