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

export const Route = createFileRoute("/explore")({
  component: ExploreScreen,
});

type Tab = "products" | "vendors";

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

  const load = async () => {
    setLoading(true);
    const [p, v, c] = await Promise.all([getProducts(), getVendors(), getCategories()]);
    setProducts(p);
    setVendors(v);
    setCategories(c);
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

      <ScreenContainer tabBarPadding>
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
        ) : vendors.length === 0 ? (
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
