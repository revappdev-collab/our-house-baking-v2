import {
  banners,
  categories,
  coupons,
  loyalty,
  messageThreads,
  notifications,
  orders,
  products,
  reviews,
  subscriptions,
  vendors,
  addresses,
  paymentMethods,
  demoUser,
} from "./mock-data";
import type { Order, Product, Vendor } from "./types";

const delay = (ms = 280 + Math.random() * 220) =>
  new Promise((r) => setTimeout(r, ms));

export async function getVendors(opts?: { sponsored?: boolean; isNew?: boolean }) {
  await delay();
  let list = [...vendors];
  if (opts?.sponsored) list = list.filter((v) => v.isSponsored);
  if (opts?.isNew) list = list.filter((v) => v.isNew);
  return list;
}

export async function getVendor(id: string) {
  await delay();
  return vendors.find((v) => v.id === id) ?? null;
}

export async function getProducts(opts?: { vendorId?: string; category?: string }) {
  await delay();
  let list = [...products];
  if (opts?.vendorId) list = list.filter((p) => p.vendorId === opts.vendorId);
  if (opts?.category) list = list.filter((p) => p.category === opts.category);
  return list;
}

export async function getProduct(id: string) {
  await delay();
  return products.find((p) => p.id === id) ?? null;
}

export async function getCategories() {
  await delay();
  return categories;
}

export async function getBanners() {
  await delay();
  return banners;
}

export async function getOrders() {
  await delay();
  return orders;
}

export async function getOrder(id: string) {
  await delay();
  return orders.find((o) => o.id === id) ?? null;
}

export async function getSubscriptions() {
  await delay();
  return subscriptions;
}

export async function getNotifications() {
  await delay();
  return notifications;
}

export async function getLoyalty() {
  await delay();
  return loyalty;
}

export async function getReviews(opts?: { productId?: string; vendorId?: string }) {
  await delay();
  return reviews.filter((r) => {
    if (opts?.productId && r.productId !== opts.productId) return false;
    if (opts?.vendorId && r.vendorId !== opts.vendorId) return false;
    return true;
  });
}

export async function search(query: string) {
  await delay(180);
  const q = query.trim().toLowerCase();
  if (!q) return { products: [] as Product[], vendors: [] as Vendor[], suggestions: [] as string[] };
  const matchedProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.category.includes(q),
  );
  const matchedVendors = vendors.filter(
    (v) =>
      v.name.toLowerCase().includes(q) ||
      v.specialties.some((s) => s.toLowerCase().includes(q)),
  );
  const suggestions = [
    ...matchedProducts.slice(0, 4).map((p) => p.name),
    ...matchedVendors.slice(0, 3).map((v) => v.name),
    "gluten-free cake",
    "sourdough near me",
    "birthday cupcakes",
  ].slice(0, 8);
  return { products: matchedProducts, vendors: matchedVendors, suggestions };
}

export async function getRecommendations() {
  await delay();
  return [
    { product: products[0], reason: "Because you ordered caramel cakes" },
    { product: products[7], reason: "Trending near you" },
    { product: products[14], reason: "Picked for your pastry nights" },
    { product: products[23], reason: "Matches your vegan preference" },
  ].filter((x) => x.product);
}

export async function getFreshToday() {
  await delay();
  return products.filter((p) => p.featured || p.stockStatus === "in_stock").slice(0, 10);
}

export async function getTopVendors() {
  await delay();
  return [...vendors].sort((a, b) => b.rating - a.rating).slice(0, 8);
}

export async function getAddresses() {
  await delay();
  return addresses;
}

export async function getPaymentMethods() {
  await delay();
  return paymentMethods;
}

export async function getCoupons() {
  await delay();
  return coupons;
}

export async function getThreads() {
  await delay();
  return messageThreads;
}

export async function getThread(id: string) {
  await delay();
  return messageThreads.find((t) => t.id === id) ?? null;
}

export async function getDemoUser() {
  await delay(100);
  return demoUser;
}

export async function placeOrderApi(order: Order) {
  await delay(600);
  if (Math.random() < 0.05) throw new Error("Payment declined");
  return order;
}
