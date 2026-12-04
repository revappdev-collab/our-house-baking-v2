import type { ReactNode } from "react";
import { AppLogo, BackButton } from "@/components/mobile";
import { getAiImage } from "@/img/ai";
import { cn } from "@/lib/utils";

/** Professional dark auth chrome — matches splash mood. */
export function AuthDarkShell({
  children,
  title,
  subtitle,
  showBack,
  onBack,
  className,
  compactHero,
}: {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  className?: string;
  compactHero?: boolean;
}) {
  const logoSize = compactHero ? 72 : 96;

  return (
    <div
      className={cn(
        "relative flex h-dvh flex-col overflow-hidden bg-[#140e0a] text-white",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-0">
        <img
          src={getAiImage("hero-cake-caramel")}
          alt=""
          className="h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#140e0a]/55 via-[#140e0a]/82 to-[#140e0a]" />
      </div>

      <div className="relative z-10 shrink-0 pt-[max(8px,env(safe-area-inset-top))]">
        <div className="flex h-11 items-center px-2">
          {showBack ? (
            <BackButton
              label="Back"
              onClick={onBack}
              className="text-white/90 [&_svg]:text-white"
            />
          ) : (
            <div className="w-11" />
          )}
          <div className="flex-1" />
          <div className="w-11" />
        </div>

        <div className={cn("flex justify-center", compactHero ? "pb-2 pt-1" : "pb-3 pt-2")}>
          <AppLogo
            variant="white"
            size={logoSize}
            className="drop-shadow-[0_4px_20px_rgba(0,0,0,0.45)]"
          />
        </div>
      </div>

      <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto no-scrollbar px-4 pb-[max(20px,env(safe-area-inset-bottom))]">
        {(title || subtitle) && (
          <div className={cn("mb-6 text-center", compactHero ? "mt-1" : "mt-2")}>
            {title && (
              <h1
                className="font-display text-[30px] font-bold leading-tight tracking-tight"
                style={{ color: "#ffffff" }}
              >
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="mx-auto mt-2 max-w-[22rem] text-[15px] leading-relaxed text-white/70">
                {subtitle}
              </p>
            )}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

export const authFieldClass =
  "h-[50px] w-full rounded-[14px] border border-white/15 bg-white/8 px-4 text-[16px] text-white outline-none placeholder:text-white/40 focus:border-brand focus:ring-2 focus:ring-brand/30";

export const authLabelClass = "mb-1.5 block text-[13px] font-medium text-white/65";
