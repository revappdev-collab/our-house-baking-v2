/**
 * Our House Baking — shared native-feel mobile UI kit.
 * Use these on every screen; avoid per-screen custom chrome.
 */
import {
  Children,
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { Link, useCanGoBack, useRouter } from "@tanstack/react-router";
import {
  Check,
  ChevronLeft,
  Heart,
  Home,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Star,
  UserRound,
  Compass,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { imageForProduct, resolveItemImage } from "@/utils/product-image";
import logoColorUrl from "@/img/logo.png";
import logoWhiteUrl from "@/img/logo-w.png";

/* ─────────────────────────────────────────────
 * Primitives
 * ───────────────────────────────────────────── */

export function AppLogo({
  className,
  size = 72,
  alt = "Our House Baking",
  variant = "color",
}: {
  className?: string;
  size?: number;
  alt?: string;
  /** `white` for dark backgrounds; `color` (gold) for light UIs */
  variant?: "color" | "white";
}) {
  return (
    <img
      src={variant === "white" ? logoWhiteUrl : logoColorUrl}
      alt={alt}
      width={size}
      height={size}
      className={cn("object-contain", className)}
      draggable={false}
    />
  );
}

export function Pressable({
  className,
  children,
  haptic,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { haptic?: boolean }) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "touch-manipulation transition-opacity duration-150 active:opacity-60",
        haptic && "active:scale-[0.97] transition-transform",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function ScreenContainer({
  children,
  className,
  scroll = true,
  padded = false,
  tabBarPadding = false,
  onRefresh,
  refreshing,
}: {
  children: ReactNode;
  className?: string;
  scroll?: boolean;
  padded?: boolean;
  tabBarPadding?: boolean;
  onRefresh?: () => void | Promise<void>;
  refreshing?: boolean;
}) {
  const startY = useRef(0);
  const pulling = useRef(false);
  const [pull, setPull] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);

  const onTouchStart = (e: React.TouchEvent) => {
    if (!onRefresh || !scroller.current) return;
    pulling.current = scroller.current.scrollTop <= 0;
    startY.current = e.touches[0].clientY;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (!onRefresh || !scroller.current || !pulling.current) return;
    // Don't fight normal scrolling once the list has moved
    if (scroller.current.scrollTop > 0) {
      pulling.current = false;
      if (pull !== 0) setPull(0);
      return;
    }
    const dy = e.touches[0].clientY - startY.current;
    if (dy <= 10) {
      if (pull !== 0) setPull(0);
      return;
    }
    setPull(Math.min((dy - 10) * 0.35, 56));
  };
  const onTouchEnd = async () => {
    const shouldRefresh = pull > 44 && onRefresh;
    pulling.current = false;
    setPull(0);
    if (shouldRefresh) await onRefresh();
  };

  return (
    <div
      ref={scroller}
      className={cn(
        "relative min-h-0 flex-1 bg-background text-foreground",
        scroll &&
          "overflow-y-auto overflow-x-hidden overscroll-y-contain no-scrollbar [-webkit-overflow-scrolling:touch]",
        padded && "px-4",
        tabBarPadding && "pb-[calc(54px+env(safe-area-inset-bottom)+36px)]",
        className,
      )}
      onTouchStart={onRefresh ? onTouchStart : undefined}
      onTouchMove={onRefresh ? onTouchMove : undefined}
      onTouchEnd={onRefresh ? onTouchEnd : undefined}
    >
      {(pull > 0 || refreshing) && (
        <div
          className="flex items-center justify-center text-brand-pressed"
          style={{ height: refreshing ? 40 : pull }}
          aria-hidden
        >
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-brand border-t-transparent" />
        </div>
      )}
      {children}
    </div>
  );
}

export function AppHeader({
  title,
  large = false,
  back = false,
  backLabel = "Back",
  fallbackTo = "/home",
  right,
  transparent,
  scrolled,
  onBack,
  className,
  subtitle,
}: {
  title?: string;
  large?: boolean;
  back?: boolean;
  backLabel?: string;
  fallbackTo?: string;
  right?: ReactNode;
  transparent?: boolean;
  scrolled?: boolean;
  onBack?: () => void;
  className?: string;
  subtitle?: ReactNode;
}) {
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const handleBack = () => {
    if (onBack) return onBack();
    if (canGoBack) router.history.back();
    else router.navigate({ to: fallbackTo as "/" });
  };

  const showToolbar = back || !!right || !large;

  return (
    <header
      className={cn(
        "sticky top-0 z-40 shrink-0",
        "pt-[max(8px,env(safe-area-inset-top))]",
        transparent ? "bg-transparent" : "bg-background/85 backdrop-blur-xl",
        scrolled && !transparent && "border-b-[0.5px] border-border",
        className,
      )}
    >
      {showToolbar && (
        <div className="flex h-11 items-center gap-1 px-2">
          {back ? (
            <BackButton label={backLabel} onClick={handleBack} />
          ) : (
            <div className="w-2" />
          )}
          {!large && title && (
            <h1 className="min-w-0 flex-1 truncate text-center text-[17px] font-semibold text-ink">
              {title}
            </h1>
          )}
          {large && <div className="flex-1" />}
          <div className="flex min-w-[44px] items-center justify-end gap-0.5">{right}</div>
        </div>
      )}
      {large && title && (
        <LargeTitleHeader
          title={title}
          subtitle={subtitle}
          className={!showToolbar ? "pt-1" : undefined}
        />
      )}
    </header>
  );
}

export function LargeTitleHeader({
  title,
  subtitle,
  className,
}: {
  title: string;
  subtitle?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("px-4 pb-2 pt-0", className)}>
      <h1 className="font-display text-[28px] font-bold leading-[1.15] tracking-tight text-ink">
        {title}
      </h1>
      {subtitle}
    </div>
  );
}

export function BackButton({
  label = "Back",
  onClick,
  className,
}: {
  label?: string;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <Pressable
      aria-label={label}
      onClick={onClick}
      className={cn(
        "inline-flex h-11 min-w-11 items-center gap-0.5 px-1 text-[17px] text-brand-pressed",
        className,
      )}
    >
      <ChevronLeft size={22} strokeWidth={2.25} className="shrink-0" />
      <span className="pr-1">{label}</span>
    </Pressable>
  );
}

const TabCtx = createContext<{ hideTabBar?: boolean }>({});
export function useTabBar() {
  return useContext(TabCtx);
}
export function TabBarProvider({
  hideTabBar,
  children,
}: {
  hideTabBar?: boolean;
  children: ReactNode;
}) {
  return <TabCtx.Provider value={{ hideTabBar }}>{children}</TabCtx.Provider>;
}

export function BottomTabBar({
  active,
  cartCount = 0,
}: {
  active: "home" | "explore" | "cart" | "orders" | "account";
  cartCount?: number;
}) {
  const tabs: {
    id: typeof active;
    label: string;
    to: string;
    Icon: LucideIcon;
    IconActive: LucideIcon;
  }[] = [
    { id: "home", label: "Home", to: "/home", Icon: Home, IconActive: Home },
    { id: "explore", label: "Explore", to: "/explore", Icon: Compass, IconActive: Compass },
    { id: "cart", label: "Cart", to: "/cart", Icon: ShoppingBag, IconActive: ShoppingBag },
    { id: "orders", label: "Orders", to: "/orders", Icon: Check, IconActive: Check },
    { id: "account", label: "Account", to: "/account", Icon: UserRound, IconActive: UserRound },
  ];

  return (
    <nav
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-[430px] px-3 pt-2"
      style={{ paddingBottom: "max(10px, env(safe-area-inset-bottom))" }}
      aria-label="Main"
    >
      <div className="pointer-events-auto grid h-[54px] grid-cols-5 rounded-2xl border border-white/10 bg-[#1a1410]/96 px-1 shadow-[0_10px_32px_rgba(20,14,10,0.45)] backdrop-blur-xl">
        {tabs.map((t) => {
          const on = active === t.id;
          const Icon = t.Icon;
          return (
            <Link
              key={t.id}
              to={t.to as "/home"}
              aria-label={t.label}
              aria-current={on ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center justify-center gap-0.5 touch-manipulation active:opacity-70",
                on ? "text-brand" : "text-white/55",
              )}
            >
              <span className="relative">
                <Icon
                  size={22}
                  strokeWidth={on ? 2.4 : 1.75}
                  fill={on && t.id !== "orders" ? "currentColor" : "none"}
                />
                {t.id === "cart" && cartCount > 0 && (
                  <Badge className="absolute -right-2.5 -top-1.5 min-w-[16px] px-1">
                    {cartCount > 99 ? "99+" : cartCount}
                  </Badge>
                )}
              </span>
              <span
                className={cn(
                  "text-[10px] leading-none",
                  on ? "font-semibold" : "font-medium",
                )}
              >
                {t.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function Card({
  children,
  className,
  padded = true,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  padded?: boolean;
  onClick?: () => void;
}) {
  const Comp = onClick ? "button" : "div";
  return (
    <Comp
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "w-full rounded-2xl border-[0.5px] border-border bg-card text-left text-card-foreground shadow-[0_2px_8px_rgba(43,29,18,0.06)]",
        padded && "p-4",
        onClick && "touch-manipulation active:opacity-60",
        className,
      )}
    >
      {children}
    </Comp>
  );
}

export function ListItem({
  title,
  subtitle,
  left,
  right,
  onClick,
  destructive,
  chevron = true,
  className,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  left?: ReactNode;
  right?: ReactNode;
  onClick?: () => void;
  destructive?: boolean;
  chevron?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex min-h-[44px] w-full items-center gap-3 bg-card px-4 py-3 text-left touch-manipulation active:bg-brand-tint/60",
        className,
      )}
    >
      {left}
      <div className="min-w-0 flex-1">
        <div className={cn("text-[17px] leading-snug", destructive ? "text-destructive" : "text-ink")}>
          {title}
        </div>
        {subtitle && <div className="mt-0.5 text-[13px] text-muted-foreground">{subtitle}</div>}
      </div>
      {right}
      {chevron && onClick && !right && (
        <ChevronLeft className="rotate-180 text-muted-foreground/50" size={18} />
      )}
    </button>
  );
}

export function GroupedList({
  children,
  header,
  footer,
  className,
}: {
  children: ReactNode;
  header?: string;
  footer?: string;
  className?: string;
}) {
  const items = Children.toArray(children);
  return (
    <div className={cn("px-4", className)}>
      {header && (
        <p className="mb-2 px-4 text-[13px] font-medium uppercase tracking-wide text-muted-foreground">
          {header}
        </p>
      )}
      <div className="overflow-hidden rounded-xl border-[0.5px] border-border bg-card">
        {items.map((child, i) => (
          <div key={i} className={cn(i > 0 && "border-t-[0.5px] border-border")}>
            {child}
          </div>
        ))}
      </div>
      {footer && <p className="mt-2 px-4 text-[13px] text-muted-foreground">{footer}</p>}
    </div>
  );
}

/** iOS-style switch — 51×31 visual, 44pt min touch target (HIG). */
export function Switch({
  checked,
  onCheckedChange,
  disabled,
  label,
  className,
  id,
}: {
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  disabled?: boolean;
  label?: string;
  className?: string;
  id?: string;
}) {
  const switchId = id ?? "switch";
  return (
    <button
      id={switchId}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-11 w-[51px] shrink-0 items-center justify-center touch-manipulation",
        "disabled:opacity-40",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "relative block h-[31px] w-[51px] rounded-full transition-colors duration-200 ease-out",
          checked ? "bg-brand" : "bg-[#E9E9EA] dark:bg-white/25",
        )}
      >
        <span
          className={cn(
            "absolute top-[2px] left-[2px] block h-[27px] w-[27px] rounded-full bg-white",
            "shadow-[0_1px_3px_rgba(0,0,0,0.25),0_1px_1px_rgba(0,0,0,0.1)]",
            "transition-transform duration-200 ease-out",
            checked && "translate-x-[20px]",
          )}
        />
      </span>
    </button>
  );
}

export function Button({
  children,
  variant = "primary",
  size = "lg",
  full,
  className,
  loading,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "text" | "destructive";
  size?: "lg" | "md" | "sm";
  full?: boolean;
  loading?: boolean;
}) {
  // Keep a single control height across screens (matches inputs at 50px).
  const sizes = {
    lg: "h-[50px] min-h-[50px] rounded-[14px] text-[17px] font-semibold px-5",
    md: "h-[50px] min-h-[50px] rounded-[14px] text-[16px] font-semibold px-4",
    sm: "h-[44px] min-h-[44px] rounded-[14px] text-[15px] font-semibold px-3.5",
  }[size];
  const variants = {
    primary: "bg-brand text-ink active:bg-brand-pressed active:text-white",
    secondary: "border border-brand text-brand-pressed bg-transparent active:bg-brand-tint",
    text: "bg-transparent text-brand-pressed",
    destructive: "bg-destructive text-white active:opacity-80",
  }[variant];

  return (
    <button
      type="button"
      {...props}
      disabled={loading || props.disabled}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-2 touch-manipulation transition-opacity duration-150 active:opacity-60 disabled:opacity-40",
        sizes,
        variants,
        full && "w-full",
        className,
      )}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & {
    label?: string;
    error?: string;
    clearable?: boolean;
    onClear?: () => void;
  }
>(function Input({ label, error, className, clearable, onClear, value, ...props }, ref) {
  return (
    <label className="block w-full">
      {label && <span className="mb-1.5 block text-[13px] font-medium text-muted-foreground">{label}</span>}
      <div className="relative">
        <input
          ref={ref}
          value={value}
          {...props}
          className={cn(
            "h-[50px] w-full rounded-[14px] border border-border bg-card px-4 text-[16px] text-ink outline-none",
            "placeholder:text-muted-foreground/70 focus:border-brand focus:ring-2 focus:ring-brand/30",
            clearable && value && "pr-11",
            error && "border-destructive",
            className,
          )}
        />
        {clearable && value && (
          <Pressable
            aria-label="Clear"
            className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-muted-foreground"
            onClick={onClear}
          >
            <X size={18} />
          </Pressable>
        )}
      </div>
      {error && <span className="mt-1 block text-[12px] text-destructive">{error}</span>}
    </label>
  );
});

export function SearchBar({
  value,
  onChange,
  placeholder = "Search cakes, breads, vendors",
  onFilter,
  onVoice,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  onFilter?: () => void;
  onVoice?: () => void;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative flex h-11 flex-1 items-center rounded-xl bg-muted/80 px-3">
        <Search size={18} className="shrink-0 text-muted-foreground" aria-hidden />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="h-full w-full bg-transparent px-2 text-[16px] text-ink outline-none placeholder:text-muted-foreground"
          aria-label="Search"
          inputMode="search"
        />
        {value && (
          <Pressable aria-label="Clear search" onClick={() => onChange("")} className="p-2">
            <X size={16} className="text-muted-foreground" />
          </Pressable>
        )}
      </div>
      {onFilter && (
        <Pressable aria-label="Filters" onClick={onFilter} className="flex h-11 w-11 items-center justify-center rounded-xl bg-muted/80 text-ink">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 6h16M7 12h10M10 18h4" strokeLinecap="round" />
          </svg>
        </Pressable>
      )}
      {onVoice && (
        <Pressable aria-label="Voice search" onClick={onVoice} className="flex h-11 w-11 items-center justify-center rounded-xl bg-muted/80 text-ink">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z" />
            <path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v3" strokeLinecap="round" />
          </svg>
        </Pressable>
      )}
    </div>
  );
}

export function Chip({
  children,
  active,
  onClick,
  icon,
  className,
}: {
  children: ReactNode;
  active?: boolean;
  onClick?: () => void;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-9 min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[14px] font-medium touch-manipulation active:opacity-60",
        active
          ? "border-brand bg-brand text-ink"
          : "border-border bg-card text-ink",
        className,
      )}
    >
      {icon}
      {children}
    </button>
  );
}

