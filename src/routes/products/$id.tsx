import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Heart, ShoppingBag } from "lucide-react";
import {
  AppHeader,
  Badge,
  Button,
  Chip,
  EmptyState,
  ImageCarousel,
  Pressable,
  QuantityStepper,
  Rating,
  ScreenContainer,
  Skeleton,
  StickyBottomBar,
} from "@/components/mobile";
import { useAppStore, findVendor } from "@/lib/store";
import { getProduct, getReviews } from "@/services/api";
import type { Product, Review } from "@/services/types";
import { formatCurrency } from "@/utils/format";

export const Route = createFileRoute("/products/$id")({
  component: ProductDetailScreen,
});

function ProductDetailScreen() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { addToCart, favoriteProductIds, toggleFavoriteProduct, cartCount } = useAppStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [variantSel, setVariantSel] = useState<Record<string, string>>({});
  const [addOnSel, setAddOnSel] = useState<string[]>([]);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    let alive = true;
    setJustAdded(false);
    (async () => {
      setLoading(true);
      const [p, r] = await Promise.all([getProduct(id), getReviews({ productId: id })]);
      if (!alive) return;
      setProduct(p);
      setReviews(r);
      if (p) {
        const initial: Record<string, string> = {};
        p.variants.forEach((v) => {
          initial[v.id] = v.options[0]?.id ?? "";
        });
        setVariantSel(initial);
      }
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [id]);

  const unitPrice = useMemo(() => {
    if (!product) return 0;
    let price = product.price;
    for (const v of product.variants) {
      const opt = v.options.find((o) => o.id === variantSel[v.id]);
      price += opt?.priceDelta ?? 0;
    }
    for (const a of product.addOns) {
      if (addOnSel.includes(a.id)) price += a.price;
    }
    return price;
  }, [product, variantSel, addOnSel]);

  if (loading) {
    return (
      <div className="flex h-full min-h-0 flex-col overflow-hidden bg-background">
        <AppHeader title="Product" back />
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
          <Skeleton className="aspect-square w-full rounded-2xl" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex h-full min-h-0 flex-col bg-background">
        <AppHeader title="Product" back />
        <EmptyState
          title="Product not found"
          action={
            <Button full onClick={() => navigate({ to: "/explore" })}>
              Explore
            </Button>
          }
        />
      </div>
    );
  }

  const vendor = findVendor(product.vendorId);
  const fav = favoriteProductIds.includes(product.id);
  const images = product.images.length ? product.images : [product.image];
  const variantLabels = product.variants
    .map((v) => v.options.find((o) => o.id === variantSel[v.id])?.label)
    .filter(Boolean) as string[];
  const addOnLabels = product.addOns.filter((a) => addOnSel.includes(a.id)).map((a) => a.name);

  const handleAdd = () => {
    addToCart({
      productId: product.id,
      vendorId: product.vendorId,
      name: product.name,
      image: product.image,
      unitPrice,
      qty,
      variantLabels,
      addOnLabels,
    });
    setJustAdded(true);
  };

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-background animate-page-push">
      <AppHeader
        title={product.name}
        back
        right={
          <>
            <Pressable
              aria-label="Cart"
              className="relative flex h-11 w-11 items-center justify-center"
              onClick={() => navigate({ to: "/cart" })}
            >
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <Badge className="absolute right-1 top-1 min-w-[16px] px-1">{cartCount}</Badge>
              )}
            </Pressable>
            <Pressable
              aria-label="Favorite"
              className="flex h-11 w-11 items-center justify-center"
              onClick={() => toggleFavoriteProduct(product.id)}
            >
              <Heart size={20} className={fav ? "fill-destructive text-destructive" : ""} />
            </Pressable>
          </>
        }
      />
      <ScreenContainer className="min-h-0 flex-1 pb-28">
        <ImageCarousel
          images={images}
          aspect="aspect-square"
          id={product.id}
          name={product.name}
          category={product.category}
        />
        <div className="space-y-4 px-4 pt-4 pb-6">
          <div>
            <div className="flex flex-wrap gap-1">
              {product.dietary.map((d) => (
                <Badge key={d} tone="muted">
                  {d}
                </Badge>
              ))}
              {product.stockStatus === "low_stock" && <Badge tone="danger">Low stock</Badge>}
              {product.stockStatus === "preorder" && <Badge tone="brand">Preorder</Badge>}
            </div>
            <h1 className="mt-2 font-display text-[26px] font-bold leading-tight text-ink">
              {product.name}
            </h1>
            {vendor && (
              <Pressable
                className="mt-1 text-[14px] font-medium text-brand-pressed"
                onClick={() => navigate({ to: "/vendors/$id", params: { id: vendor.id } })}
              >
                {vendor.name}
              </Pressable>
            )}
            <div className="mt-2 flex items-center gap-3">
              <span className="text-[22px] font-semibold tabular-nums text-ink">
                {formatCurrency(unitPrice)}
              </span>
              {product.compareAtPrice && (
                <span className="text-[14px] text-muted-foreground line-through">
                  {formatCurrency(product.compareAtPrice)}
                </span>
              )}
              <Rating value={product.rating} count={product.reviewCount} />
            </div>
            <p className="mt-1 text-[13px] text-muted-foreground">Prep ~{product.prepTimeMins} min</p>
          </div>

          <p className="text-[15px] leading-relaxed text-muted-foreground">{product.description}</p>

          {product.variants.map((v) => (
            <div key={v.id}>
              <p className="mb-2 text-[13px] font-medium uppercase text-muted-foreground">{v.name}</p>
              <div className="flex flex-wrap gap-2">
                {v.options.map((o) => (
                  <Chip
                    key={o.id}
                    active={variantSel[v.id] === o.id}
                    onClick={() => setVariantSel((s) => ({ ...s, [v.id]: o.id }))}
                  >
                    {o.label}
                    {o.priceDelta ? ` (+${formatCurrency(o.priceDelta)})` : ""}
                  </Chip>
                ))}
              </div>
            </div>
          ))}

          {product.addOns.length > 0 && (
            <div>
              <p className="mb-2 text-[13px] font-medium uppercase text-muted-foreground">Add-ons</p>
              <div className="flex flex-wrap gap-2">
                {product.addOns.map((a) => (
                  <Chip
                    key={a.id}
                    active={addOnSel.includes(a.id)}
                    onClick={() =>
                      setAddOnSel((prev) =>
                        prev.includes(a.id) ? prev.filter((x) => x !== a.id) : [...prev, a.id],
                      )
                    }
                  >
                    {a.name} (+{formatCurrency(a.price)})
                  </Chip>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="mb-2 text-[13px] font-medium uppercase text-muted-foreground">Quantity</p>
            <QuantityStepper value={qty} onChange={setQty} />
          </div>

          {(product.allergens.length > 0 || product.ingredients.length > 0) && (
            <div className="rounded-2xl border-[0.5px] border-border bg-card p-4 text-[14px]">
              {product.allergens.length > 0 && (
                <p>
                  <span className="font-semibold">Allergens: </span>
                  {product.allergens.join(", ")}
                </p>
              )}
              {product.ingredients.length > 0 && (
                <p className="mt-2 text-muted-foreground">
                  <span className="font-semibold text-ink">Ingredients: </span>
                  {product.ingredients.join(", ")}
                </p>
              )}
            </div>
          )}

          {product.subscriptionEligible && (
            <Button full variant="secondary" onClick={() => navigate({ to: "/subscriptions" })}>
              Subscribe & save
            </Button>
          )}

          {reviews.length > 0 && (
            <div>
              <p className="mb-2 text-[17px] font-semibold">Reviews</p>
              <div className="space-y-3">
                {reviews.slice(0, 3).map((r) => (
                  <div key={r.id} className="rounded-xl bg-muted/50 p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{r.userName}</span>
                      <Rating value={r.rating} size={12} />
                    </div>
                    <p className="mt-1 text-[13px] text-muted-foreground">{r.body}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </ScreenContainer>

      <StickyBottomBar>
        {justAdded ? (
          <div className="flex gap-2">
            <Button full variant="secondary" className="flex-1" onClick={handleAdd}>
              Add more
            </Button>
            <Button full className="flex-[1.2]" onClick={() => navigate({ to: "/cart" })}>
              View Cart · {cartCount}
            </Button>
          </div>
        ) : (
          <Button full onClick={handleAdd}>
            Add to cart · {formatCurrency(unitPrice * qty)}
          </Button>
        )}
      </StickyBottomBar>
    </div>
  );
}
