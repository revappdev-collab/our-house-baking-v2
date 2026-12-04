import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AuthDarkShell, authFieldClass, authLabelClass } from "@/components/AuthDarkShell";
import { Button, Switch } from "@/components/mobile";
import { useAppStore } from "@/lib/store";

export const Route = createFileRoute("/auth/register")({
  component: RegisterScreen,
});

function RegisterScreen() {
  const navigate = useNavigate();
  const { register, markOnboarded } = useAppStore();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
    zip: "",
    referral: "",
    terms: false,
    marketing: true,
  });

  const set = (k: keyof typeof form, v: string | boolean) =>
    setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    const parts = form.fullName.trim().split(/\s+/).filter(Boolean);
    register({
      firstName: parts[0] || "Guest",
      lastName: parts.slice(1).join(" "),
      email: form.email || "guest@example.com",
      phone: form.phone,
      password: form.password || "demo",
    });
    markOnboarded();
    navigate({ to: "/auth/otp" });
  };

  const Field = ({
    label,
    ...props
  }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) => (
    <label className="block">
      <span className={authLabelClass}>{label}</span>
      <input className={authFieldClass} {...props} />
    </label>
  );

  return (
    <AuthDarkShell
      title="Create account"
      subtitle="Join Our House Baking in under a minute."
      showBack
      onBack={() => navigate({ to: "/auth/login" })}
      compactHero
    >
      <div className="space-y-4">
        <Field
          label="Full name"
          value={form.fullName}
          onChange={(e) => set("fullName", e.target.value)}
          autoComplete="name"
        />
        <Field
          label="Email"
          type="email"
          inputMode="email"
          value={form.email}
          onChange={(e) => set("email", e.target.value)}
          autoComplete="email"
        />
        <Field
          label="Phone"
          type="tel"
          inputMode="tel"
          value={form.phone}
          onChange={(e) => set("phone", e.target.value)}
          autoComplete="tel"
        />
        <Field
          label="Password"
          type="password"
          value={form.password}
          onChange={(e) => set("password", e.target.value)}
          autoComplete="new-password"
        />
        <Field
          label="Confirm password"
          type="password"
          value={form.confirm}
          onChange={(e) => set("confirm", e.target.value)}
          autoComplete="new-password"
        />
        <Field
          label="Delivery ZIP"
          inputMode="numeric"
          value={form.zip}
          onChange={(e) => set("zip", e.target.value)}
          autoComplete="postal-code"
        />
        <Field
          label="Referral code (optional)"
          value={form.referral}
          onChange={(e) => set("referral", e.target.value)}
        />

        {/* iOS inset-style rows */}
        <div className="overflow-hidden rounded-xl border border-white/12 bg-white/6">
          <div className="flex min-h-[48px] items-center justify-between gap-3 px-4 py-2">
            <label htmlFor="terms-switch" className="flex-1 text-[15px] leading-snug text-white/90">
              Agree to Terms & Privacy
            </label>
            <Switch
              id="terms-switch"
              label="Agree to Terms and Privacy Policy"
              checked={form.terms}
              onCheckedChange={(v) => set("terms", v)}
            />
          </div>
          <div className="mx-4 h-px bg-white/10" />
          <div className="flex min-h-[48px] items-center justify-between gap-3 px-4 py-2">
            <label htmlFor="marketing-switch" className="flex-1 text-[15px] leading-snug text-white/90">
              Offers & baking tips
            </label>
            <Switch
              id="marketing-switch"
              label="Send me offers and baking tips"
              checked={form.marketing}
              onCheckedChange={(v) => set("marketing", v)}
            />
          </div>
        </div>

        <Button full className="mt-2" onClick={submit}>
          Create Account
        </Button>
        <p className="pb-6 text-center text-[15px] text-white/60">
          Already have an account?{" "}
          <Link to="/auth/login" className="font-semibold text-brand">
            Log In
          </Link>
        </p>
      </div>
    </AuthDarkShell>
  );
}
