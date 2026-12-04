import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { AuthDarkShell } from "@/components/AuthDarkShell";
import { Button } from "@/components/mobile";

export const Route = createFileRoute("/auth/notifications")({
  component: NotificationPermissionScreen,
});

function NotificationPermissionScreen() {
  const navigate = useNavigate();
  return (
    <AuthDarkShell title="Stay in the loop" subtitle="Get order updates, delivery tracking, subscription reminders, and exclusive bakery offers.">
      <div className="mb-8 flex justify-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-brand/20 ring-1 ring-brand/40">
          <Bell size={40} className="text-brand" />
        </div>
      </div>
      <div className="mt-auto space-y-3 pb-2">
        <Button full onClick={() => navigate({ to: "/home" })}>
          Allow Notifications
        </Button>
        <Button full variant="text" className="text-white/75" onClick={() => navigate({ to: "/home" })}>
          Not Now
        </Button>
      </div>
    </AuthDarkShell>
  );
}
