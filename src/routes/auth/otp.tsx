import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AuthDarkShell } from "@/components/AuthDarkShell";
import { Button } from "@/components/mobile";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auth/otp")({
  component: OtpScreen,
});

const CODE_LENGTH = 4;

function OtpScreen() {
  const navigate = useNavigate();
  const { pushToast } = useAppStore();
  const [digits, setDigits] = useState<string[]>(() => Array(CODE_LENGTH).fill(""));
  const [seconds, setSeconds] = useState(30);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const setDigit = (i: number, v: string) => {
    const cleaned = v.replace(/\D/g, "");
    // Support paste of full code into one box
    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, CODE_LENGTH).split("");
      const next = Array(CODE_LENGTH)
        .fill("")
        .map((_, idx) => chars[idx] ?? "");
      setDigits(next);
      const focusAt = Math.min(chars.length, CODE_LENGTH - 1);
      refs.current[focusAt]?.focus();
      if (next.every(Boolean)) {
        pushToast("Verified");
        navigate({ to: "/auth/location" });
      }
      return;
    }

    const d = cleaned.slice(-1);
    const next = [...digits];
    next[i] = d;
    setDigits(next);
    if (d && i < CODE_LENGTH - 1) refs.current[i + 1]?.focus();
    if (next.every(Boolean)) {
      pushToast("Verified");
      navigate({ to: "/auth/location" });
    }
  };

  return (
    <AuthDarkShell
      title="Verification"
      subtitle="Enter the 4-digit code we sent to your email and phone."
      showBack
      onBack={() => navigate({ to: "/auth/register" })}
    >
      <div className="mx-auto flex w-full max-w-[320px] justify-center gap-3">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            maxLength={1}
            value={d}
            aria-label={`Digit ${i + 1} of ${CODE_LENGTH}`}
            onChange={(e) => setDigit(i, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
            }}
            className={cn(
              "h-[56px] w-[56px] shrink-0 rounded-[14px] border border-white/15 bg-white/8",
              "text-center text-[24px] font-semibold text-white outline-none",
              "focus:border-brand focus:ring-2 focus:ring-brand/30",
            )}
          />
        ))}
      </div>
      <p className="mt-6 text-center text-[14px] text-white/55">
        {seconds > 0 ? (
          <>Resend code in {seconds}s</>
        ) : (
          <button
            type="button"
            className="font-semibold text-brand"
            onClick={() => {
              setSeconds(30);
              pushToast("Code sent");
            }}
          >
            Resend code
          </button>
        )}
      </p>
      <Button
        full
        className="mt-8"
        disabled={digits.some((d) => !d)}
        onClick={() => {
          pushToast("Verified");
          navigate({ to: "/auth/location" });
        }}
      >
        Verify
      </Button>
    </AuthDarkShell>
  );
}
