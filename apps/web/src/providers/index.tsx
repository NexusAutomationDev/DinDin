"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "next-themes";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { AuthProvider } from "./auth-provider";
import { OfflineProvider } from "@/contexts/OfflineContext";
import { OfflineIndicator } from "@/components/shared/OfflineIndicator";
import { Toaster } from "sonner";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <NuqsAdapter>
        <AuthProvider>
          <OfflineProvider>
            {children}
            <OfflineIndicator />
            <Toaster position="top-center" richColors />
          </OfflineProvider>
        </AuthProvider>
      </NuqsAdapter>
    </ThemeProvider>
  );
}

export { useAuth } from "./auth-provider";
