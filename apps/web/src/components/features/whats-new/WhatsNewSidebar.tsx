"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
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
          <SheetDescription>
            Veja o que ha de novo no DinDin
          </SheetDescription>
        </SheetHeader>

        <div className="-mx-6 flex-1 overflow-y-auto px-6">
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
        </div>
      </SheetContent>
    </Sheet>
  );
}
