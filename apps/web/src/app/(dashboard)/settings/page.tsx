"use client";

import { useState, useEffect, useTransition } from "react";
import { toast } from "sonner";
import { Loader2, LogOut, Trash2, AlertTriangle, HelpCircle } from "lucide-react";
import { resetOnboarding } from "@/app/actions/user";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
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
import { useAuth } from "@/providers";
import { updateUser, requestAccountDeletion, cancelAccountDeletion } from "@/app/actions/user";
import { Avatar } from "@/components/shared/Avatar";

export default function SettingsPage() {
  const { user, isLoading, logout } = useAuth();
  const [isPending, startTransition] = useTransition();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);

  const [name, setName] = useState("");

  useEffect(() => {
    if (user) {
      setName(user.name);
    }
  }, [user]);

  const handleSave = () => {
    startTransition(async () => {
      const result = await updateUser({ name });
      if (result.success) {
        toast.success("Perfil atualizado!");
      } else {
        toast.error(result.error || "Erro ao atualizar perfil");
      }
    });
  };

  const handleLogout = async () => {
    await logout();
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      const result = await requestAccountDeletion();
      if (result.success) {
        toast.success("Conta marcada para exclusao. Voce tem 30 dias para cancelar fazendo login novamente.");
        await logout();
      } else {
        toast.error(result.error || "Erro ao solicitar exclusao");
        setIsDeleting(false);
      }
    } catch {
      toast.error("Erro ao solicitar exclusao da conta");
      setIsDeleting(false);
    }
  };

  const handleCancelDeletion = async () => {
    setIsCanceling(true);
    try {
      const result = await cancelAccountDeletion();
      if (result.success) {
        toast.success("Exclusao da conta cancelada!");
      } else {
        toast.error(result.error || "Erro ao cancelar exclusao");
      }
    } catch {
      toast.error("Erro ao cancelar exclusao da conta");
    } finally {
      setIsCanceling(false);
    }
  };

  const hasChanges = user && name !== user.name;
  const isScheduledForDeletion = !!user?.scheduledDeletionAt;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Configuracoes</h1>
          <p className="text-muted-foreground">Gerencie seu perfil</p>
        </div>
        <Card>
          <CardContent className="p-6 space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-10 w-32" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Configuracoes</h1>
        <p className="text-muted-foreground">Gerencie seu perfil</p>
      </div>

      {/* Aviso de conta marcada para exclusao */}
      {isScheduledForDeletion && (
        <Card className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium text-yellow-800 dark:text-yellow-200">
                  Sua conta esta marcada para exclusao
                </p>
                <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                  Sua conta sera excluida permanentemente em{" "}
                  {new Date(user.scheduledDeletionAt!).toLocaleDateString("pt-BR")}.
                  Faca login novamente ou clique abaixo para cancelar.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={handleCancelDeletion}
                  disabled={isCanceling}
                >
                  {isCanceling ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Cancelando...
                    </>
                  ) : (
                    "Cancelar exclusao"
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Perfil */}
      <Card>
        <CardHeader>
          <CardTitle>Perfil</CardTitle>
          <CardDescription>Suas informacoes pessoais</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Nome */}
          <div>
            <label className="mb-2 block text-sm font-medium">Nome</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome"
              className="max-w-md"
            />
          </div>

          {/* Email (readonly) */}
          <div>
            <label className="mb-2 block text-sm font-medium">Email</label>
            <Input
              value={user?.email || ""}
              disabled
              className="max-w-md bg-muted"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              O email nao pode ser alterado
            </p>
          </div>

          {/* Avatar Preview */}
          <div>
            <label className="mb-2 block text-sm font-medium">Avatar</label>
            <div className="flex items-center gap-3">
              <Avatar name={name || "U"} size="lg" />
              <p className="text-sm text-muted-foreground">
                Seu avatar e gerado automaticamente com as iniciais do nome
              </p>
            </div>
          </div>

          {/* Save Button */}
          <Button
            onClick={handleSave}
            disabled={!hasChanges || isPending}
            className="mt-4"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Salvando...
              </>
            ) : (
              "Salvar alteracoes"
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Ajuda */}
      <Card>
        <CardHeader>
          <CardTitle>Ajuda</CardTitle>
          <CardDescription>Precisa de ajuda?</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            onClick={async () => {
              const result = await resetOnboarding();
              if (result.success) {
                toast.success("Recarregue a pagina pra ver o tutorial!");
              } else {
                toast.error(result.error || "Erro ao resetar tutorial");
              }
            }}
            className="gap-2"
          >
            <HelpCircle className="h-4 w-4" />
            Ver tutorial novamente
          </Button>
        </CardContent>
      </Card>

      {/* Conta */}
      <Card>
        <CardHeader>
          <CardTitle>Conta</CardTitle>
          <CardDescription>Opcoes da sua conta</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="destructive"
            onClick={handleLogout}
            className="gap-2"
          >
            <LogOut className="h-4 w-4" />
            Sair da conta
          </Button>
        </CardContent>
      </Card>

      {/* Zona de Perigo */}
      <Card className="border-red-200 dark:border-red-900">
        <CardHeader>
          <CardTitle className="text-red-600 dark:text-red-400">Zona de perigo</CardTitle>
          <CardDescription>Acoes irreversiveis</CardDescription>
        </CardHeader>
        <CardContent>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="gap-2 border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950"
                disabled={isScheduledForDeletion}
              >
                <Trash2 className="h-4 w-4" />
                Deletar conta
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Tem certeza que deseja deletar sua conta?</AlertDialogTitle>
                <AlertDialogDescription className="space-y-2">
                  <p>
                    Sua conta sera marcada para exclusao e deletada permanentemente apos <strong>30 dias</strong>.
                  </p>
                  <p>
                    Durante esse periodo, voce pode cancelar a exclusao fazendo login novamente ou clicando em &quot;Cancelar exclusao&quot; nas configuracoes.
                  </p>
                  <p className="text-red-500 font-medium">
                    Apos 30 dias, todos os seus dados serao apagados permanentemente.
                  </p>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteAccount}
                  disabled={isDeleting}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {isDeleting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Deletando...
                    </>
                  ) : (
                    "Sim, deletar minha conta"
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <p className="mt-2 text-xs text-muted-foreground">
            Voce tera 30 dias para cancelar antes da exclusao permanente
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
