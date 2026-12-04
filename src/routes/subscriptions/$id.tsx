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

export const Route = createFileRoute("/subscriptions/$id")({
  component: SubscriptionDetailScreen,
});

function SubscriptionDetailScreen() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { subscriptions, updateSubscription, pushToast } = useAppStore();
  const sub = subscriptions.find((s) => s.id === id);

  if (!sub) {
    return (
      <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
        <AppHeader title="Subscription" back fallbackTo="/subscriptions" />
        <EmptyState
          title="Not found"
          action={
            <Button full onClick={() => navigate({ to: "/subscriptions" })}>
              All subscriptions
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
      <AppHeader title="Subscription" back fallbackTo="/subscriptions" />
      <ScreenContainer padded className="space-y-4 pb-10">
        <AppImage
          src={sub.image}
          name={sub.productName}
          alt={sub.productName}
          className="h-44 w-full rounded-2xl object-cover bg-muted"
        />
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-[24px] font-bold text-ink">{sub.productName}</h1>
            <p className="text-[14px] text-muted-foreground">{sub.vendorName}</p>
          </div>
          <Badge tone={sub.status === "active" ? "success" : "muted"}>{sub.status}</Badge>
        </div>
        <Card>
          <Row label="Cadence" value={sub.cadence} />
          <Row label="Quantity" value={String(sub.qty)} />
          <Row label="Price" value={formatCurrency(sub.price)} />
          <Row label="Next delivery" value={formatDate(sub.nextDelivery)} />
        </Card>
        <div className="space-y-2">
          {sub.status === "active" ? (
            <Button
              full
              variant="secondary"
              onClick={() => {
                updateSubscription(sub.id, { status: "paused" });
                pushToast("Paused", sub.productName);
              }}
            >
              Pause
            </Button>
          ) : sub.status === "paused" ? (
            <Button
              full
              onClick={() => {
                updateSubscription(sub.id, { status: "active" });
                pushToast("Resumed", sub.productName);
              }}
            >
              Resume
            </Button>
          ) : null}
          {sub.status !== "cancelled" && (
            <Button
              full
              variant="destructive"
              onClick={() => {
                updateSubscription(sub.id, { status: "cancelled" });
                pushToast("Cancelled", sub.productName);
              }}
            >
              Cancel subscription
            </Button>
          )}
          <Button
            full
            variant="text"
            onClick={() => navigate({ to: "/vendors/$id", params: { id: sub.vendorId } })}
          >
            View bakery
          </Button>
        </div>
      </ScreenContainer>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-1.5 text-[15px]">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium capitalize text-ink">{value}</span>
    </div>
  );
}
