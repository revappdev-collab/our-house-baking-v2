import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { clearStorage, readStorage, writeStorage } from "./storage";
import {
  addresses as seedAddresses,
  coupons as seedCoupons,
  demoUser,
  loyalty as seedLoyalty,
  messageThreads as seedThreads,
  notifications as seedNotifications,
  orders as seedOrders,
  paymentMethods as seedPayments,
  products,
  subscriptions as seedSubscriptions,
  vendors,
} from "@/services/mock-data";
import type {
  Appearance,
  CartItem,
  LoyaltyAccount,
  Notification,
  Order,
  Address,
  PaymentMethod,
  Subscription,
  User,
  MessageThread,
  Coupon,
  DietaryTag,
} from "@/services/types";
import { imageForProduct } from "@/utils/product-image";

export type Toast = { id: number; title: string; body?: string };

type Store = {
  user: User | null;
  isGuest: boolean;
  onboarded: boolean;
  markOnboarded: () => void;
  login: (email: string, password: string) => { ok: true } | { ok: false; reason: string };
  register: (input: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    password: string;
  }) => { ok: true } | { ok: false; reason: string };
  continueAsGuest: () => void;
  logout: () => void;
  updateUser: (patch: Partial<User>) => void;
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  addToCart: (item: Omit<CartItem, "id"> & { id?: string }) => void;
  updateCartQty: (id: string, qty: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  favoriteProductIds: string[];
  favoriteVendorIds: string[];
  toggleFavoriteProduct: (id: string) => void;
  toggleFavoriteVendor: (id: string) => void;
  followingVendorIds: string[];
  toggleFollowVendor: (id: string) => void;
  orders: Order[];
  placeOrder: (order: Order) => void;
  notifications: Notification[];
  unreadCount: number;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  removeNotification: (id: string) => void;
  loyalty: LoyaltyAccount;
  redeemPoints: (points: number) => boolean;
  addresses: Address[];
  addAddress: (input: Omit<Address, "id">) => void;
  setDefaultAddress: (id: string) => void;
  removeAddress: (id: string) => void;
  paymentMethods: PaymentMethod[];
  addPaymentMethod: (input: Omit<PaymentMethod, "id">) => void;
  setDefaultPayment: (id: string) => void;
  removePaymentMethod: (id: string) => void;
  subscriptions: Subscription[];
  updateSubscription: (id: string, patch: Partial<Subscription>) => void;
  dietaryPrefs: DietaryTag[];
  setDietaryPrefs: (tags: DietaryTag[]) => void;
  allergens: string[];
  setAllergens: (a: string[]) => void;
  appearance: Appearance;
  setAppearance: (a: Appearance) => void;
  offline: boolean;
  setOffline: (v: boolean) => void;
  threads: MessageThread[];
  ensureOrderThread: (order: Order) => string;
  sendThreadMessage: (threadId: string, body: string) => void;
  coupons: Coupon[];
  promoCode: string;
  setPromoCode: (c: string) => void;
  useLoyaltyPoints: boolean;
  setUseLoyaltyPoints: (v: boolean) => void;
  toasts: Toast[];
  pushToast: (title: string, body?: string) => void;
  dismissToast: (id: string | number) => void;
  requireAuth: () => boolean;
};

const Ctx = createContext<Store | null>(null);

function loadCart(): CartItem[] {
  const raw = readStorage<CartItem[]>("cart");
  const items = Array.isArray(raw) ? raw : [];
  return items
    .filter((i) => i && typeof i === "object" && i.productId && i.name)
    .map((i) => ({
      ...i,
      image: imageForProduct({ id: i.productId, name: i.name }),
    }));
}

function hydrateOrderImages(order: Order): Order {
  const items = Array.isArray(order?.items) ? order.items : [];
  return {
    ...order,
    items: items.map((it) => ({
      ...it,
      image: imageForProduct({ id: it.productId, name: it.name }),
    })),
  };
}

