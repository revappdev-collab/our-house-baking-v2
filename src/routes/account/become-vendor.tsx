import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppHeader, Button, Input, ScreenContainer } from "@/components/mobile";
import { useAppStore } from "@/lib/store";
import { getAiImage } from "@/img/ai";

export const Route = createFileRoute("/account/become-vendor")({
  component: BecomeVendorScreen,
});

function BecomeVendorScreen() {
  const { pushToast } = useAppStore();
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [email, setEmail] = useState("");
  const [story, setStory] = useState("");
  const [sent, setSent] = useState(false);

  const submit = () => {
    if (!name || !email) return;
    setSent(true);
    pushToast("Application received", "We’ll email you soon");
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
      <AppHeader title="Become a vendor" back fallbackTo="/account" />
      <ScreenContainer padded className="space-y-4 pb-10">
        <img
          src={getAiImage("vendor-cover-1")}
          alt=""
          className="h-40 w-full rounded-2xl object-cover"
        />
        <p className="text-[15px] leading-relaxed text-muted-foreground">
          Sell your cakes, breads, and pastries to neighbors across the Bay. Verified kitchens get
          featured placement and unified checkout.
        </p>
        {sent ? (
          <div className="rounded-2xl border-[0.5px] border-border bg-brand-tint p-4">
            <p className="font-semibold text-ink">Thanks — you’re on the list</p>
            <p className="mt-1 text-[14px] text-muted-foreground">
              Our partnerships team will reach out within a few business days.
            </p>
          </div>
        ) : (
          <>
            <Input label="Bakery name" value={name} onChange={(e) => setName(e.target.value)} />
            <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} />
            <Input
              label="Contact email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              label="Tell us about your kitchen"
              value={story}
              onChange={(e) => setStory(e.target.value)}
              placeholder="Specialties, capacity, certifications…"
            />
            <Button full disabled={!name || !email} onClick={submit}>
              Submit application
            </Button>
          </>
        )}
      </ScreenContainer>
    </div>
  );
}
