import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Auth } from "@/lib/lokit-api";
import { toast } from "sonner";
import { Mail, Lock, KeyRound } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Forgot Password — LOKIT" }] }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const nav = useNavigate();
  const [step, setStep] = useState<"email" | "code" | "reset">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const sendCode = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return toast.error("Please enter your email");
    setBusy(true);
    try {
      await Auth.forgot({ email: email.trim() });
      toast.success("Check your email for a code");
      setStep("code");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setBusy(false);
    }
  };
  const verifyCode = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await Auth.verifyCode({ email, code });
      setStep("reset");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid code");
    } finally {
      setBusy(false);
    }
  };
  const resetPw = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmNewPassword) return toast.error("Passwords do not match");
    setBusy(true);
    try {
      await Auth.reset({ email, code, newPassword, confirmNewPassword });
      toast.success("Password reset. Sign in.");
      nav({ to: "/login", search: { redirect: "/account" } });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setBusy(false);
    }
  };

  const inputBase =
    "w-full rounded-[10px] border border-[#212A2F29] py-3 pl-10 pr-4 text-[14px] outline-none focus:border-[var(--color-darky)] transition";
  const btn =
    "btn-dark w-full flex justify-center font-montserrat font-semibold disabled:opacity-50";

  const title = step === "email" ? "Forget Password" : step === "code" ? "Enter Verification Code" : "Set New Password";
  const subtitle =
    step === "email"
      ? "Enter your email and we'll send you a code"
      : step === "code"
      ? `We sent a code to ${email}`
      : "Choose a strong new password";

  return (
    <AuthShell
      title={title}
      subtitle={<p className="text-[14px] text-[var(--color-text-gray)] font-montserrat">{subtitle}</p>}
    >
      {step === "email" && (
        <form onSubmit={sendCode} className="w-full flex flex-col gap-4 font-montserrat">
          <div>
            <label className="block text-[14px] font-medium mb-1.5 text-[var(--color-darky)]">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[var(--color-text-gray)]" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputBase} />
            </div>
          </div>
          <button disabled={busy} className={btn}>{busy ? "Sending…" : "Send Code"}</button>
        </form>
      )}
      {step === "code" && (
        <form onSubmit={verifyCode} className="w-full flex flex-col gap-4 font-montserrat">
          <div>
            <label className="block text-[14px] font-medium mb-1.5 text-[var(--color-darky)]">Verification Code</label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[var(--color-text-gray)]" />
              <input required value={code} onChange={(e) => setCode(e.target.value)} className={inputBase} />
            </div>
          </div>
          <button disabled={busy} className={btn}>{busy ? "Verifying…" : "Verify"}</button>
        </form>
      )}
      {step === "reset" && (
        <form onSubmit={resetPw} className="w-full flex flex-col gap-4 font-montserrat">
          <div>
            <label className="block text-[14px] font-medium mb-1.5 text-[var(--color-darky)]">New Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[var(--color-text-gray)]" />
              <input type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={inputBase} />
            </div>
          </div>
          <div>
            <label className="block text-[14px] font-medium mb-1.5 text-[var(--color-darky)]">Confirm Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[var(--color-text-gray)]" />
              <input type="password" required value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} className={inputBase} />
            </div>
          </div>
          <button disabled={busy} className={btn}>{busy ? "Saving…" : "Reset Password"}</button>
        </form>
      )}
      <p className="text-center text-[13px] text-[var(--color-text-gray)] mt-2">
        Remember your password?{" "}
        <Link to="/login" search={{ redirect: "/account" }} className="text-[var(--color-darky)] font-medium hover:underline">
          Sign In
        </Link>
      </p>
    </AuthShell>
  );
}