function loadOrders(): Order[] {
  try {
    const stored = readStorage<Order[]>("orders");
    const base = Array.isArray(stored) && stored.length ? stored : seedOrders;
    return base
      .filter((o) => o && typeof o === "object" && o.id)
      .map(hydrateOrderImages);
  } catch {
    return seedOrders.map(hydrateOrderImages);
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const id = readStorage<string>("session");
    if (id === "guest") return { id: "guest", firstName: "Guest", lastName: "", email: "", isGuest: true };
    if (id === demoUser.id) return demoUser;
    return id ? demoUser : null;
  });
  const [onboarded, setOnboarded] = useState(() => readStorage<boolean>("onboarded") === true);
  const [cart, setCart] = useState<CartItem[]>(loadCart);
  const [favoriteProductIds, setFavProducts] = useState<string[]>(
    () => readStorage<string[]>("favProducts") ?? ["p1", "p8"],
  );
  const [favoriteVendorIds, setFavVendors] = useState<string[]>(
    () => readStorage<string[]>("favVendors") ?? ["v1"],
  );
  const [followingVendorIds, setFollowing] = useState<string[]>(
    () => readStorage<string[]>("following") ?? ["v1", "v2"],
  );
  const [orders, setOrders] = useState<Order[]>(loadOrders);
  const [notifications, setNotifications] = useState<Notification[]>(seedNotifications);
  const [loyalty, setLoyalty] = useState<LoyaltyAccount>(seedLoyalty);
  const [addresses, setAddresses] = useState<Address[]>(seedAddresses);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(seedPayments);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(seedSubscriptions);
  const [dietaryPrefs, setDietaryPrefs] = useState<DietaryTag[]>(
    () => readStorage<DietaryTag[]>("dietary") ?? [],
  );
  const [allergens, setAllergensState] = useState<string[]>(
    () => readStorage<string[]>("allergens") ?? [],
  );
  const [appearance, setAppearanceState] = useState<Appearance>(
    () => readStorage<Appearance>("appearance") ?? "system",
  );
  const [offline, setOffline] = useState(false);
  const [threads, setThreads] = useState<MessageThread[]>(seedThreads);
  const [coupons] = useState<Coupon[]>(seedCoupons);
  const [promoCode, setPromoCode] = useState("");
  const [useLoyaltyPoints, setUseLoyaltyPoints] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [toastSeq, setToastSeq] = useState(1);

  useEffect(() => {
    writeStorage("cart", cart);
  }, [cart]);

  useEffect(() => {
    writeStorage("orders", orders);
  }, [orders]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark =
        appearance === "dark" || (appearance === "system" && mq.matches);
      root.classList.toggle("dark", dark);
      root.style.colorScheme = dark ? "dark" : "light";
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [appearance]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onOffline = () => setOffline(true);
    const onOnline = () => setOffline(false);
    setOffline(!navigator.onLine);
    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);
    return () => {
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
    };
  }, []);

  const pushToast = useCallback((title: string, body?: string) => {
    setToastSeq((n) => {
      const id = n;
      setToasts((t) => [...t, { id, title, body }]);
      window.setTimeout(() => {
        setToasts((t) => t.filter((x) => x.id !== id));
      }, 3200);
      return n + 1;
    });
  }, []);

  const dismissToast = useCallback((id: string | number) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const markOnboarded = () => {
    setOnboarded(true);
    writeStorage("onboarded", true);
  };

  const login = (_email: string, _password: string) => {
    setUser(demoUser);
    writeStorage("session", demoUser.id);
    return { ok: true as const };
  };

  const register = (input: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    password: string;
  }) => {
    const u: User = {
      id: "user-new",
      firstName: input.firstName || "Guest",
      lastName: input.lastName || "",
      email: input.email || "guest@example.com",
      phone: input.phone,
    };
    setUser(u);
    writeStorage("session", u.id);
    return { ok: true as const };
  };

  const continueAsGuest = () => {
    const g: User = { id: "guest", firstName: "Guest", lastName: "", email: "", isGuest: true };
    setUser(g);
    writeStorage("session", "guest");
  };

  const logout = () => {
    setUser(null);
    clearStorage("session");
  };

  const addToCart = (item: Omit<CartItem, "id"> & { id?: string }) => {
    const id = item.id ?? `ci-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const image = imageForProduct({ id: item.productId, name: item.name });
    setCart((prev) => {
      const existing = prev.find(
        (c) =>
          c.productId === item.productId &&
          JSON.stringify(c.variantLabels) === JSON.stringify(item.variantLabels),
      );
      if (existing) {
        return prev.map((c) =>
          c.id === existing.id ? { ...c, qty: c.qty + item.qty, image } : c,
        );
      }
      return [...prev, { ...item, id, image }];
    });
    pushToast("Added to cart", item.name);
  };

  const updateCartQty = (id: string, qty: number) => {
    setCart((prev) =>
      qty <= 0 ? prev.filter((c) => c.id !== id) : prev.map((c) => (c.id === id ? { ...c, qty } : c)),
    );
  };

  const removeFromCart = (id: string) => setCart((prev) => prev.filter((c) => c.id !== id));
  const clearCart = () => setCart([]);

  const toggleFavoriteProduct = (id: string) => {
    setFavProducts((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      writeStorage("favProducts", next);
      return next;
    });
  };

  const toggleFavoriteVendor = (id: string) => {
    setFavVendors((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      writeStorage("favVendors", next);
      return next;
    });
  };

  const toggleFollowVendor = (id: string) => {
    setFollowing((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      writeStorage("following", next);
      return next;
    });
  };

  const placeOrder = (order: Order) => {
    setOrders((prev) => [hydrateOrderImages(order), ...prev]);
    clearCart();
    setLoyalty((l) => ({
      ...l,
      points: l.points + Math.floor(order.total),
      lifetimePoints: l.lifetimePoints + Math.floor(order.total),
    }));
  };

  const markAllNotificationsRead = () =>
    setNotifications((n) => n.map((x) => ({ ...x, read: true })));
  const markNotificationRead = (id: string) =>
    setNotifications((n) => n.map((x) => (x.id === id ? { ...x, read: true } : x)));
  const removeNotification = (id: string) =>
    setNotifications((n) => n.filter((x) => x.id !== id));

  const redeemPoints = (points: number) => {
    if (loyalty.points < points) return false;
    setLoyalty((l) => ({ ...l, points: l.points - points }));
    return true;
  };

  const addAddress = (input: Omit<Address, "id">) => {
    const id = `addr-${Date.now()}`;
    setAddresses((prev) => {
      const next = input.isDefault
        ? prev.map((a) => ({ ...a, isDefault: false }))
        : prev;
      return [...next, { ...input, id }];
    });
  };

  const setDefaultAddress = (id: string) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
  };

  const removeAddress = (id: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  const addPaymentMethod = (input: Omit<PaymentMethod, "id">) => {
    const id = `pay-${Date.now()}`;
    setPaymentMethods((prev) => {
      const next = input.isDefault
        ? prev.map((p) => ({ ...p, isDefault: false }))
        : prev;
      return [...next, { ...input, id }];
    });
  };

  const setDefaultPayment = (id: string) => {
    setPaymentMethods((prev) => prev.map((p) => ({ ...p, isDefault: p.id === id })));
  };

  const removePaymentMethod = (id: string) => {
    setPaymentMethods((prev) => prev.filter((p) => p.id !== id));
  };

  const updateSubscription = (id: string, patch: Partial<Subscription>) => {
    setSubscriptions((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const setAppearance = (a: Appearance) => {
    setAppearanceState(a);
    writeStorage("appearance", a);
  };

  const setAllergens = (a: string[]) => {
    setAllergensState(a);
    writeStorage("allergens", a);
  };

  const requireAuth = () => {
    if (!user || user.isGuest) {
      pushToast("Sign in required", "Please sign in to continue");
      return false;
    }
    return true;
  };

  const ensureOrderThread = useCallback((order: Order) => {
    const existing = threads.find((t) => t.orderId === order.id);
    if (existing) return existing.id;

    const id = `mt-order-${order.id}`;
    const now = new Date().toISOString();
    const short =
      order.id.length <= 14 ? order.id : `…${order.id.slice(-10)}`;
    const thread: MessageThread = {
      id,
      orderId: order.id,
      vendorId: order.vendorId,
      vendorName: order.vendorName,
      subject: `Order ${short}`,
      preview: "Ask anything about this order…",
      updatedAt: now,
      unreadCount: 0,
      messages: [
        {
          id: `${id}-welcome`,
          threadId: id,
          sender: "vendor",
          body: `Hi! Thanks for ordering from ${order.vendorName}. Ask us anything about timing, allergies, or delivery for this order.`,
          createdAt: now,
          read: true,
        },
      ],
    };
    setThreads((prev) => [thread, ...prev]);
    return id;
  }, [threads]);

  const sendThreadMessage = useCallback((threadId: string, body: string) => {
    const trimmed = body.trim();
    if (!trimmed) return;
    const now = new Date().toISOString();
    const msg = {
      id: `m-${Date.now()}`,
      threadId,
      sender: "user" as const,
      body: trimmed,
      createdAt: now,
      read: true,
    };
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              preview: trimmed,
              updatedAt: now,
              unreadCount: 0,
              messages: [...t.messages, msg],
            }
          : t,
      ),
    );
    pushToast("Sent");
  }, [pushToast]);

  const cartCount = cart.reduce((s, c) => s + c.qty, 0);
  const cartTotal = cart.reduce((s, c) => s + c.unitPrice * c.qty, 0);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const isGuest = !!user?.isGuest;

  const value = useMemo<Store>(
    () => ({
      user,
      isGuest,
      onboarded,
      markOnboarded,
      login,
      register,
      continueAsGuest,
      logout,
      updateUser: (patch) =>
        setUser((u) =>
          u
            ? { ...u, ...patch }
            : {
                id: "user-local",
                firstName: "Guest",
                lastName: "",
                email: "",
                ...patch,
              },
        ),
      cart,
      cartCount,
      cartTotal,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      favoriteProductIds,
      favoriteVendorIds,
      toggleFavoriteProduct,
      toggleFavoriteVendor,
      followingVendorIds,
      toggleFollowVendor,
      orders,
      placeOrder,
      notifications,
      unreadCount,
      markAllNotificationsRead,
      markNotificationRead,
      removeNotification,
      loyalty,
      redeemPoints,
      addresses,
      addAddress,
      setDefaultAddress,
      removeAddress,
      paymentMethods,
      addPaymentMethod,
      setDefaultPayment,
      removePaymentMethod,
      subscriptions,
      updateSubscription,
      dietaryPrefs,
      setDietaryPrefs: (tags) => {
        setDietaryPrefs(tags);
        writeStorage("dietary", tags);
      },
      allergens,
      setAllergens,
      appearance,
      setAppearance,
      offline,
      setOffline,
      threads,
      ensureOrderThread,
      sendThreadMessage,
      coupons,
      promoCode,
      setPromoCode,
      useLoyaltyPoints,
      setUseLoyaltyPoints,
      toasts,
      pushToast,
      dismissToast,
      requireAuth,
    }),
    [
      user,
      isGuest,
      onboarded,
      cart,
      cartCount,
      cartTotal,
      favoriteProductIds,
      favoriteVendorIds,
      followingVendorIds,
      orders,
      notifications,
      unreadCount,
      loyalty,
      addresses,
      paymentMethods,
      subscriptions,
      dietaryPrefs,
      allergens,
      appearance,
      offline,
      threads,
      ensureOrderThread,
      sendThreadMessage,
      coupons,
      promoCode,
      useLoyaltyPoints,
      toasts,
      pushToast,
      dismissToast,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAppStore must be used within AppProvider");
  return ctx;
}

/** Alias used by some routes */
export const useStore = useAppStore;

/** Lookup helpers for screens */
export function findProduct(id: string) {
  return products.find((p) => p.id === id);
}
export function findVendor(id: string) {
  return vendors.find((v) => v.id === id);
}

export default AppProvider;
