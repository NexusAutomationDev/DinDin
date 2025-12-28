"use client";

import { useQuery } from "@tanstack/react-query";
import { summaryService } from "@/services";

export function useDailySummary(date?: string) {
  return useQuery({
    queryKey: ["summary", "daily", date],
    queryFn: () => summaryService.getDaily(date),
  });
}

export function useMonthlySummary(month?: string) {
  return useQuery({
    queryKey: ["summary", "monthly", month],
    queryFn: () => summaryService.getMonthly(month),
  });
}

export function useBalance() {
  return useQuery({
    queryKey: ["balance"],
    queryFn: () => summaryService.getBalance(),
  });
}
