import { Trophy } from "lucide-react";
import { BadgeList } from "@/components/features/badges";
import { getMyBadges } from "@/app/actions/badges";

export const metadata = {
  title: "Conquistas | DinDin",
  description: "Veja suas conquistas e badges desbloqueados",
};

export default async function BadgesPage() {
  const result = await getMyBadges();

  if (!result.success || !result.data) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center text-muted-foreground">
          Erro ao carregar conquistas
        </div>
      </div>
    );
  }

  const badges = result.data;

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-8 flex items-center gap-3">
        <div className="rounded-full bg-gradient-to-r from-orange-500 to-red-500 p-2">
          <Trophy className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Conquistas</h1>
          <p className="text-sm text-muted-foreground">
            Complete desafios e desbloqueie badges
          </p>
        </div>
      </div>

      {/* Badge list */}
      <BadgeList badges={badges} />
    </div>
  );
}
