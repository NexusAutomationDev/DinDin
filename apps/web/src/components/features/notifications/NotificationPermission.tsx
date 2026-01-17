"use client";

import { useState, useEffect } from "react";
import { Bell, X } from "lucide-react";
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

    // Show prompt if permission is default and user hasn't dismissed
    if (permission === "default" && !dismissed) {
      // Delay showing the prompt
      const timer = setTimeout(() => setShowPrompt(true), 3000);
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
    localStorage.setItem("notification-prompt-dismissed", "true");
    setShowPrompt(false);
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md animate-in slide-in-from-bottom-4 duration-300">
      <div className="rounded-lg border bg-card p-4 shadow-lg">
        <div className="flex items-start gap-3">
          <div className="rounded-full bg-primary/10 p-2">
            <Bell className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold">Ativar notificações?</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Receba lembretes para registrar seus gastos e alertas de metas.
            </p>
            <div className="mt-3 flex gap-2">
              <Button size="sm" onClick={handleEnable} disabled={isLoading}>
                {isLoading ? "Ativando..." : "Ativar"}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleDismiss}
                disabled={isLoading}
              >
                Agora não
              </Button>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
