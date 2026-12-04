import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  AppHeader,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Pressable,
  ScreenContainer,
  Sheet,
} from "@/components/mobile";
import { useAppStore } from "@/lib/store";

export const Route = createFileRoute("/account/payments")({
  component: PaymentsScreen,
});

function PaymentsScreen() {
  const {
    paymentMethods,
    addPaymentMethod,
    setDefaultPayment,
    removePaymentMethod,
    pushToast,
  } = useAppStore();
  const [open, setOpen] = useState(false);
  const [brand, setBrand] = useState("Visa");
  const [number, setNumber] = useState("");
  const [expMonth, setExpMonth] = useState("12");
  const [expYear, setExpYear] = useState("2028");

  const save = () => {
    const digits = number.replace(/\D/g, "");
    if (digits.length < 4) {
      pushToast("Enter a card number");
      return;
    }
    addPaymentMethod({
      brand: brand.trim() || "Card",
      last4: digits.slice(-4),
      expMonth: Number(expMonth) || 12,
      expYear: Number(expYear) || 2028,
      isDefault: paymentMethods.length === 0,
    });
    pushToast("Card added");
    setNumber("");
    setOpen(false);
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
      <AppHeader title="Payment methods" back fallbackTo="/account" />
      <ScreenContainer padded className="space-y-3 pb-10">
        {paymentMethods.length === 0 ? (
          <EmptyState title="No cards" description="Add a card for one-tap checkout." />
        ) : (
          paymentMethods.map((p) => (
            <Card key={p.id} padded={false} className="overflow-hidden">
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-ink">
                      {p.brand} ···· {p.last4}
                    </p>
                    <p className="text-[13px] text-muted-foreground">
                      Expires {String(p.expMonth).padStart(2, "0")}/{p.expYear}
                    </p>
                  </div>
                  {p.isDefault && <Badge>Default</Badge>}
                </div>
                <div className="mt-3 flex gap-3">
                  {!p.isDefault && (
                    <Pressable
                      className="text-[13px] font-semibold text-brand-pressed"
                      onClick={() => {
                        setDefaultPayment(p.id);
                        pushToast("Default payment updated");
                      }}
                    >
                      Make default
                    </Pressable>
                  )}
                  <Pressable
                    className="text-[13px] font-semibold text-destructive"
                    onClick={() => {
                      removePaymentMethod(p.id);
                      pushToast("Card removed");
                    }}
                  >
                    Remove
                  </Pressable>
                </div>
              </div>
            </Card>
          ))
        )}
        <Button full variant="secondary" onClick={() => setOpen(true)}>
          Add payment method
        </Button>
      </ScreenContainer>

      <Sheet open={open} onClose={() => setOpen(false)} title="Add card">
        <div className="space-y-3 px-4 pb-6">
          <Input label="Brand" value={brand} onChange={(e) => setBrand(e.target.value)} />
          <Input
            label="Card number"
            type="tel"
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            placeholder="4242 4242 4242 4242"
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Exp month"
              type="tel"
              value={expMonth}
              onChange={(e) => setExpMonth(e.target.value)}
            />
            <Input
              label="Exp year"
              type="tel"
              value={expYear}
              onChange={(e) => setExpYear(e.target.value)}
            />
          </div>
          <Button full onClick={save}>
            Save card
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
