import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Clock,
  Globe,
  Heart,
  Mail,
  MapPin,
  Phone,
  Share2,
} from "lucide-react";
import {
  AppHeader,
  Badge,
  Button,
  Card,
  EmptyState,
  Pressable,
  ProductCard,
  Rating,
  ScreenContainer,
  Chip,
  Skeleton,
  StickyBottomBar,
} from "@/components/mobile";
import { useAppStore } from "@/lib/store";
import { getProducts, getReviews, getVendor } from "@/services/api";
import type { Product, Review, Vendor } from "@/services/types";
import { formatCurrency, formatDistance } from "@/utils/format";

export const Route = createFileRoute("/vendors/$id")({
  component: VendorScreen,
});

type Seg = "menu" | "about" | "reviews" | "gallery" | "policies";

function VendorScreen() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const {
    favoriteVendorIds,
    toggleFavoriteVendor,
    followingVendorIds,
    toggleFollowVendor,
    favoriteProductIds,
    toggleFavoriteProduct,
    addToCart,
    pushToast,
  } = useAppStore();

  const [seg, setSeg] = useState<Seg>("menu");
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [menu, setMenu] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      const [v, p, r] = await Promise.all([
        getVendor(id),
        getProducts({ vendorId: id }),
        getReviews({ vendorId: id }),
      ]);
      if (!alive) return;
      setVendor(v);
      setMenu(p);
      setReviews(r);
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [id]);

  const gallery = useMemo(
    () => [...new Set(menu.flatMap((p) => (p.images.length ? p.images : [p.image])))],
    [menu],
  );

  if (loading) {
    return (
      <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
        <AppHeader title="Vendor" back />
        <div className="space-y-3 overflow-y-auto p-4">
          <Skeleton className="h-44 w-full rounded-2xl" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="flex h-full min-h-0 flex-col bg-background">
        <AppHeader title="Vendor" back />
        <EmptyState
          title="Vendor not found"
          action={
            <Button full onClick={() => navigate({ to: "/explore" })}>
              Explore
            </Button>
          }
        />
      </div>
    );
  }

  const fav = favoriteVendorIds.includes(vendor.id);
  const following = followingVendorIds.includes(vendor.id);
  const todayHours = vendor.hours.find(
    (h) => h.day === ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date().getDay()],
  );

  return (
    <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
      <AppHeader
        title={vendor.name}
        back
        right={
          <>
            <Pressable
              aria-label="Share"
              className="flex h-11 w-11 items-center justify-center"
              onClick={() => pushToast("Link copied")}
            >
              <Share2 size={20} />
            </Pressable>
            <Pressable
              aria-label="Favorite"
              className="flex h-11 w-11 items-center justify-center"
              onClick={() => toggleFavoriteVendor(vendor.id)}
            >
              <Heart size={20} className={fav ? "fill-destructive text-destructive" : ""} />
            </Pressable>
          </>
        }
      />
      <ScreenContainer className="pb-28">
        <div className="relative h-48 overflow-hidden">
          <img src={vendor.coverImage} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        </div>
        <div className="relative -mt-10 px-4">
          <img
            src={vendor.logoImage}
            alt=""
            className="h-16 w-16 rounded-2xl border-2 border-background object-cover shadow"
          />
          <h1 className="mt-3 font-display text-[26px] font-bold text-ink">{vendor.name}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
            <Rating value={vendor.rating} count={vendor.reviewCount} />
            <span>·</span>
            <span>{formatDistance(vendor.distanceMi)}</span>
            <span>·</span>
            <span>{vendor.deliveryMins} min</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {vendor.badges.map((b) => (
              <Badge key={b} tone="muted">
                {b}
              </Badge>
            ))}
          </div>
          <p className="mt-2 line-clamp-2 text-[14px] leading-snug text-muted-foreground">
            {vendor.story}
          </p>
          <p className="mt-2 text-[13px] text-muted-foreground">
            Min order {formatCurrency(vendor.minOrder)}
            {todayHours &&
              ` · Today ${todayHours.closed ? "Closed" : `${todayHours.open}–${todayHours.close}`}`}
          </p>
          <Button
            className="mt-3"
            variant={following ? "secondary" : "primary"}
            onClick={() => toggleFollowVendor(vendor.id)}
          >
            {following ? "Following" : "Follow"}
          </Button>
        </div>

        <div className="mt-5 flex gap-2 overflow-x-auto px-4 no-scrollbar">
          {(
            [
              ["menu", "Menu"],
              ["about", "About"],
              ["reviews", "Reviews"],
              ["gallery", "Gallery"],
              ["policies", "Policies"],
            ] as const
          ).map(([value, label]) => (
            <Chip key={value} active={seg === value} onClick={() => setSeg(value)}>
              {label}
            </Chip>
          ))}
        </div>

        <div className="mt-4 px-4 pb-4">
          {seg === "menu" && (
            <div className="grid grid-cols-2 gap-3">
              {menu.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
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

          {seg === "about" && <VendorAbout vendor={vendor} />}

          {seg === "reviews" && (
            <div className="space-y-3">
              {reviews.length === 0 ? (
                <EmptyState title="No reviews yet" />
              ) : (
                reviews.map((r) => (
                  <div key={r.id} className="rounded-2xl border-[0.5px] border-border bg-card p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-ink">{r.userName}</p>
                      <Rating value={r.rating} />
                    </div>
                    <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{r.body}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {seg === "gallery" && (
            <div className="grid grid-cols-3 gap-2">
              {gallery.map((src, i) => (
                <img key={i} src={src} alt="" className="aspect-square rounded-xl object-cover" />
              ))}
            </div>
          )}

          {seg === "policies" && (
            <div className="space-y-4 text-[15px] leading-relaxed">
              <div>
                <p className="font-semibold text-ink">Allergen policy</p>
                <p className="mt-1 text-muted-foreground">{vendor.allergenPolicy}</p>
              </div>
              <div>
                <p className="font-semibold text-ink">Certifications</p>
                <p className="mt-1 text-muted-foreground">
                  License {vendor.certifications.license} · Inspected{" "}
                  {vendor.certifications.inspectionDate}
                </p>
              </div>
              <div>
                <p className="font-semibold text-ink">Delivery</p>
                <p className="mt-1 text-muted-foreground">
                  {vendor.deliversToArea
                    ? "Delivers to your current area."
                    : "Pickup only for your location."}
                </p>
              </div>
            </div>
          )}
        </div>
      </ScreenContainer>
      <StickyBottomBar>
        <div className="flex gap-2">
          {vendor.phone && (
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => {
                window.location.href = `tel:${vendor.phone!.replace(/[^\d+]/g, "")}`;
              }}
            >
              Call
            </Button>
          )}
          <Button full className="flex-[1.4]" onClick={() => navigate({ to: "/messages" })}>
            Message bakery
          </Button>
        </div>
      </StickyBottomBar>
    </div>
  );
}

function VendorAbout({ vendor }: { vendor: Vendor }) {
  const addressLine = [vendor.address, vendor.city].filter(Boolean).join(", ");

  return (
    <div className="space-y-3">
      <Card>
        <p className="text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">
          About
        </p>
        <p className="mt-2 text-[15px] leading-relaxed text-ink">{vendor.story}</p>
        {vendor.specialties.length > 0 && (
          <div className="mt-4">
            <p className="text-[13px] font-medium text-muted-foreground">Specialties</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {vendor.specialties.map((s) => (
                <Badge key={s} tone="muted">
                  {s}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </Card>

      <Card padded={false} className="overflow-hidden">
        <div className="border-b-[0.5px] border-border px-4 py-3">
          <p className="text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">
            Contact
          </p>
        </div>
        {addressLine && (
          <ContactRow
            icon={<MapPin size={18} className="text-brand-pressed" />}
            label="Address"
            value={addressLine}
          />
        )}
        {vendor.phone && (
          <ContactRow
            icon={<Phone size={18} className="text-brand-pressed" />}
            label="Phone"
            value={vendor.phone}
            href={`tel:${vendor.phone.replace(/[^\d+]/g, "")}`}
          />
        )}
        {vendor.email && (
          <ContactRow
            icon={<Mail size={18} className="text-brand-pressed" />}
            label="Email"
            value={vendor.email}
            href={`mailto:${vendor.email}`}
          />
        )}
        {vendor.website && (
          <ContactRow
            icon={<Globe size={18} className="text-brand-pressed" />}
            label="Website"
            value={vendor.website}
            href={vendor.website.startsWith("http") ? vendor.website : `https://${vendor.website}`}
          />
        )}
      </Card>

      <Card>
        <div className="mb-3 flex items-center gap-2">
          <Clock size={18} className="text-brand-pressed" />
          <p className="text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">
            Hours
          </p>
        </div>
        <ul className="space-y-1.5 text-[14px]">
          {vendor.hours.map((h) => (
            <li key={h.day} className="flex justify-between gap-3">
              <span className="font-medium text-ink">{h.day}</span>
              <span className="tabular-nums text-muted-foreground">
                {h.closed ? "Closed" : `${h.open} – ${h.close}`}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function ContactRow({
  icon,
  label,
  value,
  href,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  href?: string;
}) {
  const inner = (
    <div className="flex items-start gap-3 px-4 py-3">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-medium text-muted-foreground">{label}</p>
        <p className="mt-0.5 break-all text-[15px] font-medium text-ink">{value}</p>
      </div>
    </div>
  );

  if (href) {
    return (
      <a
        href={href}
        className="block border-t-[0.5px] border-border first:border-t-0 active:bg-muted/50"
      >
        {inner}
      </a>
    );
  }

  return <div className="border-t-[0.5px] border-border first:border-t-0">{inner}</div>;
}
