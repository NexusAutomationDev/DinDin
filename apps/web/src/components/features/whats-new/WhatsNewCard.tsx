import type { ReleaseFeature } from "@/data/releases";

interface WhatsNewCardProps {
  feature: ReleaseFeature;
}

export function WhatsNewCard({ feature }: WhatsNewCardProps) {
  return (
    <div className="flex gap-3 rounded-lg border bg-card p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xl">
        {feature.emoji}
      </div>
      <div className="flex flex-col gap-1">
        <h4 className="font-medium leading-tight">{feature.title}</h4>
        <p className="text-sm text-muted-foreground">{feature.description}</p>
      </div>
    </div>
  );
}
