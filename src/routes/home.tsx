import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  Bell,
  Heart,
  MapPin,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import {
  AppHeader,
  AppImage,
  Badge,
  Button,
  Card,
  Pressable,
  ProductCard,
  Rating,
  ScreenContainer,
  SearchBar,
  SectionHeader,
  Skeleton,
  VendorCard,
} from "@/components/mobile";
import { MainTabBar } from "@/navigation/tabs";
import { useAppStore, findVendor } from "@/lib/store";
import {
  getBanners,
  getCategories,
  getFreshToday,
  getRecommendations,
  getTopVendors,
  getVendors,
} from "@/services/api";
import { products, vendors } from "@/services/mock-data";
import type { Banner, Category, Product, Vendor } from "@/services/types";
import { formatCurrency } from "@/utils/format";
import { getAiImage } from "@/img/ai";

export const Route = createFileRoute("/home")({
  component: HomeScreen,
});

function HomeScreen() {
  const navigate = useNavigate();
  const {
    cartCount,
    unreadCount,
    loyalty,
    addToCart,
    favoriteProductIds,
    favoriteVendorIds,
    toggleFavoriteProduct,
    toggleFavoriteVendor,
    addresses,
    orders,
  } = useAppStore();

  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [fresh, setFresh] = useState<Product[]>([]);
  const [top, setTop] = useState<Vendor[]>([]);
  const [recs, setRecs] = useState<Array<{ product: Product; reason: string }>>([]);
  const [sponsored, setSponsored] = useState<Vendor[]>([]);
  const [newVendors, setNewVendors] = useState<Vendor[]>([]);

  const load = async () => {
    setLoading(true);
    const [b, c, f, t, r, s, n] = await Promise.all([
      getBanners(),
      getCategories(),
      getFreshToday(),
      getTopVendors(),
      getRecommendations(),
      getVendors({ sponsored: true }),
      getVendors({ isNew: true }),
    ]);
    setBanners(b);
    setCats(c);
    setFresh(f);
    setTop(t);
    setRecs(r);
    setSponsored(s);
    setNewVendors(n.length ? n : vendors.filter((v) => v.isNew || v.distanceMi > 2).slice(0, 4));
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0];
  const pastDelivered = orders.filter((o) => o.status === "delivered");
  const progress =
    loyalty.nextTierAt && loyalty.nextTier
      ? Math.min(1, loyalty.points / loyalty.nextTierAt)
      : 1;

  return (
    <div className="relative flex h-full min-h-0 flex-col bg-background">
      <AppHeader
        large
        title="Our House"
        subtitle={
          <Pressable
            className="mt-1 inline-flex items-center gap-1 text-[14px] text-muted-foreground"
            onClick={() => navigate({ to: "/account/addresses" })}
          >
            <MapPin size={14} className="text-brand-pressed" />
            <span className="truncate">
              {defaultAddr ? `${defaultAddr.line1}, ${defaultAddr.city}` : "Set delivery location"}
            </span>
          </Pressable>
        }
        right={
          <>
            <Pressable
              aria-label="Favorites"
              className="flex h-11 w-11 items-center justify-center text-ink"
              onClick={() => navigate({ to: "/favorites" })}
            >
              <Heart size={22} />
            </Pressable>
            <Pressable
              aria-label="Notifications"
              className="relative flex h-11 w-11 items-center justify-center text-ink"
              onClick={() => navigate({ to: "/notifications" })}
            >
              <Bell size={22} />
              {unreadCount > 0 && (
                <Badge className="absolute right-1 top-1 min-w-[16px] px-1">{unreadCount}</Badge>
              )}
            </Pressable>
          </>
        }
      />

      <ScreenContainer tabBarPadding onRefresh={load} refreshing={loading}>
        <div className="px-4 pb-3">
          <SearchBar
            value={q}
            onChange={setQ}
            onFilter={() => navigate({ to: "/explore" })}
            onVoice={() => navigate({ to: "/explore" })}
          />
        </div>

        {loading ? (
          <HomeSkeleton />
        ) : (
          <>
            {/* Hero carousel */}
            <div className="mb-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 no-scrollbar">
              {banners.map((b) => (
                <Pressable
                  key={b.id}
                  className="relative h-[180px] w-[86%] shrink-0 snap-center overflow-hidden rounded-2xl"
                  onClick={() => {
                    if (b.vendorId) navigate({ to: "/vendors/$id", params: { id: b.vendorId } });
                    else if (b.href?.startsWith("/subscriptions")) navigate({ to: "/subscriptions" });
                    else navigate({ to: "/explore" });
                  }}
                >
                  <img src={b.image} alt="" className="h-full w-full object-cover" />
                  {/* Dark scrim — keeps title/subtitle readable on busy photos */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-left">
                    <p
                      className="font-display text-[22px] font-bold leading-tight text-white"
                      style={{ color: "#fff", textShadow: "0 1px 10px rgba(0,0,0,0.55)" }}
                    >
                      {b.title}
                    </p>
                    {b.subtitle && (
                      <p
                        className="mt-1 text-[14px] font-medium leading-snug text-white/95"
                        style={{ textShadow: "0 1px 8px rgba(0,0,0,0.5)" }}
                      >
                        {b.subtitle}
                      </p>
                    )}
                    {b.ctaLabel && (
                      <span className="mt-2.5 inline-block rounded-full bg-brand px-3 py-1.5 text-[12px] font-semibold text-ink">
                        {b.ctaLabel}
                      </span>
                    )}
                  </div>
                </Pressable>
              ))}
            </div>

            {/* Categories */}
            <SectionHeader
              title="Categories"
              action={
                <Link to="/explore" className="text-[15px] font-medium text-brand-pressed active:opacity-60">
                  See all
                </Link>
              }
            />
            <div className="mb-6 flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
              {cats.map((c) => (
                <Pressable
                  key={c.id}
                  className="flex w-[76px] shrink-0 flex-col items-center gap-2"
                  onClick={() => navigate({ to: "/category/$id", params: { id: c.id } })}
                >
                  <div className="h-16 w-16 overflow-hidden rounded-2xl border-[0.5px] border-border bg-brand-tint">
                    <img src={c.image} alt="" className="h-full w-full object-cover" />
                  </div>
                  <span className="text-center text-[12px] font-medium text-ink">{c.name}</span>
                </Pressable>
              ))}
            </div>

            {/* Fresh today */}
            <SectionHeader title="Fresh today" />
            <div className="mb-6 flex gap-3 overflow-x-auto px-4 no-scrollbar">
              {fresh.map((p) => (
                <ProductCard
                  key={p.id}
                  compact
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

            {/* Top bakers */}
            <SectionHeader
              title="Top bakers near you"
              action={
                <Link to="/explore" className="text-[15px] font-medium text-brand-pressed active:opacity-60">
                  Map
                </Link>
              }
            />
            <div className="mb-6 flex gap-3 overflow-x-auto px-4 no-scrollbar">
              {top.map((v) => (
                <VendorCard
                  key={v.id}
                  vendor={v}
                  sponsored={v.isSponsored}
                  favorited={favoriteVendorIds.includes(v.id)}
                  onFavorite={() => toggleFavoriteVendor(v.id)}
                  onClick={() => navigate({ to: "/vendors/$id", params: { id: v.id } })}
                />
              ))}
            </div>

            {/* Loyalty */}
            <div className="mb-6 px-4">
              <Card
                className="bg-gradient-to-br from-brand-tint via-card to-brand-tint2"
                onClick={() => navigate({ to: "/loyalty" })}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[13px] font-medium uppercase tracking-wide text-muted-foreground">
                      House Rewards
                    </p>
                    <p className="mt-1 font-display text-[26px] font-bold text-ink">
                      {loyalty.points.toLocaleString()} pts
                    </p>
                    <p className="mt-1 text-[14px] text-muted-foreground">
                      {loyalty.tier} member
                      {loyalty.nextTier
                        ? ` · ${loyalty.nextTierAt! - loyalty.points} to ${loyalty.nextTier}`
                        : " · Top tier"}
                    </p>
                  </div>
                  <Badge>{loyalty.tier}</Badge>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-brand"
                    style={{ width: `${progress * 100}%` }}
                  />
                </div>
              </Card>
            </div>

            {/* Recommended */}
            <SectionHeader title="Recommended for you" />
            <div className="mb-6 flex gap-3 overflow-x-auto px-4 no-scrollbar">
              {recs.map(({ product, reason }) => (
                <ProductCard
                  key={product.id}
                  compact
                  product={product}
                  reason={reason}
                  vendorName={findVendor(product.vendorId)?.name}
                  favorited={favoriteProductIds.includes(product.id)}
                  onFavorite={() => toggleFavoriteProduct(product.id)}
                  onClick={() => navigate({ to: "/products/$id", params: { id: product.id } })}
                  onAdd={() =>
                    addToCart({
                      productId: product.id,
                      vendorId: product.vendorId,
                      name: product.name,
                      image: product.image,
                      unitPrice: product.price,
                      qty: 1,
                    })
                  }
                />
              ))}
            </div>

            {/* Subscribe banner */}
            <div className="mb-6 px-4">
              <Pressable
                className="relative overflow-hidden rounded-2xl"
                onClick={() => navigate({ to: "/subscriptions" })}
              >
                <img
                  src={getAiImage("banner-subscription")}
                  alt=""
                  className="h-36 w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-ink/75 to-ink/20" />
                <div className="absolute inset-0 flex flex-col justify-center p-5 text-left text-white">
                  <p className="font-display text-[22px] font-bold">Subscribe & save</p>
                  <p className="mt-1 text-[13px] text-white/85">Weekly bread & pastry boxes from $11</p>
                  <span className="mt-3 w-fit rounded-full bg-brand px-3 py-1 text-[12px] font-semibold text-ink">
                    View plans
                  </span>
                </div>
              </Pressable>
            </div>

            {/* Custom cake */}
            <div className="mb-6 px-4">
              <Card padded={false} className="overflow-hidden">
                <div className="flex items-stretch">
                  <div className="relative w-[7.25rem] shrink-0 self-stretch">
                    <img
                      src={getAiImage("banner-custom-cake")}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 p-4">
                    <div className="inline-flex items-center gap-1 text-brand-pressed">
                      <Sparkles size={14} />
                      <span className="text-[12px] font-semibold uppercase tracking-wide">Studio</span>
                    </div>
                    <p className="text-[17px] font-semibold leading-snug text-ink">
                      Design a custom cake
                    </p>
                    <p className="text-[13px] leading-snug text-muted-foreground">
                      Layers, frosting, message — shipped fresh.
                    </p>
                    <Button
                      className="mt-2 self-start"
                      onClick={() => navigate({ to: "/custom-order" })}
                    >
                      Start designing
                    </Button>
                  </div>
                </div>
              </Card>
            </div>

            {/* Sponsored */}
            {sponsored.length > 0 && (
              <>
                <SectionHeader title="Sponsored bakers" />
                <div className="mb-6 flex gap-3 overflow-x-auto px-4 no-scrollbar">
                  {sponsored.map((v) => (
                    <VendorCard
                      key={v.id}
                      vendor={v}
                      sponsored
                      favorited={favoriteVendorIds.includes(v.id)}
                      onFavorite={() => toggleFavoriteVendor(v.id)}
                      onClick={() => navigate({ to: "/vendors/$id", params: { id: v.id } })}
                    />
                  ))}
                </div>
              </>
            )}

            {/* Order again */}
            {pastDelivered.length > 0 && (
              <>
                <SectionHeader title="Order again" />
                <div className="mb-6 space-y-2 px-4">
                  {pastDelivered.slice(0, 3).map((o) => {
                    const item = o.items[0];
                    const product = products.find((p) => p.id === item?.productId);
                    return (
                      <Card key={o.id} padded={false} className="relative overflow-hidden">
                        <Pressable
                          className="flex w-full items-center gap-3 p-3 pr-24 text-left"
                          onClick={() => {
                            if (product) {
                              navigate({ to: "/products/$id", params: { id: product.id } });
                            } else {
                              navigate({ to: "/orders/$id", params: { id: o.id } });
                            }
                          }}
                        >
                          <AppImage
                            src={item?.image}
                            id={item?.productId}
                            name={item?.name}
                            alt={item?.name ?? ""}
                            className="h-14 w-14 shrink-0 rounded-xl object-cover bg-muted"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[15px] font-semibold text-ink">
                              {item?.name ?? o.vendorName}
                            </p>
                            <p className="text-[13px] text-muted-foreground">
                              {o.vendorName} · {formatCurrency(o.total)}
                            </p>
                          </div>
                        </Pressable>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          <Button
                            size="sm"
                            onClick={() => {
                              if (!product) return;
                              addToCart({
                                productId: product.id,
                                vendorId: product.vendorId,
                                name: product.name,
                                image: product.image,
                                unitPrice: product.price,
                                qty: 1,
                              });
                            }}
                          >
                            Reorder
                          </Button>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </>
            )}

            {/* New vendors */}
            <SectionHeader title="New near you" />
            <div className="mb-6 flex gap-3 overflow-x-auto px-4 no-scrollbar">
              {(newVendors.length ? newVendors : top.slice(0, 4)).map((v) => (
                <VendorCard
                  key={`new-${v.id}`}
                  vendor={v}
                  favorited={favoriteVendorIds.includes(v.id)}
                  onFavorite={() => toggleFavoriteVendor(v.id)}
                  onClick={() => navigate({ to: "/vendors/$id", params: { id: v.id } })}
                />
              ))}
            </div>

            {/* Trust strip */}
            <div className="mb-4 px-4">
              <div className="grid grid-cols-3 gap-2 rounded-2xl border-[0.5px] border-border bg-brand-tint/50 p-3">
                <TrustItem icon={<ShieldCheck size={18} />} label="Verified kitchens" />
                <TrustItem icon={<Truck size={18} />} label="Tracked delivery" />
                <TrustItem
                  icon={<Rating value={4.9} size={14} />}
                  label="Loved locally"
                />
              </div>
            </div>
          </>
        )}
      </ScreenContainer>

      <MainTabBar active="home" cartCount={cartCount} />
    </div>
  );
}

function TrustItem({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5 px-1 py-2 text-center text-brand-pressed">
      {icon}
      <span className="text-[11px] font-medium leading-tight text-ink">{label}</span>
    </div>
  );
}

function HomeSkeleton() {
  return (
    <div className="space-y-4 px-4 pb-8">
      <Skeleton className="h-[168px] w-full rounded-2xl" />
      <div className="flex gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-16 shrink-0 rounded-2xl" />
        ))}
      </div>
      <div className="flex gap-3">
        <Skeleton className="h-52 w-40 shrink-0 rounded-2xl" />
        <Skeleton className="h-52 w-40 shrink-0 rounded-2xl" />
      </div>
    </div>
  );
}
