"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Loader2, Link2, Unlink, AlertCircle, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { signInWithGoogle } from "@/lib/firebase";
import { linkAccount } from "@/app/actions/user";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { listAccounts, unlinkAccount, type LinkedAccount } from "@/app/actions/user";

const PROVIDER_LABELS: Record<string, string> = {
  "google.com": "Google",
  "apple.com": "Apple",
  "facebook.com": "Facebook",
};

const PROVIDER_ICONS: Record<string, string> = {
  "google.com": "🔵",
  "apple.com": "🍎",
  "facebook.com": "👤",
};

export function ConnectedAccounts() {
  const [isLoading, setIsLoading] = useState(true);
  const [hasPassword, setHasPassword] = useState(false);
  const [accounts, setAccounts] = useState<LinkedAccount[]>([]);
  const [unlinkingProvider, setUnlinkingProvider] = useState<string | null>(null);
  const [linkingProvider, setLinkingProvider] = useState<string | null>(null);

  const loadAccounts = async () => {
    setIsLoading(true);
    try {
      const result = await listAccounts();
      if (result.success && result.data) {
        setHasPassword(result.data.hasPassword);
        setAccounts(result.data.accounts);
      } else {
        toast.error(result.error || "Erro ao carregar contas vinculadas");
      }
    } catch {
      toast.error("Erro ao carregar contas vinculadas");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const handleUnlink = async (provider: string) => {
    setUnlinkingProvider(provider);
    try {
      const result = await unlinkAccount(provider);
      if (result.success) {
        toast.success("Conta desvinculada com sucesso!");
        await loadAccounts();
      } else {
        toast.error(result.error || "Erro ao desvincular conta");
      }
    } catch {
      toast.error("Erro ao desvincular conta");
    } finally {
      setUnlinkingProvider(null);
    }
  };

  const handleLinkGoogle = async () => {
    setLinkingProvider("google.com");
    try {
      const { idToken } = await signInWithGoogle();
      const result = await linkAccount({ provider: "google.com", idToken });

      if (result.success) {
        toast.success("Conta Google vinculada com sucesso!");
        await loadAccounts();
      } else {
        toast.error(result.error || "Erro ao vincular conta");
      }
    } catch (error: any) {
      if (error?.message?.includes("popup-closed")) {
        // Usuário fechou o popup, não mostra erro
        return;
      }
      toast.error("Erro ao vincular conta Google");
    } finally {
      setLinkingProvider(null);
    }
  };

  const canUnlink = hasPassword || accounts.length > 1;
  const isGoogleLinked = accounts.some((acc) => acc.provider === "google.com");

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Contas vinculadas</CardTitle>
          <CardDescription>Gerencie seus métodos de login</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Contas vinculadas</CardTitle>
        <CardDescription>Gerencie seus métodos de login</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Email/Senha */}
        <div className="flex items-center justify-between rounded-lg border p-4">
          <div className="flex items-center gap-3">
            <div className="text-2xl">📧</div>
            <div>
              <p className="font-medium">Email e senha</p>
              <p className="text-sm text-muted-foreground">
                {hasPassword ? "Configurado" : "Não configurado"}
              </p>
            </div>
          </div>
          {hasPassword ? (
            <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
              <Link2 className="h-4 w-4" />
              Ativo
            </div>
          ) : (
            <Button variant="outline" size="sm" disabled>
              Configurar senha
            </Button>
          )}
        </div>

        {/* OAuth Providers */}
        {accounts.length > 0 ? (
          accounts.map((account) => {
            const label = PROVIDER_LABELS[account.provider] || account.provider;
            const icon = PROVIDER_ICONS[account.provider] || "🔗";
            const isUnlinking = unlinkingProvider === account.provider;

            return (
              <div
                key={account.id}
                className="flex items-center justify-between rounded-lg border p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="text-2xl">{icon}</div>
                  <div>
                    <p className="font-medium">{label}</p>
                    <p className="text-sm text-muted-foreground">
                      Vinculado em {new Date(account.createdAt).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                </div>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!canUnlink || isUnlinking}
                      className="gap-2"
                    >
                      {isUnlinking ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Desvinculando...
                        </>
                      ) : (
                        <>
                          <Unlink className="h-4 w-4" />
                          Desvincular
                        </>
                      )}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Desvincular {label}?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Você não poderá mais fazer login com {label}. Você ainda poderá fazer
                        login com {hasPassword ? "email e senha" : "outros métodos"}.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleUnlink(account.provider)}>
                        Sim, desvincular
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            );
          })
        ) : (
          <div className="rounded-lg border border-dashed p-6 text-center">
            <p className="text-sm text-muted-foreground">
              Nenhuma conta OAuth vinculada. Faça login com Google ou Apple para vincular
              automaticamente.
            </p>
          </div>
        )}

        {/* Aviso se não puder desvincular */}
        {!canUnlink && accounts.length > 0 && (
          <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 dark:bg-amber-950/20">
            <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5" />
            <p className="text-sm text-amber-800 dark:text-amber-200">
              Configure uma senha para poder desvincular contas OAuth. Você precisa ter pelo
              menos um método de login ativo.
            </p>
          </div>
        )}

        {/* Vincular novas contas */}
        <div className="border-t pt-4">
          <h3 className="mb-3 text-sm font-medium">Vincular nova conta</h3>
          <div className="flex flex-wrap gap-2">
            {!isGoogleLinked && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleLinkGoogle}
                disabled={linkingProvider === "google.com"}
                className="gap-2"
              >
                {linkingProvider === "google.com" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Vinculando...
                  </>
                ) : (
                  <>
                    <span className="text-base">🔵</span>
                    <Plus className="h-3.5 w-3.5" />
                    Vincular Google
                  </>
                )}
              </Button>
            )}

            {/* Apple - Em breve */}
            <Button
              variant="outline"
              size="sm"
              disabled
              className="gap-2 opacity-50"
              title="Em breve"
            >
              <span className="text-base">🍎</span>
              <Plus className="h-3.5 w-3.5" />
              Apple (em breve)
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Vincule outras contas para ter mais opções de login
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
