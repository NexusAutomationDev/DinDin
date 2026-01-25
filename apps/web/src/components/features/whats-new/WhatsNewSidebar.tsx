"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { releases } from "@/data/releases";
import { WhatsNewCard } from "./WhatsNewCard";

interface WhatsNewSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WhatsNewSidebar({ open, onOpenChange }: WhatsNewSidebarProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + "T00:00:00");
    return date.toLocaleDateString("pt-BR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <span className="text-xl">✨</span>
            Novidades
          </SheetTitle>
        </SheetHeader>

        <Tabs defaultValue="releases" className="flex flex-1 flex-col">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="releases">Atualizacoes</TabsTrigger>
            <TabsTrigger value="mobile">Em Breve</TabsTrigger>
          </TabsList>

          {/* Tab: Atualizacoes */}
          <TabsContent value="releases" className="-mx-6 flex-1 overflow-y-auto px-6">
            <div className="flex flex-col gap-6 pb-6">
              {releases.map((release) => (
                <div key={release.version} className="flex flex-col gap-3">
                  {/* Version Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                        v{release.version}
                      </span>
                      <span className="text-sm font-medium">{release.title}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(release.date)}
                    </span>
                  </div>

                  {/* Features */}
                  <div className="flex flex-col gap-2">
                    {release.features.map((feature, index) => (
                      <WhatsNewCard key={index} feature={feature} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Tab: App Mobile */}
          <TabsContent value="mobile" className="-mx-6 flex-1 overflow-y-auto px-6">
            <div className="flex flex-col gap-4 pb-6">
              {/* Status */}
              <div className="rounded-lg border bg-amber-50 p-4 dark:bg-amber-950/20">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xl">🚧</span>
                  <span className="font-semibold text-amber-700 dark:text-amber-400">Em Construcao</span>
                </div>
                <p className="text-sm text-amber-700/80 dark:text-amber-400/80">
                  O app mobile do DinDin esta sendo desenvolvido e em breve estara disponivel!
                </p>
              </div>

              {/* Features planned */}
              <div className="space-y-3">
                <h4 className="font-medium text-sm text-muted-foreground">O que vem por ai:</h4>

                <WhatsNewCard feature={{
                  emoji: "📱",
                  title: "App nativo",
                  description: "Versao para iOS e Android com React Native"
                }} />

                <WhatsNewCard feature={{
                  emoji: "🔔",
                  title: "Notificacoes push",
                  description: "Receba lembretes e alertas no celular"
                }} />

                <WhatsNewCard feature={{
                  emoji: "🔐",
                  title: "Login biometrico",
                  description: "Acesso rapido com digital ou Face ID"
                }} />
              </div>

              {/* Progress */}
              <div className="rounded-lg border p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Progresso</span>
                  <span className="text-sm text-muted-foreground">70%</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div className="h-2 rounded-full bg-primary" style={{ width: "70%" }} />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Previsao: Em breve
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}
