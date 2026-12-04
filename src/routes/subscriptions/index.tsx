import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  AppHeader,
  AppImage,
  Badge,
  Button,
  Card,
  EmptyState,
  ScreenContainer,
} from "@/components/mobile";
import { useAppStore } from "@/lib/store";
import { formatCurrency, formatDate } from "@/utils/format";

export const Route = createFileRoute("/subscriptions/")({
  component: SubscriptionsScreen,
});

function SubscriptionsScreen() {
  const navigate = useNavigate();
  const { subscriptions } = useAppStore();

  return (
    <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
      <AppHeader title="Subscriptions" back fallbackTo="/account" />
      <ScreenContainer padded className="pb-10">
        {subscriptions.length === 0 ? (
          <EmptyState
            title="No subscriptions yet"
            description="Subscribe to weekly bread or pastry boxes and save."
            action={
              <Button full onClick={() => navigate({ to: "/explore" })}>
                Browse products
              </Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {subscriptions.map((s) => (
              <Card
                key={s.id}
                onClick={() => navigate({ to: "/subscriptions/$id", params: { id: s.id } })}
              >
                <div className="flex gap-3">
                  <AppImage
                    src={s.image}
                    name={s.productName}
                    alt={s.productName}
                    className="h-16 w-16 shrink-0 rounded-xl object-cover bg-muted"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-[16px] font-semibold text-ink">{s.productName}</p>
                      <Badge tone={s.status === "active" ? "success" : "muted"}>{s.status}</Badge>
                    </div>
                    <p className="text-[13px] text-muted-foreground">{s.vendorName}</p>
                    <p className="mt-1 text-[13px] text-muted-foreground">
                      {s.cadence} · {formatCurrency(s.price)} · next{" "}
                      {formatDate(s.nextDelivery)}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </ScreenContainer>
    </div>
  );
}
