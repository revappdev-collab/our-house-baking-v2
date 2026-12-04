/**
 * All bakery AI photos — loaded via Vite so URLs work in SSR, client, and Vercel.
 * Do NOT use `new URL(..., import.meta.url)` here; it breaks under Nitro/SSR.
 */
// Eager static URLs — Vite emits hashed asset paths for client + SSR.
const modules = import.meta.glob("./*.{jpg,jpeg,png,webp}", {
  eager: true,
  import: "default",
}) as Record<string, string>;

function asUrl(value: unknown): string {
  if (typeof value === "string" && value.length > 0) return value;
  if (value && typeof value === "object" && "default" in value) {
    const inner = (value as { default: unknown }).default;
    if (typeof inner === "string") return inner;
  }
  return "";
}

function fileUrl(filename: string): string | undefined {
  const key = `./${filename}`;
  const direct = asUrl(modules[key]);
  if (direct) return direct;
  const alt = Object.entries(modules).find(
    ([k]) => k === filename || k.endsWith(`/${filename}`) || k.endsWith(filename),
  );
  const resolved = alt ? asUrl(alt[1]) : "";
  return resolved || undefined;
}

/** Logical keys → on-disk filenames */
const AI_FILES: Record<string, string> = {
  "hero-cake": "hero-cake-caramel.jpg",
  "hero-cake-caramel": "hero-cake-caramel.jpg",
  "onboarding-bakers": "onboarding-bakers.jpg",
  "onboarding-cart": "onboarding-cart.jpg",
  "onboarding-delivery": "onboarding-delivery.jpg",
  "product-cupcakes": "product-cupcakes.jpg",
  "product-pastries": "product-pastries.jpg",
  "product-cookies": "product-cookies.jpg",
  "product-pie": "product-pie.jpg",
  "product-bread": "product-bread.jpg",
  "product-cake": "product-cake.jpg",
  "product-vegan": "product-vegan.jpg",
  "product-gift": "product-gift.jpg",
  "vendor-cover-1": "vendor-cover-1.jpg",
  "vendor-cover-2": "vendor-cover-2.jpg",
  "vendor-cover-3": "vendor-cover-3.jpg",
  "vendor-cover-4": "vendor-cover-4.jpg",
  "category-cakes": "product-cake.jpg",
  "category-cupcakes": "product-cupcakes.jpg",
  "category-bread": "product-bread.jpg",
  "category-pastries": "product-pastries.jpg",
  "category-cookies": "product-cookies.jpg",
  "category-pies": "product-pie.jpg",
  "category-custom": "banner-custom-cake.jpg",
  "category-gluten-free": "product-vegan.jpg",
  "category-vegan": "product-vegan.jpg",
  "category-gift-boxes": "product-gift.jpg",
  "banner-seasonal": "banner-seasonal.jpg",
  "banner-delivery": "banner-delivery.jpg",
  "banner-loyalty": "banner-loyalty.jpg",
  "banner-custom-cake": "banner-custom-cake.jpg",
  "banner-weekend-special": "banner-seasonal.jpg",
  "banner-subscription": "banner-loyalty.jpg",
  "banner-gf-vegan": "product-vegan.jpg",
  "banner-local-bakers": "vendor-cover-1.jpg",
  "banner-1": "banner-seasonal.jpg",
  "banner-2": "banner-loyalty.jpg",
  "banner-3": "product-vegan.jpg",
  "banner-4": "banner-custom-cake.jpg",
  "banner-5": "vendor-cover-1.jpg",
};

const FALLBACK = "hero-cake-caramel.jpg";

/** Resolve an AI image by key or filename; always returns a bundled asset URL */
export function getAiImage(key: string): string {
  const normalized = key.replace(/\.(jpe?g|png|webp)$/i, "");
  const mapped = AI_FILES[normalized] ?? AI_FILES[key];
  const filename = mapped ?? (key.includes(".") ? key : `${normalized}.jpg`);
  return fileUrl(filename) ?? fileUrl(FALLBACK) ?? "";
}

export const AI = {
  cake: () => getAiImage("hero-cake-caramel"),
  cupcakes: () => getAiImage("product-cupcakes"),
  pastries: () => getAiImage("product-pastries"),
  cookies: () => getAiImage("product-cookies"),
  pie: () => getAiImage("product-pie"),
  bread: () => getAiImage("product-bread"),
  productCake: () => getAiImage("product-cake"),
  vegan: () => getAiImage("product-vegan"),
  gift: () => getAiImage("product-gift"),
  vendorCover: (n: 1 | 2 | 3 | 4) => getAiImage(`vendor-cover-${n}`),
  category: (name: string) => getAiImage(`category-${name}`),
  banner: (name: string) => getAiImage(`banner-${name}`),
  onboarding: (name: "bakers" | "cart" | "delivery") => getAiImage(`onboarding-${name}`),
} as const;

export { AI_FILES };
