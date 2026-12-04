import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppLogo } from "@/components/mobile";
import { getAiImage } from "@/img/ai";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Our House Baking" },
      {
        name: "description",
        content: "Baked with love. Delivered to your door.",
      },
    ],
  }),
  component: SplashScreen,
});

function SplashScreen() {
  const navigate = useNavigate();
  const [showTagline, setShowTagline] = useState(false);
  const heroSrc = getAiImage("hero-cake-caramel");

  useEffect(() => {
    const t1 = window.setTimeout(() => setShowTagline(true), 650);
    // Always: Splash → Onboarding → Login
    const t2 = window.setTimeout(() => {
      navigate({ to: "/onboarding" });
    }, 2600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [navigate]);

  return (
    <div className="relative flex h-dvh flex-col items-center justify-center overflow-hidden bg-[#140e0a] px-6 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]">
      <div className="pointer-events-none absolute inset-0">
        {heroSrc ? (
          <img src={heroSrc} alt="" className="h-full w-full object-cover opacity-45" />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-b from-[#140e0a]/40 via-[#140e0a]/75 to-[#140e0a]" />
      </div>

      <div className="relative z-10 animate-splash-logo flex flex-col items-center">
        <AppLogo variant="white" size={188} className="drop-shadow-[0_8px_32px_rgba(0,0,0,0.45)]" />
        <p
          className={`mt-7 max-w-[17rem] text-center font-display text-[18px] leading-snug text-white transition-opacity duration-700 ${
            showTagline ? "opacity-100" : "opacity-0"
          }`}
        >
          Baked with love. Delivered to your door.
        </p>
      </div>

      <div className="absolute bottom-16 left-0 right-0 z-10 flex flex-col items-center gap-3 px-12">
        <div className="h-1 w-full max-w-[160px] overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full w-1/3 rounded-full bg-brand"
            style={{ animation: "splash-bar 1.2s ease-in-out infinite" }}
          />
        </div>
        <p className="text-[12px] tracking-wide text-white/55">Our House Baking</p>
      </div>
    </div>
  );
}
