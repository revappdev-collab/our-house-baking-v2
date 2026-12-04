import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { AuthDarkShell, authFieldClass, authLabelClass } from "@/components/AuthDarkShell";
import { Button, Pressable } from "@/components/mobile";
import { useAppStore } from "@/lib/store";

export const Route = createFileRoute("/auth/login")({
  component: LoginScreen,
});

function LoginScreen() {
  const navigate = useNavigate();
  const router = useRouter();
  const { login, markOnboarded, continueAsGuest } = useAppStore();
  const [email, setEmail] = useState("emma@example.com");
  const [password, setPassword] = useState("demo1234");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 250));
    login(email, password);
    setLoading(false);
    markOnboarded();
    navigate({ to: "/auth/location" });
  };

  return (
    <AuthDarkShell
      title="Welcome back"
      subtitle="Sign in to order from local bakers in one cart."
      showBack
      onBack={() => router.history.back()}
    >
      <label className="block">
        <span className={authLabelClass}>Email or phone</span>
        <input
          className={authFieldClass}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          inputMode="email"
          autoComplete="username"
          placeholder="you@email.com"
        />
      </label>

      <label className="mt-4 block">
        <span className={authLabelClass}>Password</span>
        <div className="relative">
          <input
            className={`${authFieldClass} pr-12`}
            type={show ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            placeholder="••••••••"
          />
          <Pressable
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-white/60"
            onClick={() => setShow((s) => !s)}
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </Pressable>
        </div>
      </label>

      <Link
        to="/auth/forgot-password"
        className="mt-3 self-end text-[15px] font-medium text-brand active:opacity-60"
      >
        Forgot Password?
      </Link>

      <Button full className="mt-6" loading={loading} onClick={submit}>
        Log In
      </Button>

      <Pressable
        className="mt-4 h-11 w-full text-center text-[15px] font-medium text-white/70"
        onClick={() => {
          continueAsGuest();
          markOnboarded();
          navigate({ to: "/home" });
        }}
      >
        Continue as Guest
      </Pressable>

      <p className="mt-8 pb-4 text-center text-[15px] text-white/60">
        New here?{" "}
        <Link to="/auth/register" className="font-semibold text-brand">
          Create an account
        </Link>
      </p>
    </AuthDarkShell>
  );
}