/** Shared segmented tabs — brand-highlighted active state (Orders, Explore, Favorites). */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        "flex h-11 w-full rounded-2xl border-[0.5px] border-border bg-muted/70 p-1",
        className,
      )}
    >
      {options.map((o) => {
        const on = value === o.value;
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={on}
            type="button"
            onClick={() => onChange(o.value)}
            className={cn(
              "flex h-full min-h-[36px] flex-1 items-center justify-center rounded-xl px-2",
              "text-[13px] font-semibold touch-manipulation transition-all duration-150",
              on
                ? "bg-brand text-ink shadow-[0_2px_8px_rgba(204,158,98,0.45)]"
                : "text-muted-foreground active:bg-card/70 active:text-ink",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Product photo — always name/category-aware with onError fallback. */
export function AppImage({
  src,
  alt = "",
  name,
  category,
  id,
  className,
}: {
  src?: string;
  alt?: string;
  name?: string;
  category?: string;
  id?: string;
  className?: string;
}) {
  const resolved = resolveItemImage(src, { id, name, category });
  const [url, setUrl] = useState(resolved);
  useEffect(() => {
    setUrl(resolveItemImage(src, { id, name, category }));
  }, [src, id, name, category]);
  return (
    <img
      src={url}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => {
        const next = imageForProduct({ id, name, category, fallback: "product-cake" });
        if (next && next !== url) setUrl(next);
      }}
    />
  );
}

export function Sheet({
  open,
  onClose,
  title,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] mx-auto w-full max-w-[430px]">
      <button
        type="button"
        aria-label="Dismiss"
        className="absolute inset-0 bg-ink/40 animate-in fade-in duration-200"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal
        className={cn(
          "absolute inset-x-0 bottom-0 max-h-[90dvh] overflow-y-auto rounded-t-[20px] bg-background pb-[env(safe-area-inset-bottom)] shadow-2xl animate-in slide-in-from-bottom duration-300",
          className,
        )}
      >
        <div className="flex justify-center pt-2 pb-1">
          <div className="h-[5px] w-9 rounded-full bg-border" />
        </div>
        {title && (
          <div className="flex items-center justify-between px-4 pb-2">
            <h2 className="text-[17px] font-semibold text-ink">{title}</h2>
            <Pressable aria-label="Close" onClick={onClose} className="flex h-11 w-11 items-center justify-center">
              <X size={20} />
            </Pressable>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

export function Dialog({
  open,
  title,
  message,
  actions,
  onClose,
}: {
  open: boolean;
  title: string;
  message?: string;
  actions: { label: string; onClick: () => void; destructive?: boolean; primary?: boolean }[];
  onClose?: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/40 px-10">
      <div
        role="alertdialog"
        className="w-full max-w-[300px] overflow-hidden rounded-[14px] bg-card shadow-xl animate-in zoom-in-95 fade-in duration-200"
      >
        <div className="px-4 pb-3 pt-5 text-center">
          <h2 className="text-[17px] font-semibold text-ink">{title}</h2>
          {message && <p className="mt-1 text-[13px] leading-snug text-muted-foreground">{message}</p>}
        </div>
        <div className="flex border-t-[0.5px] border-border">
          {actions.map((a, i) => (
            <button
              key={a.label}
              type="button"
              onClick={() => {
                a.onClick();
                onClose?.();
              }}
              className={cn(
                "h-11 flex-1 text-[17px] touch-manipulation active:bg-muted",
                i > 0 && "border-l-[0.5px] border-border",
                a.destructive && "text-destructive",
                a.primary && "font-semibold text-brand-pressed",
                !a.destructive && !a.primary && "text-brand-pressed",
              )}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ToastHost({
  toasts,
  onDismiss,
}: {
  toasts: { id: number | string; title: string; body?: string }[];
  onDismiss: (id: number | string) => void;
}) {
  useEffect(() => {
    if (!toasts.length) return;
    const t = toasts[toasts.length - 1];
    const id = window.setTimeout(() => onDismiss(t.id), 3000);
    return () => clearTimeout(id);
  }, [toasts, onDismiss]);

  const toast = toasts[toasts.length - 1];
  if (!toast) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 z-[80] mx-auto w-full max-w-[430px] px-4 bottom-[calc(49px+env(safe-area-inset-bottom)+12px)]">
      <div className="pointer-events-auto flex h-12 items-center rounded-xl bg-ink px-4 text-white shadow-lg animate-in slide-in-from-bottom-2 fade-in">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-medium">{toast.title}</p>
          {toast.body && <p className="truncate text-[12px] text-white/70">{toast.body}</p>}
        </div>
      </div>
    </div>
  );
}

export function Skeleton({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <div
      className={cn("animate-pulse rounded-xl bg-border/70", className)}
      style={style}
      aria-hidden
    />
  );
}

export function EmptyState({
  title,
  description,
  action,
  illustration,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  illustration?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-8 py-16 text-center">
      {illustration ?? <AppLogo size={64} className="mb-4 opacity-80" />}
      <h2 className="mt-2 text-[20px] font-semibold text-ink">{title}</h2>
      {description && <p className="mt-2 max-w-xs text-[15px] leading-relaxed text-muted-foreground">{description}</p>}
      {action && <div className="mt-6 w-full max-w-xs">{action}</div>}
    </div>
  );
}

export function Rating({
  value,
  count,
  size = 14,
  className,
}: {
  value: number;
  count?: number;
  size?: number;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-[13px] text-ink", className)}>
      <Star size={size} className="fill-brand text-brand" aria-hidden />
      <span className="font-semibold">{value.toFixed(1)}</span>
      {typeof count === "number" && (
        <span className="text-muted-foreground">({count})</span>
      )}
    </span>
  );
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  className,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  className?: string;
}) {
  return (
    <div className={cn("inline-flex items-center rounded-full border border-border bg-card", className)}>
      <Pressable
        aria-label="Decrease quantity"
        className="flex h-11 w-11 items-center justify-center text-ink disabled:opacity-30"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <Minus size={16} />
      </Pressable>
      <span className="min-w-[28px] text-center text-[16px] font-semibold tabular-nums">{value}</span>
      <Pressable
        aria-label="Increase quantity"
        className="flex h-11 w-11 items-center justify-center text-ink disabled:opacity-30"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <Plus size={16} />
      </Pressable>
    </div>
  );
}

export function PriceTag({
  amount,
  compareAt,
  className,
  size = "md",
}: {
  amount: number;
  compareAt?: number;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const fmt = (n: number) =>
    n.toLocaleString("en-US", { style: "currency", currency: "USD" });
  const sizes = { sm: "text-[14px]", md: "text-[17px]", lg: "text-[22px]" }[size];
  return (
    <span className={cn("inline-flex items-baseline gap-1.5 font-semibold tabular-nums text-ink", sizes, className)}>
      {fmt(amount)}
      {compareAt != null && compareAt > amount && (
        <span className="text-[13px] font-normal text-muted-foreground line-through">
          {fmt(compareAt)}
        </span>
      )}
    </span>
  );
}

export function Badge({
  children,
  tone = "brand",
  className,
}: {
  children: ReactNode;
  tone?: "brand" | "success" | "danger" | "muted" | "sponsored";
  className?: string;
}) {
  const tones = {
    brand: "bg-brand text-ink",
    success: "bg-success/15 text-success",
    danger: "bg-destructive/15 text-destructive",
    muted: "bg-muted text-muted-foreground",
    sponsored: "bg-ink/80 text-white",
  }[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full px-2 py-0.5 text-[11px] font-semibold leading-none",
        tones,
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Avatar({
  src,
  name,
  size = 40,
  className,
}: {
  src?: string;
  name?: string;
  size?: number;
  className?: string;
}) {
  const initials =
    name
      ?.split(" ")
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() ?? "?";
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-tint text-[13px] font-semibold text-brand-pressed border border-border",
        className,
      )}
      style={{ width: size, height: size }}
      aria-hidden={!name}
    >
      {src ? (
        <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
      ) : (
        initials
      )}
    </div>
  );
}

function CarouselSlide({
  src,
  fallback,
  eager,
}: {
  src: string;
  fallback: string;
  eager?: boolean;
}) {
  const [url, setUrl] = useState(src || fallback);
  useEffect(() => setUrl(src || fallback), [src, fallback]);
  return (
    <img
      src={url}
      alt=""
      className="h-full w-full shrink-0 snap-center object-cover bg-muted"
      loading={eager ? "eager" : "lazy"}
      onError={() => {
        if (fallback && fallback !== url) setUrl(fallback);
      }}
    />
  );
}

export function ImageCarousel({
  images,
  className,
  aspect = "aspect-[4/3]",
  name,
  id,
  category,
}: {
  images: string[];
  className?: string;
  aspect?: string;
  name?: string;
  id?: string;
  category?: string;
}) {
  const [i, setI] = useState(0);
  const fallback = imageForProduct({ id, name, category });
  const slides = images.length ? images : [fallback];
  const scroller = useRef<HTMLDivElement>(null);
  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    setI(idx);
  };
  return (
    <div className={cn("relative overflow-hidden rounded-2xl bg-muted", className)}>
      <div
        ref={scroller}
        onScroll={onScroll}
        className={cn("flex snap-x snap-mandatory overflow-x-auto no-scrollbar", aspect)}
      >
        {slides.map((src, idx) => (
          <CarouselSlide key={`${src}-${idx}`} src={src} fallback={fallback} eager={idx === 0} />
        ))}
      </div>
      {slides.length > 1 && (
        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
          {slides.map((_, idx) => (
            <span
              key={idx}
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                idx === i ? "bg-white" : "bg-white/50",
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function SectionHeader({
  title,
  action,
  className,
}: {
  title: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-3 flex items-end justify-between gap-3 px-4", className)}>
      <h2 className="text-[20px] font-semibold tracking-tight text-ink">{title}</h2>
      {action}
    </div>
  );
}

export function Stepper({
  steps,
  current,
  className,
}: {
  steps: string[];
  current: number;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-2", className)} aria-label="Progress">
      {steps.map((s, i) => (
        <div key={s} className="flex flex-1 flex-col items-center gap-1">
          <div
            className={cn(
              "h-1 w-full rounded-full",
              i <= current ? "bg-brand" : "bg-border",
            )}
          />
          <span
            className={cn(
              "text-[11px] font-medium",
              i <= current ? "text-brand-pressed" : "text-muted-foreground",
            )}
          >
            {s}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Vertical order tracking timeline with optional timestamps. */
export function OrderStatusStepper({
  status,
  steps: customSteps,
  className,
}: {
  status: string;
  steps?: Array<{ key: string; label: string; detail?: string; at?: string }>;
  className?: string;
}) {
  const defaults: Array<{ key: string; label: string; detail?: string; at?: string }> = [
    { key: "placed", label: "Order placed" },
    { key: "accepted", label: "Confirmed by bakery" },
    { key: "baking", label: "Baking" },
    { key: "ready", label: "Ready" },
    { key: "out_for_delivery", label: "Out for delivery" },
    { key: "delivered", label: "Delivered" },
  ];
  const steps = customSteps?.length ? customSteps : defaults;
  const keys = steps.map((s) => s.key);
  const cancelled = status === "cancelled";
  const idx = cancelled ? -1 : Math.max(0, keys.indexOf(status));

  return (
    <div className={cn("space-y-0", className)}>
      {cancelled && (
        <div className="mb-3 rounded-xl bg-destructive/10 px-3 py-2 text-[13px] font-medium text-destructive">
          This order was cancelled
        </div>
      )}
      {steps.map((step, i) => {
        const done = !cancelled && i <= idx;
        const current = !cancelled && i === idx;
        const upcoming = cancelled || i > idx;
        return (
          <div key={step.key} className="flex gap-3">
            <div className="flex w-6 shrink-0 flex-col items-center">
              <div
                className={cn(
                  "mt-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2",
                  done && !current && "border-brand bg-brand text-ink",
                  current && "border-brand bg-brand text-ink ring-4 ring-brand/25",
                  upcoming && "border-border bg-card",
                )}
              >
                {done && <Check size={12} strokeWidth={3} />}
              </div>
              {i < steps.length - 1 && (
                <div
                  className={cn(
                    "my-1 w-0.5 flex-1 min-h-5",
                    done && i < idx ? "bg-brand" : "bg-border",
                  )}
                />
              )}
            </div>
            <div className={cn("min-w-0 flex-1 pb-4", i === steps.length - 1 && "pb-0")}>
              <div className="flex items-start justify-between gap-2">
                <p
                  className={cn(
                    "text-[15px] leading-snug",
                    current || (done && !upcoming)
                      ? "font-semibold text-ink"
                      : "font-medium text-muted-foreground",
                  )}
                >
                  {step.label}
                </p>
                {step.at && (
                  <time className="shrink-0 text-[12px] tabular-nums text-muted-foreground">
                    {step.at}
                  </time>
                )}
              </div>
              {step.detail && (
                <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">
                  {step.detail}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function DatePicker({
  value,
  onChange,
  label = "Date",
  min,
}: {
  value: string;
  onChange: (v: string) => void;
  label?: string;
  min?: string;
}) {
  return (
    <Input
      label={label}
      type="date"
      value={value}
      min={min}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export function TimeSlotPicker({
  slots,
  value,
  onChange,
}: {
  slots: string[];
  value?: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {slots.map((s) => (
        <Chip key={s} active={value === s} onClick={() => onChange(s)}>
          {s}
        </Chip>
      ))}
    </div>
  );
}

export function VendorCard({
  vendor,
  onClick,
  onFavorite,
  favorited,
  sponsored,
  className,
}: {
  vendor: {
    id: string;
    name: string;
    coverImage: string;
    logoImage?: string;
    rating: number;
    reviewCount?: number;
    distanceMi: number;
    deliveryMins: number;
    badges?: string[];
  };
  onClick?: () => void;
  onFavorite?: () => void;
  favorited?: boolean;
  sponsored?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative w-[260px] shrink-0 overflow-hidden rounded-2xl border-[0.5px] border-border bg-card shadow-[0_2px_8px_rgba(43,29,18,0.06)]",
        className,
      )}
    >
      <Pressable onClick={onClick} className="block w-full text-left">
        <div className="relative aspect-[16/10] bg-muted">
          <AppImage
            src={vendor.coverImage}
            name={vendor.name}
            id={vendor.id}
            alt={vendor.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/45 to-transparent" />
          {sponsored && (
            <Badge tone="sponsored" className="absolute left-2 top-2">
              Sponsored
            </Badge>
          )}
          <div className="absolute -bottom-5 left-3">
            <Avatar src={vendor.logoImage} name={vendor.name} size={44} className="border-2 border-card" />
          </div>
        </div>
        <div className="px-3 pb-3 pt-7">
          <p className="truncate text-[16px] font-semibold text-ink">{vendor.name}</p>
          <div className="mt-1 flex items-center gap-2 text-[12px] text-muted-foreground">
            <Rating value={vendor.rating} count={vendor.reviewCount} size={12} />
            <span>·</span>
            <span className="inline-flex items-center gap-0.5">
              <MapPin size={11} /> {vendor.distanceMi.toFixed(1)} mi
            </span>
            <span>·</span>
            <span>{vendor.deliveryMins} min</span>
          </div>
          {vendor.badges && vendor.badges.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {vendor.badges.slice(0, 2).map((b) => (
                <Badge key={b} tone="muted">
                  {b}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </Pressable>
      {onFavorite && (
        <Pressable
          aria-label={favorited ? "Unfavorite" : "Favorite"}
          haptic
          className="absolute right-1 top-1 z-10 flex h-11 w-11 items-center justify-center"
          onClick={onFavorite}
        >
          <Heart
            size={20}
            className={cn(favorited ? "fill-destructive text-destructive" : "text-white")}
          />
        </Pressable>
      )}
    </div>
  );
}

export function ProductCard({
  product,
  vendorName,
  onClick,
  onAdd,
  onFavorite,
  favorited,
  reason,
  className,
  compact,
}: {
  product: {
    id: string;
    name: string;
    image: string;
    price: number;
    compareAtPrice?: number;
    rating: number;
    category?: string;
  };
  vendorName?: string;
  onClick?: () => void;
  onAdd?: () => void;
  onFavorite?: () => void;
  favorited?: boolean;
  reason?: string;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border-[0.5px] border-border bg-card shadow-[0_2px_8px_rgba(43,29,18,0.06)]",
        compact ? "w-[160px] shrink-0" : "w-full",
        className,
      )}
    >
      <Pressable onClick={onClick} className="block w-full text-left">
        <div className="relative aspect-square bg-muted">
          <AppImage
            src={product.image}
            id={product.id}
            name={product.name}
            category={product.category}
            alt={product.name}
            className="h-full w-full object-cover"
          />
          {reason && (
            <Badge className="absolute left-2 top-2" tone="brand">
              Picked for you
            </Badge>
          )}
        </div>
        <div className="p-3">
          <p className="line-clamp-2 text-[14px] font-semibold leading-snug text-ink">{product.name}</p>
          {vendorName && (
            <p className="mt-0.5 truncate text-[12px] text-muted-foreground">{vendorName}</p>
          )}
          {reason && (
            <p className="mt-1 line-clamp-2 text-[11px] text-muted-foreground">{reason}</p>
          )}
          <div className="mt-1.5 flex items-center justify-between gap-1">
            <PriceTag amount={product.price} compareAt={product.compareAtPrice} size="sm" />
            <Rating value={product.rating} size={11} />
          </div>
        </div>
      </Pressable>
      {onFavorite && (
        <Pressable
          aria-label={favorited ? "Unfavorite" : "Favorite"}
          haptic
          className="absolute right-0 top-0 z-10 flex h-11 w-11 items-center justify-center"
          onClick={onFavorite}
        >
          <Heart
            size={18}
            className={cn(
              favorited ? "fill-destructive text-destructive" : "text-white drop-shadow",
            )}
          />
        </Pressable>
      )}
      {onAdd && (
        <Pressable
          aria-label={`Add ${product.name} to cart`}
          haptic
          onClick={onAdd}
          className="absolute bottom-[56px] right-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-brand text-ink shadow-md active:scale-95"
        >
          <Plus size={18} strokeWidth={2.5} />
        </Pressable>
      )}
    </div>
  );
}

export function StickyBottomBar({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[430px] border-t-[0.5px] border-border bg-background/95 px-4 pt-3 backdrop-blur-xl",
        "pb-[max(12px,env(safe-area-inset-bottom))]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description = "Please try again.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <EmptyState
      title={title}
      description={description}
      action={onRetry ? <Button full onClick={onRetry}>Try again</Button> : undefined}
    />
  );
}

export function OfflineBanner() {
  return (
    <div className="bg-destructive px-4 py-2 text-center text-[13px] font-medium text-white">
      You're offline. Some features may be unavailable.
    </div>
  );
}
