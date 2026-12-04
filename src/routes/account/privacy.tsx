import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  AppHeader,
  Button,
  Card,
  GroupedList,
  ListItem,
  ScreenContainer,
  Switch,
} from "@/components/mobile";
import { useAppStore } from "@/lib/store";

export const Route = createFileRoute("/account/privacy")({
  component: PrivacyScreen,
});

function ToggleRow({
  title,
  checked,
  onChange,
  last,
}: {
  title: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  last?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-3 px-4 py-3 ${last ? "" : "border-b-[0.5px] border-border"}`}
    >
      <div className="min-w-0">
        <p className="text-[17px] text-ink">{title}</p>
        <p className="text-[13px] text-muted-foreground">{checked ? "On" : "Off"}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} label={title} />
    </div>
  );
}

function PrivacyScreen() {
  const navigate = useNavigate();
  const { pushToast, logout } = useAppStore();
  const [locationShare, setLocationShare] = useState(true);
  const [orderHistory, setOrderHistory] = useState(true);
  const [personalized, setPersonalized] = useState(true);
  const [analytics, setAnalytics] = useState(false);

  return (
    <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
      <AppHeader title="Privacy & Security" back fallbackTo="/account" />
      <ScreenContainer className="space-y-5 pb-10">
        <div className="px-4 pt-1">
          <Card>
            <p className="text-[15px] leading-relaxed text-muted-foreground">
              Control how Our House Baking uses your data for delivery, recommendations, and
              account security.
            </p>
          </Card>
        </div>

        <div className="mx-4 overflow-hidden rounded-2xl border-[0.5px] border-border bg-card">
          <p className="px-4 pb-1 pt-3 text-[13px] font-medium uppercase tracking-wide text-muted-foreground">
            Privacy
          </p>
          <ToggleRow
            title="Share precise location"
            checked={locationShare}
            onChange={setLocationShare}
          />
          <ToggleRow title="Save order history" checked={orderHistory} onChange={setOrderHistory} />
          <ToggleRow
            title="Personalized recommendations"
            checked={personalized}
            onChange={setPersonalized}
          />
          <ToggleRow title="Analytics" checked={analytics} onChange={setAnalytics} last />
        </div>

        <GroupedList header="Security">
          <ListItem
            title="Change password"
            onClick={() => navigate({ to: "/auth/forgot-password" })}
          />
          <ListItem
            title="Active sessions"
            subtitle="This device"
            onClick={() => pushToast("You’re signed in on this device only")}
          />
          <ListItem
            title="Download my data"
            onClick={() => pushToast("Request received", "We’ll email a copy soon")}
          />
        </GroupedList>

        <div className="px-4">
          <Button
            full
            variant="secondary"
            onClick={() => {
              pushToast("Preferences saved");
            }}
          >
            Save privacy settings
          </Button>
          <Button
            full
            variant="text"
            className="mt-2 text-destructive"
            onClick={() => {
              logout();
              pushToast("Signed out");
              navigate({ to: "/auth/login" });
            }}
          >
            Sign out of all devices
          </Button>
        </div>
      </ScreenContainer>
    </div>
  );
}
