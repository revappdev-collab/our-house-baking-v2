import { createFileRoute } from "@tanstack/react-router";
import { Wrench } from "lucide-react";
import { AppLogo, ScreenContainer } from "@/components/mobile";

export const Route = createFileRoute("/system/maintenance")({
  component: MaintenanceScreen,
});

function MaintenanceScreen() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <ScreenContainer className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <AppLogo size={64} className="mb-4" />
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-tint text-brand-pressed">
          <Wrench size={24} />
        </div>
        <h1 className="font-display text-[26px] font-bold text-ink">Baking something new</h1>
        <p className="mt-3 max-w-sm text-[15px] text-muted-foreground">
          Our House Baking is briefly down for maintenance. Fresh treats will be back shortly.
        </p>
      </ScreenContainer>
    </div>
  );
}
