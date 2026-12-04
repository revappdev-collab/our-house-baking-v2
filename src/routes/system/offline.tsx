import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { WifiOff } from "lucide-react";
import { Button, ScreenContainer } from "@/components/mobile";

export const Route = createFileRoute("/system/offline")({
  component: OfflineScreen,
});

function OfflineScreen() {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <ScreenContainer className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-muted text-ink">
          <WifiOff size={28} />
        </div>
        <h1 className="font-display text-[26px] font-bold text-ink">You’re offline</h1>
        <p className="mt-3 max-w-sm text-[15px] text-muted-foreground">
          Check your connection. Saved favorites and recent carts may still be available.
        </p>
        <Button full className="mt-8 max-w-xs" onClick={() => navigate({ to: "/home" })}>
          Try again
        </Button>
      </ScreenContainer>
    </div>
  );
}
