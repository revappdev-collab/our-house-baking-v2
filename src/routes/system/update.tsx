import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { AppLogo, Button, ScreenContainer } from "@/components/mobile";
import { useAppStore } from "@/lib/store";

export const Route = createFileRoute("/system/update")({
  component: UpdateScreen,
});

function UpdateScreen() {
  const navigate = useNavigate();
  const { pushToast } = useAppStore();

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <ScreenContainer className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <AppLogo size={72} className="mb-5" />
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-tint text-brand-pressed">
          <Download size={24} />
        </div>
        <h1 className="font-display text-[26px] font-bold text-ink">Update available</h1>
        <p className="mt-3 max-w-sm text-[15px] text-muted-foreground">
          A newer version of Our House Baking includes smoother checkout and loyalty fixes.
        </p>
        <div className="mt-8 w-full max-w-xs space-y-3">
          <Button
            full
            onClick={() => {
              pushToast("Up to date");
              navigate({ to: "/home" });
            }}
          >
            Update now
          </Button>
          <Button full variant="text" onClick={() => navigate({ to: "/home" })}>
            Later
          </Button>
        </div>
      </ScreenContainer>
    </div>
  );
}
