import { createFileRoute } from "@tanstack/react-router";
import {
  AppHeader,
  Card,
  GroupedList,
  ListItem,
  ScreenContainer,
} from "@/components/mobile";
import { useAppStore } from "@/lib/store";

export const Route = createFileRoute("/account/help")({
  component: HelpScreen,
});

const faqs = [
  {
    q: "How does multi-vendor checkout work?",
    a: "Add items from any bakery to one cart. We split fulfillment by kitchen and still charge you once.",
  },
  {
    q: "Can I change an order after placing?",
    a: "Message the bakery from the order screen before they start baking. After baking begins, changes may not be possible.",
  },
  {
    q: "How do House Rewards work?",
    a: "Earn 1 point per $1 spent. Redeem for delivery credits and bakery perks in Loyalty.",
  },
];

function HelpScreen() {
  const { pushToast } = useAppStore();

  return (
    <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
      <AppHeader title="Help center" back fallbackTo="/account" />
      <ScreenContainer className="space-y-5 pb-10">
        <div className="space-y-3 px-4">
          {faqs.map((f) => (
            <Card key={f.q}>
              <p className="font-semibold text-ink">{f.q}</p>
              <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{f.a}</p>
            </Card>
          ))}
        </div>
        <GroupedList header="Contact">
          <ListItem title="Email support" subtitle="hello@ourhousebaking.com" onClick={() => pushToast("Copied email")} />
          <ListItem title="Report an issue" onClick={() => pushToast("Thanks", "We’ll follow up")} />
        </GroupedList>
      </ScreenContainer>
    </div>
  );
}
