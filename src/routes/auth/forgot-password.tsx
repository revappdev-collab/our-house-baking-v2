import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AuthDarkShell, authFieldClass, authLabelClass } from "@/components/AuthDarkShell";
import { Button } from "@/components/mobile";
import { useAppStore } from "@/lib/store";

export const Route = createFileRoute("/auth/forgot-password")({
  component: ForgotPasswordScreen,
});

function ForgotPasswordScreen() {
  const navigate = useNavigate();
  const { pushToast } = useAppStore();
  const [step, setStep] = useState<"email" | "otp" | "password" | "done">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  if (step === "done") {
    return (
      <AuthDarkShell title="Password updated" subtitle="You can now log in with your new password.">
        <Button full onClick={() => navigate({ to: "/auth/login" })}>
          Back to Log In
        </Button>
      </AuthDarkShell>
    );
  }

  return (
    <AuthDarkShell
      title="Forgot password"
      subtitle={
        step === "email"
          ? "Enter your email and we’ll send a verification code."
          : step === "otp"
            ? "Enter the code we emailed you."
            : "Choose a new password."
      }
      showBack
      onBack={() => navigate({ to: "/auth/login" })}
    >
      {step === "email" && (
        <>
          <label className="block">
            <span className={authLabelClass}>Email</span>
            <input
              className={authFieldClass}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <Button
            full
            className="mt-6"
            onClick={() => {
              pushToast("Code sent", email);
              setStep("otp");
            }}
          >
            Send Code
          </Button>
        </>
      )}
      {step === "otp" && (
        <>
          <label className="block">
            <span className={authLabelClass}>4-digit code</span>
            <input className={authFieldClass} inputMode="numeric" placeholder="1234" maxLength={4} />
          </label>
          <Button full className="mt-6" onClick={() => setStep("password")}>
            Continue
          </Button>
        </>
      )}
      {step === "password" && (
        <>
          <label className="block">
            <span className={authLabelClass}>New password</span>
            <input
              className={authFieldClass}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <label className="mt-4 block">
            <span className={authLabelClass}>Confirm new password</span>
            <input className={authFieldClass} type="password" />
          </label>
          <Button full className="mt-6" onClick={() => setStep("done")}>
            Update Password
          </Button>
        </>
      )}
    </AuthDarkShell>
  );
}
