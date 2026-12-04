import type { Order, OrderStatus } from "@/services/types";
import { formatDate } from "@/utils/format";

export type OrderTimelineStep = {
  key: string;
  label: string;
  detail?: string;
  at?: string;
};

const STATUS_FLOW: OrderStatus[] = [
  "placed",
  "accepted",
  "baking",
  "ready",
  "out_for_delivery",
  "delivered",
];

const LABELS: Record<string, string> = {
  placed: "Order placed",
  accepted: "Confirmed by bakery",
  baking: "Baking in progress",
  ready: "Ready for pickup / handoff",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
};

const DETAILS: Record<string, string> = {
  placed: "We sent your order to the bakery",
  accepted: "The bakery accepted your order",
  baking: "Your treats are being prepared",
  ready: "Order is packed and ready",
  out_for_delivery: "Courier is on the way",
  delivered: "Enjoy — thanks for ordering",
};

function stamp(iso: string) {
  return formatDate(iso, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Build a timestamped tracking timeline from order fields. */
export function buildOrderTimeline(order: Order): OrderTimelineStep[] {
  const placed = new Date(order.placedAt).getTime();
  const eta = order.estimatedReadyAt
    ? new Date(order.estimatedReadyAt).getTime()
    : placed + 90 * 60_000;
  const delivered = order.deliveredAt
    ? new Date(order.deliveredAt).getTime()
    : eta + 30 * 60_000;

  const currentIdx =
    order.status === "cancelled" ? -1 : Math.max(0, STATUS_FLOW.indexOf(order.status));

  // Spread completed steps between placed → eta/delivered
  const end = order.status === "delivered" || order.deliveredAt ? delivered : eta;
  const span = Math.max(end - placed, 15 * 60_000);

  return STATUS_FLOW.map((key, i) => {
    const ratio = i / (STATUS_FLOW.length - 1);
    const atMs = placed + span * ratio;
    const done = currentIdx >= i;
    const current = currentIdx === i;

    let at: string | undefined;
    if (key === "placed") at = stamp(order.placedAt);
    else if (key === "delivered" && order.deliveredAt) at = stamp(order.deliveredAt);
    else if (done || current) at = stamp(new Date(atMs).toISOString());
    else if (order.estimatedReadyAt && (key === "ready" || key === "out_for_delivery"))
      at = `ETA ${stamp(order.estimatedReadyAt)}`;

    let detail = DETAILS[key];
    if (current && order.trackingNote) detail = order.trackingNote;
    if (key === "delivered" && order.deliveredAt) detail = "Order arrived successfully";

    return {
      key,
      label: LABELS[key],
      detail,
      at,
    };
  });
}

export function orderStatusLabel(status: OrderStatus): string {
  return status.replaceAll("_", " ");
}

export function orderStatusTone(
  status: OrderStatus,
): "brand" | "success" | "danger" | "muted" {
  if (status === "delivered") return "success";
  if (status === "cancelled") return "danger";
  if (status === "placed" || status === "accepted") return "muted";
  return "brand";
}
