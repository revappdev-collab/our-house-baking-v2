import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/account")({
  component: AccountLayout,
});

/** Layout so /account/* children can render via Outlet. */
function AccountLayout() {
  return <Outlet />;
}
