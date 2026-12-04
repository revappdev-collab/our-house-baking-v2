import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { MapPin, CreditCard, Store, MessageCircle } from "lucide-react";
import {
  AppHeader,
  AppImage,
  Badge,
  Button,
  Card,
  EmptyState,
  OrderStatusStepper,
  ScreenContainer,
} from "@/components/mobile";
import { useAppStore } from "@/lib/store";
import { formatCurrency, formatDate, formatRelativeTime } from "@/utils/format";
import {
  buildOrderTimeline,
  orderStatusLabel,
  orderStatusTone,
} from "@/utils/order-timeline";

export const Route = createFileRoute("/orders/$id/")({
  component: OrderDetailScreen,
});

function shortOrderId(id: string) {
  if (id.length <= 18) return id;
  return `…${id.slice(-14)}`;
}

function OrderDetailScreen() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { orders } = useAppStore();
  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
        <AppHeader title="Order" back fallbackTo="/orders" />
        <EmptyState
          title="Order not found"
          description="This order may have expired from this session."
          action={
            <Button full onClick={() => navigate({ to: "/orders" })}>
              All orders
            </Button>
          }
        />
      </div>
    );
  }

  const timeline = buildOrderTimeline(order);

  return (
    <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
      <AppHeader title="Order details" back fallbackTo="/orders" />
      <ScreenContainer className="pb-10">
        <div className="space-y-3 px-4 pt-1">
          {/* Summary */}
          <Card padded={false} className="overflow-hidden">
            <div className="flex items-start justify-between gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[18px] font-semibold text-ink">{order.vendorName}</p>
                <p className="mt-0.5 text-[13px] text-muted-foreground">
                  {shortOrderId(order.id)}
                </p>
                <p className="mt-1 text-[12px] text-muted-foreground">
                  Placed {formatRelativeTime(order.placedAt)} ·{" "}
                  {formatDate(order.placedAt, {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              <Badge tone={orderStatusTone(order.status)} className="shrink-0 capitalize">
                {orderStatusLabel(order.status)}
              </Badge>
            </div>
            <div className="flex items-center justify-between border-t-[0.5px] border-border bg-muted/40 px-4 py-3">
              <span className="text-[13px] text-muted-foreground">
                {order.items.length} item{order.items.length === 1 ? "" : "s"}
              </span>
              <span className="text-[16px] font-semibold tabular-nums text-ink">
                {formatCurrency(order.total)}
              </span>
            </div>
          </Card>

          {/* Tracking */}
          <Card>
            <div className="mb-4 flex items-center justify-between gap-2">
              <p className="text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">
                Tracking
              </p>
              {order.estimatedReadyAt && order.status !== "delivered" && order.status !== "cancelled" && (
                <p className="text-[12px] font-medium text-brand-pressed">
                  ETA{" "}
                  {formatDate(order.estimatedReadyAt, {
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </p>
              )}
            </div>
            <OrderStatusStepper status={order.status} steps={timeline} />
          </Card>

          {/* Items */}
          <Card padded={false} className="overflow-hidden">
            <div className="border-b-[0.5px] border-border px-4 py-3">
              <p className="text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">
                Items
              </p>
            </div>
            {order.items.map((it, i) => (
              <div
                key={`${it.productId}-${i}`}
                className={`flex items-center gap-3 px-4 py-3 ${i > 0 ? "border-t-[0.5px] border-border" : ""}`}
              >
                <AppImage
                  src={it.image}
                  id={it.productId}
                  name={it.name}
                  alt={it.name}
                  className="h-14 w-14 shrink-0 rounded-xl object-cover bg-muted"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold text-ink">
                    {it.qty}× {it.name}
                  </p>
                  {it.variantLabels?.length ? (
                    <p className="truncate text-[12px] text-muted-foreground">
                      {it.variantLabels.join(" · ")}
                    </p>
                  ) : null}
                  <p className="mt-0.5 text-[12px] text-muted-foreground tabular-nums">
                    {formatCurrency(it.unitPrice)} each
                  </p>
                </div>
                <p className="shrink-0 tabular-nums text-[14px] font-semibold text-ink">
                  {formatCurrency(it.unitPrice * it.qty)}
                </p>
              </div>
            ))}
          </Card>

          {/* Receipt */}
          <Card>
            <p className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">
              Receipt
            </p>
            <Row label="Subtotal" value={formatCurrency(order.subtotal)} />
            <Row label="Delivery" value={formatCurrency(order.deliveryFee)} />
            <Row label="Tax" value={formatCurrency(order.tax)} />
            {order.tip != null && <Row label="Tip" value={formatCurrency(order.tip)} />}
            <div className="mt-2 flex justify-between border-t-[0.5px] border-border pt-3 text-[17px] font-semibold">
              <span>Total</span>
              <span className="tabular-nums">{formatCurrency(order.total)}</span>
            </div>
          </Card>

          {/* Delivery / payment */}
          {(order.addressSummary || order.paymentSummary) && (
            <Card>
              <p className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">
                Delivery & payment
              </p>
              {order.addressSummary && (
                <div className="flex gap-3">
                  <MapPin size={18} className="mt-0.5 shrink-0 text-brand-pressed" />
                  <div>
                    <p className="text-[13px] font-medium text-muted-foreground">Deliver to</p>
                    <p className="text-[14px] leading-snug text-ink">{order.addressSummary}</p>
                  </div>
                </div>
              )}
              {order.paymentSummary && (
                <div className={`flex gap-3 ${order.addressSummary ? "mt-3" : ""}`}>
                  <CreditCard size={18} className="mt-0.5 shrink-0 text-brand-pressed" />
                  <div>
                    <p className="text-[13px] font-medium text-muted-foreground">Paid with</p>
                    <p className="text-[14px] leading-snug text-ink">{order.paymentSummary}</p>
                  </div>
                </div>
              )}
            </Card>
          )}

          <div className="flex flex-col gap-2 pb-2">
            <Button
              full
              onClick={() =>
                navigate({ to: "/orders/$id/chat", params: { id: order.id } })
              }
            >
              <span className="inline-flex items-center gap-1.5">
                <MessageCircle size={16} />
                Chat about this order
              </span>
            </Button>
            <Button
              full
              variant="secondary"
              onClick={() => navigate({ to: "/vendors/$id", params: { id: order.vendorId } })}
            >
              <span className="inline-flex items-center gap-1.5">
                <Store size={16} />
                View storefront
              </span>
            </Button>
          </div>
        </div>
      </ScreenContainer>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-1 text-[15px]">
      <span className="text-muted-foreground">{label}</span>
      <span className="tabular-nums text-ink">{value}</span>
    </div>
  );
}
