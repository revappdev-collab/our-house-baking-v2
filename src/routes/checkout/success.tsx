import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { AppLogo, Button, ScreenContainer } from "@/components/mobile";
import { useAppStore } from "@/lib/store";

export const Route = createFileRoute("/checkout/success")({
  validateSearch: (search: Record<string, unknown>) => ({
    orderId: typeof search.orderId === "string" ? search.orderId : undefined,
  }),
  component: CheckoutSuccessScreen,
});

function CheckoutSuccessScreen() {
  const navigate = useNavigate();
  const { orderId } = Route.useSearch();
  const { orders } = useAppStore();
  const order = orders.find((o) => o.id === orderId) ?? orders[0];

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <ScreenContainer className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-success/15 text-success">
          <Check size={36} strokeWidth={2.5} />
        </div>
        <AppLogo size={48} className="mb-4" />
        <h1 className="font-display text-[28px] font-bold text-ink">Order placed!</h1>
        <p className="mt-3 max-w-sm text-[16px] leading-relaxed text-muted-foreground">
          {order
            ? `${order.vendorName} is getting your order. We’ll notify you as it bakes.`
            : "Your bakers are on it. Track progress anytime from Orders."}
        </p>
        <div className="mt-10 w-full max-w-sm space-y-3">
          {order && (
            <Button full onClick={() => navigate({ to: "/orders/$id", params: { id: order.id } })}>
              Track order
            </Button>
          )}
          <Button full variant="secondary" onClick={() => navigate({ to: "/home" })}>
            Back home
          </Button>
        </div>
      </ScreenContainer>
    </div>
  );
}
