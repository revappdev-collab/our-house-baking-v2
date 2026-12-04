import { BottomTabBar } from "@/components/mobile";

export type TabId = "home" | "explore" | "cart" | "orders" | "account";

export function MainTabBar({ active, cartCount }: { active: TabId; cartCount: number }) {
  return <BottomTabBar active={active} cartCount={cartCount} />;
}
