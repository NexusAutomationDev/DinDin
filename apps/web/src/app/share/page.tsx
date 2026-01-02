"use client";

import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export default function SharePage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const title = searchParams.get("title") || "";
    const text = searchParams.get("text") || "";
    const url = searchParams.get("url") || "";

    // Combine shared content into description
    const description = [title, text, url].filter(Boolean).join(" - ");

    // Try to extract a number from the shared content (possible amount)
    const amountMatch = (title + text).match(/R?\$?\s*(\d+[.,]?\d*)/);
    const amount = amountMatch ? amountMatch[1].replace(",", ".") : "";

    // Redirect to transactions page with pre-filled data
    const params = new URLSearchParams();
    params.set("new", "expense");
    if (description) params.set("description", description);
    if (amount) params.set("amount", amount);

    router.replace(`/transactions?${params.toString()}`);
  }, [searchParams, router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-muted-foreground">Processando...</p>
      </div>
    </div>
  );
}
