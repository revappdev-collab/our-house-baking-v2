import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  CreditCard,
  Gift,
  Heart,
  HelpCircle,
  LogOut,
  MapPin,
  Settings,
  Shield,
  Star,
  Store,
  Ticket,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import {
  AppHeader,
  Avatar,
  Badge,
  Dialog,
  GroupedList,
  ListItem,
  ScreenContainer,
} from "@/components/mobile";
import { MainTabBar } from "@/navigation/tabs";
import { useAppStore } from "@/lib/store";

export const Route = createFileRoute("/account/")({
  component: AccountScreen,
});

function AccountScreen() {
  const navigate = useNavigate();
  const store = useAppStore();
  const [signOutOpen, setSignOutOpen] = useState(false);
  const name = store.user
    ? `${store.user.firstName} ${store.user.lastName}`.trim() || "Guest"
    : "Guest";

  return (
    <div className="relative flex h-full min-h-0 flex-col bg-background">
      <AppHeader large title="Account" />
      <ScreenContainer tabBarPadding className="pb-6">
        <button
          type="button"
          className="mx-4 mb-6 flex w-[calc(100%-2rem)] items-center gap-3 rounded-2xl border-[0.5px] border-border bg-card p-4 text-left shadow-[0_2px_8px_rgba(43,29,18,0.06)] active:opacity-60"
          onClick={() => navigate({ to: "/account/profile" })}
        >
          <Avatar name={name} size={56} src={store.user?.avatarUrl} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[18px] font-semibold text-ink">{name}</p>
            <p className="text-[13px] text-muted-foreground">
              {store.user?.email || "Browsing as guest"}
            </p>
            <div className="mt-1">
              <Badge>{store.loyalty.tier}</Badge>
            </div>
          </div>
        </button>

        <GroupedList header="My Account" className="mb-6">
          <ListItem
            title="Profile and Personal Info"
            left={<UserRound size={20} />}
            onClick={() => navigate({ to: "/account/profile" })}
          />
          <ListItem
            title="Addresses"
            left={<MapPin size={20} />}
            onClick={() => navigate({ to: "/account/addresses" })}
          />
          <ListItem
            title="Payment Methods"
            left={<CreditCard size={20} />}
            onClick={() => navigate({ to: "/account/payments" })}
          />
          <ListItem
            title="Order History"
            left={<Ticket size={20} />}
            onClick={() => navigate({ to: "/orders" })}
          />
          <ListItem
            title="Subscriptions"
            left={<Gift size={20} />}
            onClick={() => navigate({ to: "/subscriptions" })}
          />
          <ListItem
            title="Loyalty and Rewards"
            left={<Star size={20} />}
            onClick={() => navigate({ to: "/loyalty" })}
          />
          <ListItem
            title="Favorites"
            left={<Heart size={20} />}
            onClick={() => navigate({ to: "/favorites" })}
          />
          <ListItem
            title="Coupons"
            left={<Ticket size={20} />}
            onClick={() => navigate({ to: "/account/coupons" })}
          />
          <ListItem
            title="Messages"
            left={<Bell size={20} />}
            onClick={() => navigate({ to: "/messages" })}
          />
        </GroupedList>

        <GroupedList header="Preferences" className="mb-6">
          <ListItem
            title="Settings"
            subtitle="Notifications, dietary preferences"
            left={<Settings size={20} />}
            onClick={() => navigate({ to: "/account/settings" })}
          />
          <ListItem
            title="Notifications"
            left={<Bell size={20} />}
            onClick={() => navigate({ to: "/notifications" })}
          />
        </GroupedList>

        <GroupedList header="Security" className="mb-6">
          <ListItem
            title="Privacy & Security"
            left={<Shield size={20} />}
            onClick={() => navigate({ to: "/account/privacy" })}
          />
        </GroupedList>

        <GroupedList header="Support and About" className="mb-6">
          <ListItem
            title="Help Center"
            left={<HelpCircle size={20} />}
            onClick={() => navigate({ to: "/account/help" })}
          />
          <ListItem
            title="Become a Vendor"
            left={<Store size={20} />}
            onClick={() => navigate({ to: "/account/become-vendor" })}
          />
        </GroupedList>

        <GroupedList>
          <ListItem
            title="Sign Out"
            destructive
            chevron={false}
            left={<LogOut size={20} className="text-destructive" />}
            onClick={() => setSignOutOpen(true)}
          />
        </GroupedList>

        <p className="mt-6 text-center text-[12px] text-muted-foreground">
          Our House Baking · v2.0.0
        </p>
      </ScreenContainer>
      <MainTabBar active="account" cartCount={store.cartCount} />

      <Dialog
        open={signOutOpen}
        title="Sign out?"
        message="You can still browse as a guest."
        onClose={() => setSignOutOpen(false)}
        actions={[
          { label: "Cancel", onClick: () => setSignOutOpen(false) },
          {
            label: "Sign Out",
            destructive: true,
            onClick: () => {
              store.logout();
              navigate({ to: "/auth/login" });
            },
          },
        ]}
      />
    </div>
  );
}
