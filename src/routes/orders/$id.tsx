import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/orders/$id")({
  component: OrderIdLayout,
});

/** Layout so /orders/$id and /orders/$id/chat share the same param. */
function OrderIdLayout() {
  return <Outlet />;
}
