import { Header } from "@/components/shared/Header";
import { MobileNav } from "@/components/shared/MobileNav";
import { Sidebar } from "@/components/shared/Sidebar";
import { NotificationPermission } from "@/components/features/notifications";
import { OfflineIndicator } from "@/components/shared/OfflineIndicator";
import { OnboardingTour } from "@/components/features/onboarding";
import { WhatsNewModal } from "@/components/features/whats-new";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 overflow-auto pb-20 md:pb-6">
          <div className="mx-auto max-w-5xl px-3 py-4 md:px-8 md:py-6">{children}</div>
        </main>
      </div>
      <MobileNav />
      <WhatsNewModal />
      <NotificationPermission />
      <OfflineIndicator />
      <OnboardingTour />
    </div>
  );
}
