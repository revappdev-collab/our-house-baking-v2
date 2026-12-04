import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  AppHeader,
  Chip,
  EmptyState,
  ProductCard,
  ScreenContainer,
  SearchBar,
  SegmentedControl,
  Sheet,
  Skeleton,
  VendorCard,
  Button,
} from "@/components/mobile";
import { MainTabBar } from "@/navigation/tabs";
import { useAppStore, findVendor } from "@/lib/store";
import { getCategories, getProducts, getVendors, search } from "@/services/api";
import type { Category, DietaryTag, Product, Vendor } from "@/services/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/explore")({
  component: ExploreScreen,
});

type Tab = "products" | "vendors" | "map";

const dietaryOptions: DietaryTag[] = [
  "gluten-free",
  "vegan",
  "vegetarian",
  "nut-free",
  "dairy-free",
];

function ExploreScreen() {
  const navigate = useNavigate();
  const {
    cartCount,
    addToCart,
    favoriteProductIds,
    favoriteVendorIds,
    toggleFavoriteProduct,
    toggleFavoriteVendor,
  } = useAppStore();

  const [tab, setTab] = useState<Tab>("products");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [dietary, setDietary] = useState<DietaryTag[]>([]);
  const [mapVendor, setMapVendor] = useState<Vendor | null>(null);

  const load = async () => {
    setLoading(true);
    const [p, v, c] = await Promise.all([getProducts(), getVendors(), getCategories()]);
    setProducts(p);
    setVendors(v);
    setCategories(c);
    setMapVendor(v[0] ?? null);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    if (!q.trim()) return;
    const t = window.setTimeout(async () => {
      const res = await search(q);
      setProducts(res.products);
      setVendors(res.vendors);
    }, 220);
    return () => clearTimeout(t);
  }, [q]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (selectedCat && p.category !== selectedCat) return false;
      if (dietary.length && !dietary.every((d) => p.dietary.includes(d))) return false;
      return true;
    });
  }, [products, selectedCat, dietary]);

  return (
    <div className="relative flex h-full min-h-0 flex-col bg-background">
      <AppHeader large title="Explore" />
      <div className="space-y-2.5 px-4 pb-2 pt-1">
        <SearchBar value={q} onChange={setQ} onFilter={() => setFiltersOpen(true)} />
        <SegmentedControl
          value={tab}
          onChange={setTab}
          options={[
            { value: "products", label: "Products" },
            { value: "vendors", label: "Vendors" },
            { value: "map", label: "Map" },
          ]}
        />
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          <Chip active={!selectedCat} onClick={() => setSelectedCat(null)}>
            All
          </Chip>
          {categories.map((c) => (
            <Chip
              key={c.id}
              active={selectedCat === c.id}
              onClick={() => setSelectedCat(c.id)}
            >
              {c.name}
            </Chip>
          ))}
        </div>
      </div>

      <ScreenContainer tabBarPadding scroll={tab !== "map"} className={tab === "map" ? "overflow-hidden" : undefined}>
        {loading ? (
          <div className="grid grid-cols-2 gap-3 px-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-52 rounded-2xl" />
            ))}
          </div>
        ) : tab === "products" ? (
          filteredProducts.length === 0 ? (
            <EmptyState title="No products" description="Try clearing filters or a different search." />
          ) : (
            <div className="grid grid-cols-2 gap-3 px-4 pb-4">
              {filteredProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  vendorName={findVendor(p.vendorId)?.name}
                  favorited={favoriteProductIds.includes(p.id)}
                  onFavorite={() => toggleFavoriteProduct(p.id)}
                  onClick={() => navigate({ to: "/products/$id", params: { id: p.id } })}
                  onAdd={() =>
                    addToCart({
                      productId: p.id,
                      vendorId: p.vendorId,
                      name: p.name,
                      image: p.image,
                      unitPrice: p.price,
                      qty: 1,
                    })
                  }
                />
              ))}
            </div>
          )
        ) : tab === "vendors" ? (
          vendors.length === 0 ? (
            <EmptyState title="No vendors" description="Try another search nearby." />
          ) : (
            <div className="flex flex-col gap-3 px-4 pb-4">
              {vendors.map((v) => (
                <VendorCard
                  key={v.id}
                  className="w-full"
                  vendor={v}
                  sponsored={v.isSponsored}
                  favorited={favoriteVendorIds.includes(v.id)}
                  onFavorite={() => toggleFavoriteVendor(v.id)}
                  onClick={() => navigate({ to: "/vendors/$id", params: { id: v.id } })}
                />
              ))}
            </div>
          )
        ) : (
          <MapTab
            vendors={vendors}
            selected={mapVendor}
            onSelect={setMapVendor}
            onOpen={(id) => navigate({ to: "/vendors/$id", params: { id } })}
          />
        )}
      </ScreenContainer>

      <Sheet open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filters">
        <div className="space-y-4 px-4 pb-6">
          <p className="text-[13px] font-medium uppercase tracking-wide text-muted-foreground">
            Dietary
          </p>
          <div className="flex flex-wrap gap-2">
            {dietaryOptions.map((d) => (
              <Chip
                key={d}
                active={dietary.includes(d)}
                onClick={() =>
                  setDietary((prev) =>
                    prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d],
                  )
                }
              >
                {d}
              </Chip>
            ))}
          </div>
          <Button
            full
            onClick={() => {
              setFiltersOpen(false);
            }}
          >
            Apply filters
          </Button>
          <Button
            full
            variant="text"
            onClick={() => {
              setDietary([]);
              setSelectedCat(null);
            }}
          >
            Clear all
          </Button>
        </div>
      </Sheet>

      <MainTabBar active="explore" cartCount={cartCount} />
    </div>
  );
}

function MapTab({
  vendors,
  selected,
  onSelect,
  onOpen,
}: {
  vendors: Vendor[];
  selected: Vendor | null;
  onSelect: (v: Vendor) => void;
  onOpen: (id: string) => void;
}) {
  return (
    <div className="relative mx-4 mb-4 h-[calc(100dvh-260px)] min-h-[360px] overflow-hidden rounded-2xl border-[0.5px] border-border">
      <div className="absolute inset-0 bg-gradient-to-br from-brand-tint via-[#f0e4d0] to-brand-tint2" />
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(rgba(43,29,18,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(43,29,18,0.08) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      {vendors.slice(0, 8).map((v, i) => {
        const left = 12 + ((i * 17) % 70);
        const top = 14 + ((i * 23) % 55);
        const active = selected?.id === v.id;
        return (
          <button
            key={v.id}
            type="button"
            aria-label={v.name}
            onClick={() => onSelect(v)}
            className={cn(
              "absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow touch-manipulation active:opacity-60",
              active ? "bg-brand-pressed scale-125" : "bg-brand",
            )}
            style={{ left: `${left}%`, top: `${top}%` }}
          />
        );
      })}
      {selected && (
        <div className="absolute inset-x-3 bottom-3">
          <VendorCard
            className="w-full shadow-lg"
            vendor={selected}
            sponsored={selected.isSponsored}
            onClick={() => onOpen(selected.id)}
          />
        </div>
      )}
    </div>
  );
}
