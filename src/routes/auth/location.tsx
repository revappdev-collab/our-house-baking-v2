import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { AuthDarkShell } from "@/components/AuthDarkShell";
import { Button } from "@/components/mobile";

export const Route = createFileRoute("/auth/location")({
  component: LocationPermissionScreen,
});

function LocationPermissionScreen() {
  const navigate = useNavigate();
  return (
    <AuthDarkShell title="Find bakers near you" subtitle="We use your location for nearby kitchens, delivery ETAs, and vendors that serve your area.">
      <div className="mb-8 flex justify-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-brand/20 ring-1 ring-brand/40">
          <MapPin size={40} className="text-brand" />
        </div>
      </div>
      <div className="mt-auto space-y-3 pb-2">
        <Button full onClick={() => navigate({ to: "/auth/notifications" })}>
          Allow Location
        </Button>
        <Button full variant="text" className="text-white/75" onClick={() => navigate({ to: "/auth/notifications" })}>
          Not Now
        </Button>
      </div>
    </AuthDarkShell>
  );
}
