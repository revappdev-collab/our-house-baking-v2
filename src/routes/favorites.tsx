import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  AppHeader,
  EmptyState,
  ProductCard,
  ScreenContainer,
  SegmentedControl,
  VendorCard,
  Button,
} from "@/components/mobile";
import { useAppStore, findProduct, findVendor } from "@/lib/store";

export const Route = createFileRoute("/favorites")({
  component: FavoritesScreen,
});

function FavoritesScreen() {
  const navigate = useNavigate();
  const {
    favoriteProductIds,
    favoriteVendorIds,
    toggleFavoriteProduct,
    toggleFavoriteVendor,
    addToCart,
  } = useAppStore();
  const [seg, setSeg] = useState<"products" | "vendors">("products");

  const products = favoriteProductIds.map(findProduct).filter(Boolean);
  const vendors = favoriteVendorIds.map(findVendor).filter(Boolean);

  return (
    <div className="relative flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
      <AppHeader title="Favorites" back fallbackTo="/account" />
      <div className="px-4 pb-3 pt-1">
        <SegmentedControl
          value={seg}
          onChange={setSeg}
          options={[
            { value: "products", label: "Products" },
            { value: "vendors", label: "Vendors" },
          ]}
        />
      </div>
      <ScreenContainer className="pb-8">
        {seg === "products" ? (
          products.length === 0 ? (
            <EmptyState
              title="No favorite products"
              description="Tap the heart on any treat to save it here."
              action={<Button full onClick={() => navigate({ to: "/explore" })}>Explore</Button>}
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 px-4 pb-6">
              {products.map((p) =>
                p ? (
                  <ProductCard
                    key={p.id}
                    product={p}
                    vendorName={findVendor(p.vendorId)?.name}
                    favorited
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
                ) : null,
              )}
            </div>
          )
        ) : vendors.length === 0 ? (
          <EmptyState
            title="No favorite bakers"
            description="Save kitchens you love for quick access."
            action={<Button full onClick={() => navigate({ to: "/explore" })}>Explore</Button>}
          />
        ) : (
          <div className="flex flex-col gap-3 px-4 pb-6">
            {vendors.map((v) =>
              v ? (
                <VendorCard
                  key={v.id}
                  className="w-full"
                  vendor={v}
                  favorited
                  onFavorite={() => toggleFavoriteVendor(v.id)}
                  onClick={() => navigate({ to: "/vendors/$id", params: { id: v.id } })}
                />
              ) : null,
            )}
          </div>
        )}
      </ScreenContainer>
    </div>
  );
}
