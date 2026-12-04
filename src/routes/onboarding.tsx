import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AppLogo, Button, Pressable } from "@/components/mobile";
import { getAiImage } from "@/img/ai";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/onboarding")({
  component: OnboardingScreen,
});

const slides = [
  {
    image: getAiImage("onboarding-bakers"),
    title: "Discover Local Bakers",
    body: "Browse trusted home bakers and bakeries near you, all in one place.",
  },
  {
    image: getAiImage("onboarding-cart"),
    title: "One Cart, Many Bakers",
    body: "Order from multiple vendors and pay once with a secure unified checkout.",
  },
  {
    image: getAiImage("onboarding-delivery"),
    title: "Fresh, Tracked, Rewarded",
    body: "Track every order live, earn loyalty points and save with subscriptions.",
  },
];

function OnboardingScreen() {
  const [i, setI] = useState(0);
  const navigate = useNavigate();
  const { markOnboarded } = useAppStore();
  const slide = slides[i];
  const last = i === slides.length - 1;

  const finish = () => {
    markOnboarded();
    navigate({ to: "/auth/login" });
  };

  return (
    <div className="relative h-dvh overflow-hidden bg-[#140e0a]">
      {slides.map((s, idx) => (
        <img
          key={s.title}
          src={s.image}
          alt=""
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-500",
            idx === i ? "opacity-100" : "opacity-0",
          )}
        />
      ))}
      {/* Strong scrim for readable text */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#140e0a]/55 via-[#140e0a]/35 to-[#140e0a]/92" />
      <div className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[#140e0a] via-[#140e0a]/85 to-transparent" />

      <div className="relative z-10 flex h-full flex-col pb-[max(16px,env(safe-area-inset-bottom))] pt-[max(12px,env(safe-area-inset-top))]">
        <div className="flex h-11 items-center justify-between px-4">
          <AppLogo variant="white" size={36} />
          <Pressable
            className="h-11 px-3 text-[16px] font-medium text-white/90"
            onClick={finish}
            aria-label="Skip onboarding"
          >
            Skip
          </Pressable>
        </div>

        <div className="mt-auto px-4 pb-2 pt-10">
          <h1
            className="font-display text-[32px] font-bold leading-tight drop-shadow-md"
            style={{ color: "#ffffff" }}
          >
            {slide.title}
          </h1>
          <p className="mt-3 max-w-[22rem] text-[16px] leading-relaxed text-white/85">
            {slide.body}
          </p>

          <div className="mt-8 flex flex-col gap-4">
            <div className="flex justify-center gap-2" aria-label="Page indicators">
              {slides.map((_, idx) => (
                <span
                  key={idx}
                  className={cn(
                    "h-2 rounded-full transition-all",
                    idx === i ? "w-7 bg-brand" : "w-2 bg-white/35",
                  )}
                />
              ))}
            </div>
            <Button
              full
              onClick={() => {
                if (last) finish();
                else setI((n) => n + 1);
              }}
            >
              {last ? "Get Started" : "Next"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
