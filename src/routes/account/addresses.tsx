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

export const Route = createFileRoute("/account/addresses")({
  component: AddressesScreen,
});

function AddressesScreen() {
  const { addresses, addAddress, setDefaultAddress, removeAddress, pushToast } = useAppStore();
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState("Home");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("CA");
  const [zip, setZip] = useState("");

  const reset = () => {
    setLabel("Home");
    setLine1("");
    setLine2("");
    setCity("");
    setState("CA");
    setZip("");
  };

  const save = () => {
    if (!line1.trim() || !city.trim() || !zip.trim()) {
      pushToast("Add street, city, and ZIP");
      return;
    }
    addAddress({
      label: label.trim() || "Address",
      line1: line1.trim(),
      line2: line2.trim() || undefined,
      city: city.trim(),
      state: state.trim() || "CA",
      zip: zip.trim(),
      isDefault: addresses.length === 0,
    });
    pushToast("Address saved");
    reset();
    setOpen(false);
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
      <AppHeader title="Addresses" back fallbackTo="/account" />
      <ScreenContainer padded className="space-y-3 pb-10">
        {addresses.length === 0 ? (
          <EmptyState
            title="No addresses"
            description="Add a delivery address to checkout faster."
          />
        ) : (
          addresses.map((a) => (
            <Card key={a.id} padded={false} className="overflow-hidden">
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{a.label}</p>
                    <p className="mt-1 text-[14px] text-muted-foreground">
                      {a.line1}
                      {a.line2 ? `, ${a.line2}` : ""}
                    </p>
                    <p className="text-[14px] text-muted-foreground">
                      {a.city}, {a.state} {a.zip}
                    </p>
                  </div>
                  {a.isDefault && <Badge>Default</Badge>}
                </div>
                <div className="mt-3 flex gap-3">
                  {!a.isDefault && (
                    <Pressable
                      className="text-[13px] font-semibold text-brand-pressed"
                      onClick={() => {
                        setDefaultAddress(a.id);
                        pushToast("Default address updated");
                      }}
                    >
                      Make default
                    </Pressable>
                  )}
                  <Pressable
                    className="text-[13px] font-semibold text-destructive"
                    onClick={() => {
                      removeAddress(a.id);
                      pushToast("Address removed");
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
          Add address
        </Button>
      </ScreenContainer>

      <Sheet open={open} onClose={() => setOpen(false)} title="New address">
        <div className="space-y-3 px-4 pb-6">
          <Input label="Label" value={label} onChange={(e) => setLabel(e.target.value)} />
          <Input label="Street" value={line1} onChange={(e) => setLine1(e.target.value)} />
          <Input
            label="Apt / suite (optional)"
            value={line2}
            onChange={(e) => setLine2(e.target.value)}
          />
          <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="State" value={state} onChange={(e) => setState(e.target.value)} />
            <Input label="ZIP" value={zip} onChange={(e) => setZip(e.target.value)} />
          </div>
          <Button full onClick={save}>
            Save address
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
