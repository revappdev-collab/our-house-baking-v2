import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  AppHeader,
  EmptyState,
  ProductCard,
  ScreenContainer,
  Skeleton,
  Button,
} from "@/components/mobile";
import { useAppStore, findVendor } from "@/lib/store";
import { getCategories, getProducts } from "@/services/api";
import type { Category, Product } from "@/services/types";

export const Route = createFileRoute("/category/$id")({
  component: CategoryScreen,
});

function CategoryScreen() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { addToCart, favoriteProductIds, toggleFavoriteProduct } = useAppStore();
  const [category, setCategory] = useState<Category | null>(null);
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      const [cats, products] = await Promise.all([getCategories(), getProducts({ category: id })]);
      if (!alive) return;
      setCategory(cats.find((c) => c.id === id) ?? null);
      setItems(products);
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [id]);

  return (
    <div className="flex min-h-dvh flex-col bg-background animate-page-slide-in">
      <AppHeader title={category?.name ?? "Category"} back fallbackTo="/home" />
      <ScreenContainer>
        {loading ? (
          <div className="grid grid-cols-2 gap-3 px-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-52 rounded-2xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title="Nothing here yet"
            description="Try another category or browse Explore."
            action={<Button full onClick={() => navigate({ to: "/explore" })}>Explore</Button>}
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 px-4 pb-6">
            {items.map((p) => (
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
        )}
      </ScreenContainer>
    </div>
  );
}
