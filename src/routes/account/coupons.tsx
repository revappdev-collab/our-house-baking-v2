import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  AppHeader,
  Badge,
  Button,
  Card,
  EmptyState,
  ScreenContainer,
} from "@/components/mobile";
import { useAppStore } from "@/lib/store";
import { formatCurrency, formatDate } from "@/utils/format";

export const Route = createFileRoute("/account/coupons")({
  component: CouponsScreen,
});

function CouponsScreen() {
  const navigate = useNavigate();
  const { coupons, setPromoCode, pushToast } = useAppStore();

  return (
    <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
      <AppHeader title="Coupons" back fallbackTo="/account" />
      <ScreenContainer padded className="space-y-3 pb-10">
        {coupons.length === 0 ? (
          <EmptyState
            title="No coupons yet"
            description="Promos you unlock will show up here."
            action={
              <Button full onClick={() => navigate({ to: "/explore" })}>
                Browse bakeries
              </Button>
            }
          />
        ) : (
          coupons.map((c) => (
            <Card key={c.id} padded={false} className="overflow-hidden">
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{c.code}</p>
                    <p className="mt-1 text-[14px] text-muted-foreground">{c.description}</p>
                    <p className="mt-2 text-[12px] text-muted-foreground">
                      {c.discountType === "percent"
                        ? `${c.discountValue}% off`
                        : `${formatCurrency(c.discountValue)} off`}
                      {c.minOrder ? ` · min ${formatCurrency(c.minOrder)}` : ""}
                      {" · expires "}
                      {formatDate(c.expiresAt)}
                    </p>
                  </div>
                  <Badge tone="brand">Active</Badge>
                </div>
                <Button
                  className="mt-3"
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setPromoCode(c.code);
                    pushToast("Coupon applied", c.code);
                    navigate({ to: "/cart" });
                  }}
                >
                  Use in cart
                </Button>
              </div>
            </Card>
          ))
        )}
      </ScreenContainer>
    </div>
  );
}
