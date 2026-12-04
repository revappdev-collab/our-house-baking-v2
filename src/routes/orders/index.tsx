import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronRight, MessageCircle } from "lucide-react";
import { useMemo, useState } from "react";
import {
  AppHeader,
  AppImage,
  Badge,
  Card,
  EmptyState,
  Pressable,
  ScreenContainer,
  SegmentedControl,
  Button,
} from "@/components/mobile";
import { MainTabBar } from "@/navigation/tabs";
import { useAppStore } from "@/lib/store";
import { formatCurrency, formatRelativeTime } from "@/utils/format";
import { orderStatusLabel, orderStatusTone } from "@/utils/order-timeline";
import type { Order, OrderStatus } from "@/services/types";

export const Route = createFileRoute("/orders/")({
  component: OrdersScreen,
});

type Seg = "active" | "past" | "subscriptions";

const activeStatuses: OrderStatus[] = [
  "placed",
  "accepted",
  "baking",
  "ready",
  "out_for_delivery",
];

function OrdersScreen() {
  const navigate = useNavigate();
  const { cartCount, orders, subscriptions } = useAppStore();
  const [seg, setSeg] = useState<Seg>("active");

  const active = useMemo(
    () => orders.filter((o) => activeStatuses.includes(o.status)),
    [orders],
  );
  const past = useMemo(
    () => orders.filter((o) => o.status === "delivered" || o.status === "cancelled"),
    [orders],
  );

  return (
    <div className="relative flex h-full min-h-0 flex-col bg-background">
      <AppHeader large title="Orders" />
      <div className="px-4 pb-3 pt-1">
        <SegmentedControl
          value={seg}
          onChange={setSeg}
          options={[
            { value: "active", label: "Active" },
            { value: "past", label: "Past" },
            { value: "subscriptions", label: "Subs" },
          ]}
        />
      </div>
      <ScreenContainer tabBarPadding>
        {seg === "subscriptions" ? (
          <div className="space-y-2.5 px-4 pb-4">
            {subscriptions.length === 0 ? (
              <EmptyState
                title="No subscriptions"
                description="Save on weekly bread and pastry boxes."
                action={
                  <Button full onClick={() => navigate({ to: "/subscriptions" })}>
                    Browse plans
                  </Button>
                }
              />
            ) : (
              <>
                {subscriptions.map((s) => (
                  <Card
                    key={s.id}
                    padded={false}
                    className="overflow-hidden"
                    onClick={() => navigate({ to: "/subscriptions/$id", params: { id: s.id } })}
                  >
                    <div className="flex items-center gap-3 p-3">
                      <AppImage
                        src={s.image}
                        name={s.productName}
                        alt={s.productName}
                        className="h-14 w-14 shrink-0 rounded-xl object-cover bg-muted"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-[15px] font-semibold text-ink">
                            {s.productName}
                          </p>
                          <Badge tone={s.status === "active" ? "success" : "muted"}>
                            {s.status}
                          </Badge>
                        </div>
                        <p className="mt-0.5 truncate text-[13px] text-muted-foreground">
                          {s.vendorName}
                        </p>
                        <p className="mt-0.5 text-[12px] text-muted-foreground">
                          {s.cadence} · next {s.nextDelivery}
                        </p>
                      </div>
                      <ChevronRight size={18} className="shrink-0 text-muted-foreground" />
                    </div>
                  </Card>
                ))}
                <Button full variant="secondary" onClick={() => navigate({ to: "/subscriptions" })}>
                  Manage all
                </Button>
              </>
            )}
          </div>
        ) : (
          <OrderList
            items={seg === "active" ? active : past}
            emptyTitle={seg === "active" ? "No active orders" : "No past orders"}
            emptyBody={
              seg === "active"
                ? "When you place an order, live tracking shows up here."
                : "Completed and cancelled orders will appear here."
            }
            onOpen={(id) => navigate({ to: "/orders/$id", params: { id } })}
            onChat={(id) => navigate({ to: "/orders/$id/chat", params: { id } })}
            onShop={() => navigate({ to: "/explore" })}
          />
        )}
      </ScreenContainer>
      <MainTabBar active="orders" cartCount={cartCount} />
    </div>
  );
}

function OrderList({
  items,
  emptyTitle,
  emptyBody,
  onOpen,
  onChat,
  onShop,
}: {
  items: Order[];
  emptyTitle: string;
  emptyBody: string;
  onOpen: (id: string) => void;
  onChat: (id: string) => void;
  onShop: () => void;
}) {
  if (!items.length) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyBody}
        action={
          <Button full onClick={onShop}>
            Start shopping
          </Button>
        }
      />
    );
  }
  return (
    <div className="space-y-2.5 px-4 pb-4">
      {items.map((o) => (
        <OrderCard
          key={o.id}
          order={o}
          showChat={activeStatuses.includes(o.status)}
          onOpen={() => onOpen(o.id)}
          onChat={() => onChat(o.id)}
        />
      ))}
    </div>
  );
}

function OrderCard({
  order,
  showChat,
  onOpen,
  onChat,
}: {
  order: Order;
  showChat: boolean;
  onOpen: () => void;
  onChat: () => void;
}) {
  const lead = order.items[0];
  const extra = Math.max(0, order.items.length - 1);

  return (
    <Card padded={false} className="overflow-hidden">
      <Pressable className="w-full p-3.5 text-left" onClick={onOpen}>
        <div className="flex items-start gap-3">
          <div className="relative h-[4.5rem] w-[4.5rem] shrink-0">
            <AppImage
              src={lead?.image}
              id={lead?.productId}
              name={lead?.name}
              alt={lead?.name ?? ""}
              className="h-full w-full rounded-xl object-cover bg-muted"
            />
            {extra > 0 && (
              <span className="absolute -bottom-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-[10px] font-semibold text-white">
                +{extra}
              </span>
            )}
          </div>

          <div className="flex min-h-[4.5rem] min-w-0 flex-1 flex-col justify-between">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold leading-tight text-ink">
                  {order.vendorName}
                </p>
                <p className="mt-1 text-[12px] leading-tight text-muted-foreground">
                  {formatRelativeTime(order.placedAt)} · {order.items.length} item
                  {order.items.length === 1 ? "" : "s"}
                </p>
              </div>
              <Badge tone={orderStatusTone(order.status)} className="mt-0.5 shrink-0 capitalize">
                {orderStatusLabel(order.status)}
              </Badge>
            </div>

            <div className="mt-2 flex items-center justify-between gap-2">
              <p className="text-[16px] font-semibold tabular-nums leading-none text-ink">
                {formatCurrency(order.total)}
              </p>
              <span className="inline-flex items-center gap-0.5 text-[12px] font-semibold text-brand-pressed">
                Details
                <ChevronRight size={14} strokeWidth={2.5} />
              </span>
            </div>
          </div>
        </div>

        {order.trackingNote && (
          <p className="mt-3 line-clamp-1 rounded-xl bg-muted/80 px-3 py-2 text-[12px] leading-snug text-muted-foreground">
            {order.trackingNote}
          </p>
        )}
      </Pressable>

      {showChat && (
        <div className="border-t-[0.5px] border-border px-3.5 py-2.5">
          <Button full variant="secondary" onClick={onChat}>
            <MessageCircle size={16} strokeWidth={2.25} />
            Chat with bakery
          </Button>
        </div>
      )}
    </Card>
  );
}
