import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/orders")({
  component: OrdersLayout,
});

/** Layout so /orders/$id can render via Outlet (child of /orders). */
function OrdersLayout() {
  return <Outlet />;
}
