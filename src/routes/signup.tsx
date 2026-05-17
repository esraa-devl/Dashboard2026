import { createFileRoute, Link, useNavigate, redirect } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Auth, tokenStore } from "@/lib/lokit-api";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import { Mail, Lock, Eye, EyeOff, User, Phone } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";

export const Route = createFileRoute("/signup")({
  beforeLoad: () => {
    if (tokenStore.get()) throw redirect({ to: "/account" });
  },
  head: () => ({ meta: [{ title: "Sign Up — LOKIT" }] }),
  component: SignupPage,
});

function SignupPage() {
  const nav = useNavigate();
  const { signIn } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== confirm) return toast.error("Passwords do not match");
    setBusy(true);
    try {
      const res = await Auth.register({ firstName, lastName, email, phone, password });
      await signIn(res.token);
      toast.success("Account created");
      nav({ to: "/account" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign up failed");
    } finally {
      setBusy(false);
    }
  };

  const inputBase =
    "w-full rounded-[10px] border border-[#212A2F29] py-3 pl-10 pr-4 text-[14px] outline-none focus:border-[var(--color-darky)] transition";

  return (
    <AuthShell
      title="Create Your Lokit Account"
      subtitle={
        <p className="text-[14px] text-[var(--color-text-gray)] font-montserrat">
          Join Lokit to start your fashion journey
        </p>
      }
      showSocial
    >
      <form onSubmit={submit} className="w-full flex flex-col gap-4 font-montserrat">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[14px] font-medium mb-1.5 text-[var(--color-darky)]">First Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[var(--color-text-gray)]" />
              <input required value={firstName} onChange={(e) => setFirstName(e.target.value)} className={inputBase} />
            </div>
          </div>
          <div>
            <label className="block text-[14px] font-medium mb-1.5 text-[var(--color-darky)]">Last Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[var(--color-text-gray)]" />
              <input required value={lastName} onChange={(e) => setLastName(e.target.value)} className={inputBase} />
            </div>
          </div>
        </div>
        <div>
          <label className="block text-[14px] font-medium mb-1.5 text-[var(--color-darky)]">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[var(--color-text-gray)]" />
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputBase} />
          </div>
        </div>
        <div>
          <label className="block text-[14px] font-medium mb-1.5 text-[var(--color-darky)]">Phone Number</label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[var(--color-text-gray)]" />
            <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} className={inputBase} />
          </div>
        </div>
        <div>
          <label className="block text-[14px] font-medium mb-1.5 text-[var(--color-darky)]">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[var(--color-text-gray)]" />
            <input
              type={showPw ? "text" : "password"}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${inputBase} pr-10`}
            />
            <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-gray)]">
              {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>
        <div>
          <label className="block text-[14px] font-medium mb-1.5 text-[var(--color-darky)]">Confirm Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[var(--color-text-gray)]" />
            <input type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputBase} />
          </div>
        </div>
        <button
          disabled={busy}
          className="w-full bg-[var(--color-darky)] text-white rounded-[10px] py-3.5 text-[15px] font-medium hover:opacity-90 transition disabled:opacity-50"
        >
          {busy ? "Creating…" : "Sign Up"}
        </button>
        <p className="text-center text-[13px] text-[var(--color-text-gray)]">
          Already have an account?{" "}
          <Link to="/login" search={{ redirect: "/account" }} className="text-[var(--color-darky)] font-medium hover:underline">
            Sign In
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
