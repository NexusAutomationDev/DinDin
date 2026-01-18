"use client";

import { useState, useEffect } from "react";
import { Bell, X, Sparkles, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  requestNotificationPermission,
  isNotificationSupported,
  getNotificationPermissionStatus,
  onForegroundMessage,
} from "@/lib/firebase-messaging";
import { registerDevice } from "@/app/actions/notifications";
import { toast } from "sonner";
import { logger } from "@/lib/logger";

export function NotificationPermission() {
  const [showPrompt, setShowPrompt] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    // Check if we should show the notification prompt
    if (!isNotificationSupported()) return;

    const permission = getNotificationPermissionStatus();
    const dismissed = localStorage.getItem("notification-prompt-dismissed");
    const dismissCount = parseInt(localStorage.getItem("notification-dismiss-count") || "0");
    const lastDismissed = localStorage.getItem("notification-last-dismissed");

    // Não mostra se já foi dispensado 3+ vezes
    if (dismissCount >= 3) return;

    // Se foi dispensado recentemente (menos de 24h), não mostra
    if (lastDismissed) {
      const daysSinceLastDismiss = (Date.now() - parseInt(lastDismissed)) / (1000 * 60 * 60 * 24);
      if (daysSinceLastDismiss < 1) return;
    }

    // Show prompt if permission is default and user hasn't dismissed permanently
    if (permission === "default" && !dismissed) {
      // Delay de 5s para não ser intrusivo
      const timer = setTimeout(() => setShowPrompt(true), 5000);
      return () => clearTimeout(timer);
    }

    // Set up foreground message handler if already granted
    if (permission === "granted") {
      const unsubscribe = onForegroundMessage((payload) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const data = payload as any;
        if (data?.notification) {
          toast(data.notification.title, {
            description: data.notification.body,
          });
        }
      });
      return unsubscribe;
    }
  }, [mounted]);

  const handleEnable = async () => {
    setIsLoading(true);
    try {
      const token = await requestNotificationPermission();

      if (token) {
        // Register token with backend
        await registerDevice(token, "web");
        toast.success("Notificações ativadas!");

        // Set up foreground message handler
        onForegroundMessage((payload) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const data = payload as any;
          if (data?.notification) {
            toast(data.notification.title, {
              description: data.notification.body,
            });
          }
        });
      } else {
        toast.error("Não foi possível ativar notificações");
      }
    } catch (error) {
      logger.error("Error enabling notifications:", error);
      toast.error("Erro ao ativar notificações");
    } finally {
      setIsLoading(false);
      setShowPrompt(false);
    }
  };

  const handleDismiss = () => {
    const dismissCount = parseInt(localStorage.getItem("notification-dismiss-count") || "0");
    localStorage.setItem("notification-dismiss-count", String(dismissCount + 1));
    localStorage.setItem("notification-last-dismissed", String(Date.now()));
    setShowPrompt(false);
  };

  const handleNeverShow = () => {
    localStorage.setItem("notification-prompt-dismissed", "true");
    setShowPrompt(false);
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md animate-in slide-in-from-bottom-5 fade-in duration-500 md:bottom-6 md:left-auto md:right-6">
      <div className="group relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-card via-card to-primary/5 p-4 shadow-2xl backdrop-blur-sm transition-all hover:border-primary/30 hover:shadow-primary/10 md:p-5">
        {/* Brilho animado no fundo - escondido no mobile para não bugar */}
        <div className="pointer-events-none absolute -right-12 -top-12 hidden h-24 w-24 rounded-full bg-primary/10 blur-2xl transition-all group-hover:scale-150 md:block" />

        <div className="relative">
          <button
            onClick={handleDismiss}
            className="absolute -right-1 -top-1 rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex gap-3 md:gap-4">
            {/* Ícone animado */}
            <div className="relative flex h-10 w-10 flex-shrink-0 items-center justify-center md:h-12 md:w-12">
              <div className="absolute h-10 w-10 animate-ping rounded-full bg-primary/20 md:h-12 md:w-12" />
              <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/80 shadow-lg shadow-primary/20 md:h-12 md:w-12">
                <Bell className="bell-ring h-5 w-5 text-primary-foreground md:h-6 md:w-6" />
              </div>
            </div>

            <div className="flex-1 space-y-2 md:space-y-3">
              {/* Título com emoji */}
              <div>
                <h3 className="flex items-center gap-1.5 text-sm font-bold md:gap-2 md:text-base">
                  <span>Nunca esqueça de registrar!</span>
                  <Sparkles className="h-3.5 w-3.5 text-primary md:h-4 md:w-4" />
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground md:mt-1.5 md:text-sm">
                  Ative as notificações e receba lembretes diários para registrar seus gastos.
                  Assim você mantém suas finanças sempre em dia! 📊
                </p>
              </div>

              {/* Benefícios - escondidos no mobile para economizar espaço */}
              <div className="hidden flex-col gap-1.5 text-xs md:flex">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Lembretes personalizados no melhor horário</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Bell className="h-3.5 w-3.5 text-blue-500" />
                  <span>Alertas quando suas metas estiverem próximas</span>
                </div>
              </div>

              {/* Botões */}
              <div className="flex flex-wrap gap-2 pt-1">
                <Button
                  onClick={handleEnable}
                  disabled={isLoading}
                  className="flex-1 shadow-sm"
                  size="sm"
                >
                  {isLoading ? (
                    <>
                      <span className="mr-2 h-3 w-3 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                      Ativando...
                    </>
                  ) : (
                    <>
                      <Bell className="mr-1.5 h-3.5 w-3.5" />
                      Ativar agora
                    </>
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDismiss}
                  disabled={isLoading}
                  className="hover:bg-muted/50"
                >
                  Depois
                </Button>
              </div>

              {/* Link discreto para nunca mostrar */}
              <button
                onClick={handleNeverShow}
                className="text-[10px] text-muted-foreground/60 underline-offset-2 transition-all hover:text-muted-foreground hover:underline"
                disabled={isLoading}
              >
                Não mostrar novamente
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
