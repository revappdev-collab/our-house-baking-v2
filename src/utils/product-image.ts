import { getAiImage } from "@/img/ai";

/** Available product-facing photo keys (bundled). */
const POOL = [
  "product-cake",
  "hero-cake-caramel",
  "product-cupcakes",
  "product-bread",
  "product-pastries",
  "product-cookies",
  "product-pie",
  "product-vegan",
  "product-gift",
  "banner-custom-cake",
  "banner-seasonal",
  "banner-loyalty",
  "onboarding-bakers",
  "onboarding-cart",
  "vendor-cover-1",
  "vendor-cover-2",
  "vendor-cover-3",
  "vendor-cover-4",
] as const;

const BY_CATEGORY: Record<string, string[]> = {
  cakes: ["product-cake", "hero-cake-caramel", "banner-custom-cake", "product-vegan", "vendor-cover-4"],
  cupcakes: ["product-cupcakes", "banner-seasonal", "product-cake", "product-gift", "banner-custom-cake"],
  bread: ["product-bread", "onboarding-bakers", "vendor-cover-3", "banner-loyalty", "vendor-cover-1"],
  pastries: ["product-pastries", "onboarding-cart", "banner-loyalty", "product-cookies", "vendor-cover-2"],
  cookies: ["product-cookies", "product-gift", "onboarding-cart", "product-pastries", "banner-seasonal"],
  pies: ["product-pie", "banner-seasonal", "product-pastries", "hero-cake-caramel", "vendor-cover-4"],
  custom: ["banner-custom-cake", "product-cake", "hero-cake-caramel", "vendor-cover-4", "product-gift"],
  "gluten-free": ["product-vegan", "product-cookies", "product-bread", "banner-seasonal", "onboarding-bakers"],
  vegan: ["product-vegan", "product-cake", "banner-custom-cake", "product-cupcakes", "product-pie"],
  "gift-boxes": ["product-gift", "onboarding-cart", "product-cookies", "product-pastries", "banner-loyalty"],
};

function hash(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) h = (h * 31 + input.charCodeAt(i)) >>> 0;
  return h;
}

function pickUnique(keys: string[], salt: string): string {
  if (!keys.length) return POOL[hash(salt) % POOL.length];
  // Spread across preferred keys first, then spill into full pool for uniqueness
  const merged = [...keys, ...POOL.filter((k) => !keys.includes(k))];
  return merged[hash(salt) % merged.length];
}

/** Keyword match from product / item name → photo key (unique per id+name). */
export function imageKeyForName(name: string, category?: string, id?: string): string {
  const n = name.toLowerCase();
  const salt = `${id ?? ""}:${name}:${category ?? ""}`;

  if (/\b(sourdough|loaf|bread|focaccia|baguette|ciabatta)\b/.test(n))
    return pickUnique(
      ["product-bread", "onboarding-bakers", "vendor-cover-3", "banner-loyalty", "vendor-cover-1"],
      salt,
    );
  if (/\b(cupcake|cupcakes)\b/.test(n))
    return pickUnique(
      ["product-cupcakes", "banner-seasonal", "product-cake", "product-gift", "banner-custom-cake"],
      salt,
    );
  if (/\b(cookie|cookies|brownie|biscuit)\b/.test(n))
    return pickUnique(
      ["product-cookies", "product-gift", "onboarding-cart", "product-pastries", "banner-seasonal"],
      salt,
    );
  if (/\b(croissant|pastry|pastries|kouign|pain au|danish|tart)\b/.test(n))
    return pickUnique(
      ["product-pastries", "banner-loyalty", "onboarding-cart", "product-cookies", "vendor-cover-2"],
      salt,
    );
  if (/\b(pie|galette|cobbler)\b/.test(n))
    return pickUnique(
      ["product-pie", "banner-seasonal", "product-pastries", "hero-cake-caramel", "vendor-cover-4"],
      salt,
    );
  if (/\b(vegan|gf|gluten)\b/.test(n))
    return pickUnique(
      ["product-vegan", "product-cake", "banner-custom-cake", "product-cupcakes", "product-bread"],
      salt,
    );
  if (/\b(gift|box|assortment|sampler)\b/.test(n))
    return pickUnique(
      ["product-gift", "onboarding-cart", "product-cookies", "product-pastries", "banner-loyalty"],
      salt,
    );
  if (/\b(wedding|custom|painted|celebration|drip|chantilly|velvet|layer cake|cake)\b/.test(n))
    return pickUnique(
      ["product-cake", "hero-cake-caramel", "banner-custom-cake", "product-vegan", "vendor-cover-4"],
      salt,
    );

  const pool = (category && BY_CATEGORY[category]) || [...POOL];
  return pickUnique(pool, salt);
}

/** Always returns a fresh bundled asset URL (safe after SSR / localStorage). */
export function imageForProduct(opts: {
  id?: string;
  name?: string;
  category?: string;
  fallback?: string;
}): string {
  const key = imageKeyForName(opts.name ?? "", opts.category, opts.id);
  return getAiImage(key) || getAiImage(opts.fallback ?? "product-cake");
}

/** Always re-resolve from product name so cards/orders never show stale/broken URLs. */
export function resolveItemImage(
  _image: string | undefined,
  meta: { id?: string; name?: string; category?: string },
): string {
  return imageForProduct(meta);
}
