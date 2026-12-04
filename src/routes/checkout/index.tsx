import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  AppHeader,
  Button,
  Card,
  Chip,
  EmptyState,
  ScreenContainer,
  Stepper,
  StickyBottomBar,
  TimeSlotPicker,
} from "@/components/mobile";
import { useAppStore, findVendor } from "@/lib/store";
import { formatCurrency } from "@/utils/format";
import { imageForProduct } from "@/utils/product-image";
import type { Order } from "@/services/types";

export const Route = createFileRoute("/checkout/")({
  component: CheckoutScreen,
});

const steps = ["Delivery", "Payment", "Review"];
const slots = ["ASAP", "11:00 AM", "12:30 PM", "2:00 PM", "5:00 PM", "7:00 PM"];

function CheckoutScreen() {
  const navigate = useNavigate();
  const {
    cart,
    cartTotal,
    addresses,
    paymentMethods,
    placeOrder,
    promoCode,
    coupons,
    useLoyaltyPoints,
    loyalty,
  } = useAppStore();

  const [step, setStep] = useState(0);
  const [addressId, setAddressId] = useState(addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id);
  const [paymentId, setPaymentId] = useState(
    paymentMethods.find((p) => p.isDefault)?.id ?? paymentMethods[0]?.id,
  );
  const [slot, setSlot] = useState("ASAP");
  const [tip, setTip] = useState(5);
  const [placing, setPlacing] = useState(false);

  const address = addresses.find((a) => a.id === addressId);
  const payment = paymentMethods.find((p) => p.id === paymentId);
  const coupon = coupons.find((c) => c.code.toLowerCase() === promoCode.trim().toLowerCase());
  const discount = coupon
    ? coupon.discountType === "percent"
      ? (cartTotal * coupon.discountValue) / 100
      : coupon.discountValue
    : 0;
  const loyaltyCredit = useLoyaltyPoints ? Math.min(loyalty.points / 100, cartTotal * 0.2) : 0;
  const vendorCount = useMemo(() => new Set(cart.map((c) => c.vendorId)).size, [cart]);
  const delivery = cart.length ? 4.99 * Math.max(1, vendorCount) : 0;
  const tax = Math.max(0, cartTotal - discount - loyaltyCredit) * 0.09;
  const total = Math.max(0, cartTotal - discount - loyaltyCredit + delivery + tax + tip);

  const place = () => {
    if (!cart.length || !address || !payment) return;
    setPlacing(true);
    const byVendor = new Map<string, typeof cart>();
    for (const item of cart) {
      const list = byVendor.get(item.vendorId) ?? [];
      list.push(item);
      byVendor.set(item.vendorId, list);
    }
    let firstId = "";
    for (const [vendorId, items] of byVendor) {
      const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
      const share = cartTotal > 0 ? subtotal / cartTotal : 1 / byVendor.size;
      const order: Order = {
        id: `ord-${Date.now()}-${vendorId}`,
        vendorId,
        vendorName: findVendor(vendorId)?.name ?? "Bakery",
        status: "placed",
        placedAt: new Date().toISOString(),
        estimatedReadyAt: new Date(Date.now() + 90 * 60_000).toISOString(),
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          qty: i.qty,
          unitPrice: i.unitPrice,
          image: imageForProduct({ id: i.productId, name: i.name }),
          variantLabels: i.variantLabels,
        })),
        subtotal,
        deliveryFee: delivery * share,
        tax: tax * share,
        tip: tip * share,
        total: total * share,
        addressId: address.id,
        addressSummary: `${address.line1}, ${address.city}`,
        paymentSummary: `${payment.brand} ••${payment.last4}`,
        trackingNote: "Waiting for bakery confirmation",
      };
      if (!firstId) firstId = order.id;
      placeOrder(order);
    }
    setPlacing(false);
    navigate({ to: "/checkout/success", search: { orderId: firstId } });
  };

  if (!cart.length) {
    return (
      <div className="flex min-h-dvh flex-col bg-background animate-page-slide-in">
        <AppHeader title="Checkout" back fallbackTo="/cart" />
        <EmptyState
          title="Nothing to checkout"
          action={<Button full onClick={() => navigate({ to: "/cart" })}>Back to cart</Button>}
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background animate-page-slide-in">
      <AppHeader title="Checkout" back fallbackTo="/cart" />
      <div className="px-4 pb-3">
        <Stepper steps={steps} current={step} />
      </div>
      <ScreenContainer className="pb-28" padded>
        {step === 0 && (
          <div className="space-y-4">
            <p className="text-[13px] font-medium uppercase text-muted-foreground">Address</p>
            {addresses.map((a) => (
              <Card key={a.id} onClick={() => setAddressId(a.id)} className={addressId === a.id ? "ring-2 ring-brand" : ""}>
                <p className="font-semibold text-ink">{a.label}</p>
                <p className="text-[14px] text-muted-foreground">
                  {a.line1}
                  {a.line2 ? `, ${a.line2}` : ""} · {a.city}, {a.state} {a.zip}
                </p>
              </Card>
            ))}
            <p className="text-[13px] font-medium uppercase text-muted-foreground">Time</p>
            <TimeSlotPicker slots={slots} value={slot} onChange={setSlot} />
          </div>
        )}
        {step === 1 && (
          <div className="space-y-4">
            <p className="text-[13px] font-medium uppercase text-muted-foreground">Payment</p>
            {paymentMethods.map((p) => (
              <Card
                key={p.id}
                onClick={() => setPaymentId(p.id)}
                className={paymentId === p.id ? "ring-2 ring-brand" : ""}
              >
                <p className="font-semibold text-ink">
                  {p.brand} ···· {p.last4}
                </p>
                <p className="text-[13px] text-muted-foreground">
                  Exp {p.expMonth}/{p.expYear}
                </p>
              </Card>
            ))}
            <p className="text-[13px] font-medium uppercase text-muted-foreground">Tip</p>
            <div className="flex flex-wrap gap-2">
              {[0, 3, 5, 8, 12].map((t) => (
                <Chip key={t} active={tip === t} onClick={() => setTip(t)}>
                  {t === 0 ? "No tip" : formatCurrency(t)}
                </Chip>
              ))}
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4">
            <Card>
              <p className="font-semibold text-ink">Deliver to</p>
              <p className="mt-1 text-[14px] text-muted-foreground">
                {address?.line1}, {address?.city} · {slot}
              </p>
            </Card>
            <Card>
              <p className="font-semibold text-ink">Pay with</p>
              <p className="mt-1 text-[14px] text-muted-foreground">
                {payment?.brand} ···· {payment?.last4}
              </p>
            </Card>
            <Card>
              {cart.map((i) => (
                <div key={i.id} className="flex justify-between py-1.5 text-[14px]">
                  <span className="truncate pr-3">
                    {i.qty}× {i.name}
                  </span>
                  <span className="tabular-nums">{formatCurrency(i.unitPrice * i.qty)}</span>
                </div>
              ))}
              <div className="mt-2 space-y-1 border-t-[0.5px] border-border pt-2 text-[14px]">
                <Row label="Subtotal" value={formatCurrency(cartTotal)} />
                {discount > 0 && <Row label="Promo" value={`−${formatCurrency(discount)}`} />}
                {loyaltyCredit > 0 && (
                  <Row label="Rewards" value={`−${formatCurrency(loyaltyCredit)}`} />
                )}
                <Row label="Delivery" value={formatCurrency(delivery)} />
                <Row label="Tax" value={formatCurrency(tax)} />
                <Row label="Tip" value={formatCurrency(tip)} />
                <div className="flex justify-between pt-1 text-[17px] font-semibold">
                  <span>Total</span>
                  <span className="tabular-nums">{formatCurrency(total)}</span>
                </div>
              </div>
            </Card>
          </div>
        )}
      </ScreenContainer>
      <StickyBottomBar>
        {step < 2 ? (
          <Button full onClick={() => setStep((s) => s + 1)}>
            Continue
          </Button>
        ) : (
          <Button full loading={placing} onClick={place}>
            Place order · {formatCurrency(total)}
          </Button>
        )}
      </StickyBottomBar>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}
