"use client";

import { useState, useEffect } from "react";
import { Bell, Clock } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getNotificationPreferences,
  updateNotificationPreferences,
} from "@/app/actions/notifications";
import {
  isNotificationSupported,
  getNotificationPermissionStatus,
  requestNotificationPermission,
} from "@/lib/firebase-messaging";
import { registerDevice } from "@/app/actions/notifications";
import type { NotificationPreference } from "@dindin/shared";

export function NotificationSettings() {
  const [prefs, setPrefs] = useState<NotificationPreference | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => {
    // Initialize with current permission status
    if (typeof window !== "undefined" && isNotificationSupported()) {
      return getNotificationPermissionStatus() === "granted";
    }
    return false;
  });

  useEffect(() => {
    // Load preferences
    getNotificationPreferences().then((result) => {
      if (result.success && result.data) {
        setPrefs(result.data);
      }
      setIsLoading(false);
    });
  }, []);

  const handleEnableNotifications = async () => {
    try {
      const token = await requestNotificationPermission();
      if (token) {
        await registerDevice(token, "web");
        setNotificationsEnabled(true);
        toast.success("Notificações ativadas!");
      } else {
        toast.error("Não foi possível ativar notificações");
      }
    } catch {
      toast.error("Erro ao ativar notificações");
    }
  };

  const updatePref = async (key: keyof NotificationPreference, value: boolean | string) => {
    if (!prefs) return;

    setIsUpdating(true);
    const result = await updateNotificationPreferences({ [key]: value });

    if (result.success && result.data) {
      setPrefs(result.data);
      toast.success("Preferência atualizada!");
    } else {
      toast.error("Erro ao atualizar preferência");
    }
    setIsUpdating(false);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Notificações</CardTitle>
          <CardDescription>Configure seus alertas</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </CardContent>
      </Card>
    );
  }

  const supported = isNotificationSupported();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Notificações
        </CardTitle>
        <CardDescription>Configure seus alertas e lembretes</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!supported ? (
          <p className="text-sm text-muted-foreground">
            Seu navegador não suporta notificações push.
          </p>
        ) : !notificationsEnabled ? (
          <div className="rounded-lg border border-dashed p-4 text-center">
            <Bell className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm font-medium">Notificações desativadas</p>
            <p className="text-xs text-muted-foreground mt-1">
              Ative para receber lembretes e alertas
            </p>
            <button
              onClick={handleEnableNotifications}
              className="mt-3 text-sm text-primary hover:underline"
            >
              Ativar notificações
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Lembrete diário */}
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="font-medium">Lembrete diário</p>
                <p className="text-xs text-muted-foreground">
                  Lembre de registrar seus gastos
                </p>
              </div>
              <Switch
                checked={prefs?.dailyReminder ?? false}
                onCheckedChange={(checked) => updatePref("dailyReminder", checked)}
                disabled={isUpdating}
              />
            </div>

            {/* Horário do lembrete */}
            {prefs?.dailyReminder && (
              <div className="flex items-center justify-between rounded-lg border p-3 ml-4">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <p className="text-sm">Horário</p>
                </div>
                <Select
                  value={prefs.dailyReminderTime}
                  onValueChange={(value) => updatePref("dailyReminderTime", value)}
                  disabled={isUpdating}
                >
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 24 }, (_, i) => {
                      const hour = i.toString().padStart(2, "0");
                      return (
                        <SelectItem key={hour} value={`${hour}:00`}>
                          {hour}:00
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Alerta de metas */}
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="font-medium">Alertas de metas</p>
                <p className="text-xs text-muted-foreground">
                  Avise quando atingir uma meta
                </p>
              </div>
              <Switch
                checked={prefs?.goalAlerts ?? false}
                onCheckedChange={(checked) => updatePref("goalAlerts", checked)}
                disabled={isUpdating}
              />
            </div>

            {/* Alerta de streak */}
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="font-medium">Alerta de sequência</p>
                <p className="text-xs text-muted-foreground">
                  Avise quando sua sequência estiver em risco
                </p>
              </div>
              <Switch
                checked={prefs?.streakAlerts ?? false}
                onCheckedChange={(checked) => updatePref("streakAlerts", checked)}
                disabled={isUpdating}
              />
            </div>

            {/* Relatório semanal */}
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="font-medium">Relatório semanal</p>
                <p className="text-xs text-muted-foreground">
                  Resumo dos seus gastos toda semana
                </p>
              </div>
              <Switch
                checked={prefs?.weeklyReport ?? false}
                onCheckedChange={(checked) => updatePref("weeklyReport", checked)}
                disabled={isUpdating}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
