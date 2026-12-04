import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  AppHeader,
  Badge,
  Button,
  Card,
  ScreenContainer,
} from "@/components/mobile";
import { useAppStore } from "@/lib/store";
import { formatCurrency } from "@/utils/format";

export const Route = createFileRoute("/loyalty")({
  component: LoyaltyScreen,
});

const perks = [
  { pts: 500, label: "Free delivery credit", cost: 500 },
  { pts: 1000, label: "$10 bakery credit", cost: 1000 },
  { pts: 2000, label: "Celebration cake upgrade", cost: 2000 },
];

function LoyaltyScreen() {
  const navigate = useNavigate();
  const { loyalty, redeemPoints, pushToast } = useAppStore();
  const progress =
    loyalty.nextTierAt && loyalty.nextTier
      ? Math.min(1, loyalty.points / loyalty.nextTierAt)
      : 1;

  return (
    <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
      <AppHeader title="House Rewards" back fallbackTo="/account" />
      <ScreenContainer padded className="space-y-5 pb-10">
        <Card className="bg-gradient-to-br from-brand-tint via-card to-brand-tint2">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[13px] font-medium uppercase tracking-wide text-muted-foreground">
                Your balance
              </p>
              <p className="mt-1 font-display text-[40px] font-bold leading-none text-ink">
                {loyalty.points.toLocaleString()}
              </p>
              <p className="mt-2 text-[14px] text-muted-foreground">points</p>
            </div>
            <Badge>{loyalty.tier}</Badge>
          </div>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-border">
            <div className="h-full rounded-full bg-brand" style={{ width: `${progress * 100}%` }} />
          </div>
          <p className="mt-2 text-[13px] text-muted-foreground">
            {loyalty.nextTier
              ? `${loyalty.nextTierAt! - loyalty.points} pts to ${loyalty.nextTier}`
              : "You’ve reached the top tier"}
            {" · "}
            Lifetime {loyalty.lifetimePoints.toLocaleString()}
          </p>
        </Card>

        <div>
          <h2 className="mb-3 text-[20px] font-semibold text-ink">Redeem</h2>
          <div className="space-y-3">
            {perks.map((p) => (
              <Card key={p.label}>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">{p.label}</p>
                    <p className="text-[13px] text-muted-foreground">{p.cost} points</p>
                  </div>
                  <Button
                    size="sm"
                    disabled={loyalty.points < p.cost}
                    onClick={() => {
                      if (redeemPoints(p.cost)) pushToast("Redeemed", p.label);
                      else pushToast("Not enough points");
                    }}
                  >
                    Redeem
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <Card>
          <p className="font-semibold text-ink">How it works</p>
          <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
            Earn 1 point per {formatCurrency(1)} spent across Our House Baking. Silver unlocks free
            delivery credits; Gold adds priority baking windows.
          </p>
        </Card>

        <Button full variant="secondary" onClick={() => navigate({ to: "/explore" })}>
          Shop to earn
        </Button>
      </ScreenContainer>
    </div>
  );
}
