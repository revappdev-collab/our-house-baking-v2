import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AppHeader, Avatar, Button, Input, ScreenContainer } from "@/components/mobile";
import { useAppStore } from "@/lib/store";

export const Route = createFileRoute("/account/profile")({
  component: ProfileScreen,
});

function ProfileScreen() {
  const navigate = useNavigate();
  const { user, updateUser, pushToast } = useAppStore();
  const [firstName, setFirstName] = useState(user?.firstName ?? "");
  const [lastName, setLastName] = useState(user?.lastName ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");

  const name = `${firstName} ${lastName}`.trim() || "Guest";

  const save = () => {
    updateUser({
      firstName: firstName || "Guest",
      lastName,
      email,
      phone,
      isGuest: false,
    });
    pushToast("Profile updated");
    navigate({ to: "/account" });
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
      <AppHeader title="Personal info" back fallbackTo="/account" />
      <ScreenContainer padded className="space-y-4 pb-10">
        <div className="flex flex-col items-center gap-2 py-2">
          <Avatar name={name} size={80} src={user?.avatarUrl} />
          <p className="text-[13px] text-muted-foreground">
            {user?.isGuest ? "Guest profile" : "Your account details"}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="First name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="Emma"
          />
          <Input
            label="Last name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Wilson"
          />
        </div>
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@email.com"
        />
        <Input
          label="Phone"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+1 (415) 555-0142"
        />
        <Button full onClick={save}>
          Save changes
        </Button>
      </ScreenContainer>
    </div>
  );
}
