import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronRight, Store, Tag, Trash2 } from "lucide-react";
import { useMemo } from "react";
import {
  AppHeader,
  AppImage,
  Button,
  Card,
  EmptyState,
  Input,
  Pressable,
  QuantityStepper,
  ScreenContainer,
  StickyBottomBar,
} from "@/components/mobile";
import { MainTabBar } from "@/navigation/tabs";
import { useAppStore, findVendor } from "@/lib/store";
import { formatCurrency } from "@/utils/format";
import { imageForProduct } from "@/utils/product-image";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/cart")({
  component: CartScreen,
});

function CartScreen() {
  const navigate = useNavigate();
  const {
    cart,
    cartCount,
    cartTotal,
    updateCartQty,
    removeFromCart,
    promoCode,
    setPromoCode,
    coupons,
    useLoyaltyPoints,
    setUseLoyaltyPoints,
    loyalty,
    pushToast,
  } = useAppStore();

  const groups = useMemo(() => {
    const map = new Map<string, typeof cart>();
    for (const item of cart) {
      const list = map.get(item.vendorId) ?? [];
      list.push(item);
      map.set(item.vendorId, list);
    }
    return [...map.entries()].map(([vendorId, items]) => ({
      vendorId,
      vendorName: findVendor(vendorId)?.name ?? "Bakery",
      items,
      subtotal: items.reduce((s, i) => s + i.unitPrice * i.qty, 0),
      count: items.reduce((s, i) => s + i.qty, 0),
    }));
  }, [cart]);

  const coupon = coupons.find((c) => c.code.toLowerCase() === promoCode.trim().toLowerCase());
  const discount = coupon
    ? coupon.discountType === "percent"
      ? (cartTotal * coupon.discountValue) / 100
      : coupon.discountValue
    : 0;
  const loyaltyCredit = useLoyaltyPoints ? Math.min(loyalty.points / 100, cartTotal * 0.2) : 0;
  const delivery = cart.length ? 4.99 * groups.length : 0;
  const tax = Math.max(0, cartTotal - discount - loyaltyCredit) * 0.09;
  const total = Math.max(0, cartTotal - discount - loyaltyCredit + delivery + tax);
  const savings = discount + loyaltyCredit;

  return (
    <div className="relative flex h-full min-h-0 flex-col bg-background">
      <AppHeader
        large
        title="Cart"
        subtitle={
          cart.length ? (
            <p className="mt-1 text-[14px] text-muted-foreground">
              {cartCount} item{cartCount === 1 ? "" : "s"} · {groups.length} baker
              {groups.length === 1 ? "y" : "ies"}
            </p>
          ) : undefined
        }
      />
      <ScreenContainer tabBarPadding className={cart.length ? "pb-40" : undefined}>
        {cart.length === 0 ? (
          <EmptyState
            title="Your cart is empty"
            description="Browse local bakers and add something sweet."
            action={
              <Button full onClick={() => navigate({ to: "/explore" })}>
                Explore bakeries
              </Button>
            }
          />
        ) : (
          <div className="space-y-4 px-4 pb-4">
            {groups.map((g) => (
              <section key={g.vendorId} className="overflow-hidden rounded-2xl border-[0.5px] border-border bg-card shadow-[0_2px_8px_rgba(43,29,18,0.06)]">
                <Pressable
                  className="flex w-full items-center gap-3 border-b-[0.5px] border-border px-4 py-3 text-left"
                  onClick={() => navigate({ to: "/vendors/$id", params: { id: g.vendorId } })}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand/20 text-brand-pressed">
                    <Store size={16} strokeWidth={2.25} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[16px] font-semibold text-ink">{g.vendorName}</p>
                    <p className="text-[12px] text-muted-foreground">
                      {g.count} item{g.count === 1 ? "" : "s"} · {formatCurrency(g.subtotal)}
                    </p>
                  </div>
                  <ChevronRight size={18} className="shrink-0 text-muted-foreground" />
                </Pressable>

                <ul>
                  {g.items.map((item, idx) => {
                    const lineTotal = item.unitPrice * item.qty;
                    const image = imageForProduct({ id: item.productId, name: item.name });
                    return (
                      <li
                        key={item.id}
                        className={cn(
                          "flex gap-3 px-4 py-3.5",
                          idx > 0 && "border-t-[0.5px] border-border/80",
                        )}
                      >
                        <AppImage
                          src={image}
                          id={item.productId}
                          name={item.name}
                          alt={item.name}
                          className="h-[72px] w-[72px] shrink-0 rounded-xl object-cover bg-muted"
                        />
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="line-clamp-2 text-[15px] font-semibold leading-snug text-ink">
                                {item.name}
                              </p>
                              {item.variantLabels?.length ? (
                                <p className="mt-0.5 text-[12px] text-muted-foreground">
                                  {item.variantLabels.join(" · ")}
                                </p>
                              ) : null}
                              <p className="mt-1 text-[12px] tabular-nums text-muted-foreground">
                                {formatCurrency(item.unitPrice)} each
                              </p>
                            </div>
                            <p className="shrink-0 text-[15px] font-semibold tabular-nums text-ink">
                              {formatCurrency(lineTotal)}
                            </p>
                          </div>

                          <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                            <QuantityStepper
                              value={item.qty}
                              onChange={(n) => updateCartQty(item.id, n)}
                              className="scale-95 origin-left"
                            />
                            <Pressable
                              aria-label={`Remove ${item.name}`}
                              className="inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium text-muted-foreground transition-colors active:bg-muted"
                              onClick={() => removeFromCart(item.id)}
                            >
                              <Trash2 size={14} strokeWidth={2} />
                              Remove
                            </Pressable>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}

            {/* Promo */}
            <Card className="!p-0 overflow-hidden">
              <div className="flex items-center gap-2 border-b-[0.5px] border-border px-4 py-3">
                <Tag size={16} className="shrink-0 text-brand-pressed" />
                <p className="text-[14px] font-semibold text-ink">Promo code</p>
              </div>
              <div className="flex gap-2 p-3">
                <Input
                  placeholder="WELCOME15"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  className="flex-1"
                />
                <Button
                  variant="secondary"
                  disabled={!promoCode.trim()}
                  onClick={() => {
                    const code = promoCode.trim();
                    const match = coupons.find(
                      (c) => c.code.toLowerCase() === code.toLowerCase(),
                    );
                    if (match) pushToast("Promo applied", match.description);
                    else pushToast("Invalid code", "Try WELCOME15 or FREESHIP");
                  }}
                >
                  Apply
                </Button>
              </div>
              {coupon ? (
                <p className="border-t-[0.5px] border-border bg-muted/40 px-4 py-2.5 text-[13px] text-success">
                  {coupon.description}
                </p>
              ) : promoCode.trim() ? (
                <p className="border-t-[0.5px] border-border px-4 py-2.5 text-[13px] text-muted-foreground">
                  Code not found — try WELCOME15 or FREESHIP
                </p>
              ) : null}
            </Card>

            {/* Rewards */}
            <Card>
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-ink">House Rewards</p>
                  <p className="mt-0.5 text-[12px] text-muted-foreground">
                    {loyalty.points.toLocaleString()} pts · up to 20% off
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={useLoyaltyPoints}
                  aria-label="Use House Rewards"
                  onClick={() => setUseLoyaltyPoints(!useLoyaltyPoints)}
                  className={cn(
                    "relative h-8 w-[52px] shrink-0 rounded-full transition-colors active:opacity-70",
                    useLoyaltyPoints ? "bg-brand" : "bg-border",
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-transform",
                      useLoyaltyPoints ? "left-[22px]" : "left-1",
                    )}
                  />
                </button>
              </div>
            </Card>

            {/* Summary */}
            <Card>
              <p className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">
                Order summary
              </p>
              <Row label="Subtotal" value={formatCurrency(cartTotal)} />
              {discount > 0 && (
                <Row label="Promo" value={`−${formatCurrency(discount)}`} emphasize />
              )}
              {loyaltyCredit > 0 && (
                <Row label="Rewards" value={`−${formatCurrency(loyaltyCredit)}`} emphasize />
              )}
              <Row label={`Delivery · ${groups.length} stop${groups.length === 1 ? "" : "s"}`} value={formatCurrency(delivery)} />
              <Row label="Tax" value={formatCurrency(tax)} />
              <div className="mt-3 flex items-end justify-between border-t-[0.5px] border-border pt-3">
                <div>
                  <p className="text-[17px] font-semibold text-ink">Total</p>
                  {savings > 0 && (
                    <p className="mt-0.5 text-[12px] font-medium text-success">
                      You’re saving {formatCurrency(savings)}
                    </p>
                  )}
                </div>
                <p className="text-[20px] font-semibold tabular-nums text-ink">
                  {formatCurrency(total)}
                </p>
              </div>
            </Card>
          </div>
        )}
      </ScreenContainer>

      {cart.length > 0 && (
        <StickyBottomBar className="bottom-[calc(49px+env(safe-area-inset-bottom))]">
          <div className="mb-2.5 flex items-center justify-between gap-3 px-0.5">
            <p className="text-[13px] text-muted-foreground">
              {cartCount} item{cartCount === 1 ? "" : "s"} ready
            </p>
            <p className="text-[15px] font-semibold tabular-nums text-ink">
              {formatCurrency(total)}
            </p>
          </div>
          <Button full onClick={() => navigate({ to: "/checkout" })}>
            Checkout
          </Button>
        </StickyBottomBar>
      )}

      <MainTabBar active="cart" cartCount={cartCount} />
    </div>
  );
}

function Row({
  label,
  value,
  emphasize,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
}) {
  return (
    <div className="flex justify-between gap-3 py-1 text-[15px]">
      <span className={emphasize ? "text-success" : "text-muted-foreground"}>{label}</span>
      <span
        className={cn(
          "tabular-nums",
          emphasize ? "font-medium text-success" : "text-ink",
        )}
      >
        {value}
      </span>
    </div>
  );
}
