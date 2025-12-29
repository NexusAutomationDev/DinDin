"use client";

import { useState, useEffect, useTransition } from "react";
import { toast } from "sonner";
import { Loader2, LogOut } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/providers";
import { updateUser } from "@/app/actions/user";
import { Avatar } from "@/components/shared/Avatar";

export default function SettingsPage() {
  const { user, isLoading, logout } = useAuth();
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState("");

  useEffect(() => {
    if (user) {
      setName(user.name); // eslint-disable-line react-hooks/set-state-in-effect -- sync form with user data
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

  const hasChanges = user && name !== user.name;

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
          <p className="mt-2 text-xs text-muted-foreground">
            Voce sera desconectado e o token sera invalidado
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
