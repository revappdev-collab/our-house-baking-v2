import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  AppHeader,
  Button,
  Card,
  Chip,
  Input,
  ScreenContainer,
  Stepper,
  StickyBottomBar,
} from "@/components/mobile";
import { useAppStore } from "@/lib/store";
import { getAiImage } from "@/img/ai";
import { formatCurrency } from "@/utils/format";

export const Route = createFileRoute("/custom-order")({
  component: CustomOrderScreen,
});

const steps = ["Occasion", "Design", "Details", "Review"];
const occasions = ["Birthday", "Wedding", "Anniversary", "Baby shower", "Corporate", "Other"];
const sizes = [
  { id: "6", label: '6" (8 servings)', price: 48 },
  { id: "8", label: '8" (12 servings)', price: 68 },
  { id: "10", label: '10" (20 servings)', price: 98 },
];
const flavors = ["Vanilla", "Chocolate", "Red velvet", "Lemon", "Caramel"];
const frostings = ["Buttercream", "Swiss meringue", "Cream cheese", "Ganache"];

function CustomOrderScreen() {
  const navigate = useNavigate();
  const { pushToast, addToCart } = useAppStore();
  const [step, setStep] = useState(0);
  const [occasion, setOccasion] = useState("Birthday");
  const [size, setSize] = useState(sizes[1]);
  const [flavor, setFlavor] = useState(flavors[0]);
  const [frosting, setFrosting] = useState(frostings[0]);
  const [message, setMessage] = useState("");
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState("");

  const total = size.price + (message ? 4 : 0);

  const submit = () => {
    addToCart({
      productId: "custom-cake",
      vendorId: "v9",
      name: `Custom ${occasion} cake`,
      image: getAiImage("banner-custom-cake"),
      unitPrice: total,
      qty: 1,
      variantLabels: [size.label, flavor, frosting],
      addOnLabels: message ? [`Message: ${message}`] : undefined,
      notes: [date && `Needed by ${date}`, notes].filter(Boolean).join(" · ") || undefined,
    });
    pushToast("Custom cake added", "Review in cart");
    navigate({ to: "/cart" });
  };

  return (
    <div className="flex min-h-dvh flex-col bg-background animate-page-slide-in">
      <AppHeader title="Custom cake studio" back fallbackTo="/home" />
      <div className="px-4 pb-3">
        <Stepper steps={steps} current={step} />
      </div>
      <ScreenContainer padded className="pb-28">
        <img
          src={getAiImage("banner-custom-cake")}
          alt=""
          className="mb-4 h-40 w-full rounded-2xl object-cover"
        />
        {step === 0 && (
          <div>
            <h2 className="mb-3 text-[20px] font-semibold">What’s the occasion?</h2>
            <div className="flex flex-wrap gap-2">
              {occasions.map((o) => (
                <Chip key={o} active={occasion === o} onClick={() => setOccasion(o)}>
                  {o}
                </Chip>
              ))}
            </div>
          </div>
        )}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <p className="mb-2 text-[13px] font-medium uppercase text-muted-foreground">Size</p>
              <div className="flex flex-col gap-2">
                {sizes.map((s) => (
                  <Card
                    key={s.id}
                    onClick={() => setSize(s)}
                    className={size.id === s.id ? "ring-2 ring-brand" : ""}
                  >
                    <div className="flex justify-between">
                      <span className="font-semibold">{s.label}</span>
                      <span className="tabular-nums">{formatCurrency(s.price)}</span>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-[13px] font-medium uppercase text-muted-foreground">Flavor</p>
              <div className="flex flex-wrap gap-2">
                {flavors.map((f) => (
                  <Chip key={f} active={flavor === f} onClick={() => setFlavor(f)}>
                    {f}
                  </Chip>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-[13px] font-medium uppercase text-muted-foreground">Frosting</p>
              <div className="flex flex-wrap gap-2">
                {frostings.map((f) => (
                  <Chip key={f} active={frosting === f} onClick={() => setFrosting(f)}>
                    {f}
                  </Chip>
                ))}
              </div>
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4">
            <Input
              label="Cake message (optional)"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Happy Birthday!"
            />
            <Input
              label="Needed by"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <Input
              label="Notes for the baker"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Colors, dietary needs…"
            />
          </div>
        )}
        {step === 3 && (
          <Card>
            <p className="text-[18px] font-semibold text-ink">{occasion} cake</p>
            <ul className="mt-3 space-y-1 text-[14px] text-muted-foreground">
              <li>{size.label}</li>
              <li>
                {flavor} · {frosting}
              </li>
              {message && <li>Message: “{message}”</li>}
              {date && <li>Needed by {date}</li>}
              {notes && <li>{notes}</li>}
            </ul>
            <p className="mt-4 text-[22px] font-semibold tabular-nums">{formatCurrency(total)}</p>
            <p className="text-[12px] text-muted-foreground">Fulfilled by Fog City Frosting</p>
          </Card>
        )}
      </ScreenContainer>
      <StickyBottomBar>
        {step < 3 ? (
          <Button full onClick={() => setStep((s) => s + 1)}>
            Next
          </Button>
        ) : (
          <Button full onClick={submit}>
            Add to cart · {formatCurrency(total)}
          </Button>
        )}
      </StickyBottomBar>
    </div>
  );
}
