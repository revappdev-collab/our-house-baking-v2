export type DietaryTag =
  | "gluten-free"
  | "vegan"
  | "vegetarian"
  | "nut-free"
  | "dairy-free"
  | "keto"
  | "organic"
  | "halal";

export type StockStatus = "in_stock" | "low_stock" | "preorder";

export type OrderStatus =
  | "placed"
  | "accepted"
  | "baking"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type Appearance = "light" | "dark" | "system";

export type ProductVariant = {
  id: string;
  name: string;
  options: Array<{ id: string; label: string; priceDelta?: number }>;
};

export type ProductAddOn = {
  id: string;
  name: string;
  price: number;
  maxQty?: number;
};

export type NutritionInfo = {
  calories?: number;
  proteinG?: number;
  carbsG?: number;
  fatG?: number;
  sugarG?: number;
  servingSize?: string;
};

export type VendorHours = {
  day: string;
  open: string;
  close: string;
  closed?: boolean;
};

export type VendorCertifications = {
  license: string;
  inspectionDate: string;
};

export type Vendor = {
  id: string;
  name: string;
  slug: string;
  coverImage: string;
  logoImage: string;
  rating: number;
  reviewCount: number;
  distanceMi: number;
  deliveryMins: number;
  badges: string[];
  minOrder: number;
  story: string;
  specialties: string[];
  hours: VendorHours[];
  lat: number;
  lng: number;
  certifications: VendorCertifications;
  allergenPolicy: string;
  deliversToArea: boolean;
  isSponsored?: boolean;
  isNew?: boolean;
  followed?: boolean;
  address?: string;
  city?: string;
  phone?: string;
  email?: string;
  website?: string;
};

export type Product = {
  id: string;
  vendorId: string;
  name: string;
  description: string;
  image: string;
  images: string[];
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  category: string;
  dietary: DietaryTag[];
  stockStatus: StockStatus;
  prepTimeMins: number;
  variants: ProductVariant[];
  addOns: ProductAddOn[];
  allergens: string[];
  ingredients: string[];
  nutrition?: NutritionInfo;
  subscriptionEligible?: boolean;
  featured?: boolean;
};

export type Category = {
  id: string;
  name: string;
  icon: string;
  image: string;
  productCount?: number;
};

export type CartItem = {
  id: string;
  productId: string;
  vendorId: string;
  name: string;
  image: string;
  unitPrice: number;
  qty: number;
  variantLabels?: string[];
  addOnLabels?: string[];
  notes?: string;
};

export type CartVendorGroup = {
  vendorId: string;
  vendorName: string;
  items: CartItem[];
  subtotal: number;
};

export type Address = {
  id: string;
  label: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  zip: string;
  isDefault?: boolean;
};

export type PaymentMethod = {
  id: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
  isDefault?: boolean;
};

export type OrderLineItem = {
  productId: string;
  name: string;
  qty: number;
  unitPrice: number;
  image?: string;
  variantLabels?: string[];
};

export type Order = {
  id: string;
  vendorId: string;
  vendorName: string;
  status: OrderStatus;
  placedAt: string;
  estimatedReadyAt?: string;
  deliveredAt?: string;
  items: OrderLineItem[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  tip?: number;
  total: number;
  addressId?: string;
  addressSummary?: string;
  paymentSummary?: string;
  trackingNote?: string;
};

export type Subscription = {
  id: string;
  productId: string;
  productName: string;
  vendorId: string;
  vendorName: string;
  image: string;
  cadence: "weekly" | "biweekly" | "monthly";
  nextDelivery: string;
  price: number;
  qty: number;
  status: "active" | "paused" | "cancelled";
};

export type Review = {
  id: string;
  productId?: string;
  vendorId: string;
  userName: string;
  rating: number;
  body: string;
  createdAt: string;
  images?: string[];
};

export type Notification = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  type: "order" | "promo" | "loyalty" | "system" | "message";
  href?: string;
};

export type LoyaltyAccount = {
  points: number;
  tier: "Bronze" | "Silver" | "Gold" | "Platinum";
  nextTier: "Silver" | "Gold" | "Platinum" | null;
  nextTierAt: number | null;
  lifetimePoints: number;
};

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  isGuest?: boolean;
};

export type Banner = {
  id: string;
  title: string;
  subtitle?: string;
  image: string;
  ctaLabel?: string;
  href?: string;
  vendorId?: string;
};

export type Message = {
  id: string;
  threadId: string;
  sender: "user" | "vendor" | "support";
  body: string;
  createdAt: string;
  read: boolean;
};

export type MessageThread = {
  id: string;
  vendorId?: string;
  vendorName: string;
  /** When set, this thread is tied to a specific order */
  orderId?: string;
  subject: string;
  preview: string;
  updatedAt: string;
  unreadCount: number;
  messages: Message[];
};

export type CustomOrderRequest = {
  id: string;
  vendorId: string;
  occasion: string;
  servings: number;
  preferredDate: string;
  notes: string;
  budget?: number;
  status: "submitted" | "quoted" | "accepted" | "declined";
};

export type Quote = {
  id: string;
  requestId: string;
  vendorId: string;
  amount: number;
  notes: string;
  validUntil: string;
  status: "pending" | "accepted" | "expired";
};

export type Coupon = {
  id: string;
  code: string;
  description: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  minOrder?: number;
  expiresAt: string;
  vendorId?: string;
};
