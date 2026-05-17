import { createFileRoute, Link, useNavigate, redirect } from "@tanstack/react-router";
import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { useState, type FormEvent } from "react";
import { Auth, tokenStore } from "@/lib/lokit-api";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";

const readToken = createIsomorphicFn()
  .server(() => getCookie("lokit_jwt") ?? null)
  .client(() => tokenStore.get());

export const Route = createFileRoute("/login")({
  validateSearch: (s: Record<string, unknown>) => ({ redirect: (s.redirect as string) ?? "/account" }),
  beforeLoad: ({ search }) => {
    if (readToken()) throw redirect({ to: search.redirect });
  },
  head: () => ({ meta: [{ title: "Sign In — LOKIT" }] }),
  component: LoginPage,
});

function LoginPage() {
  const search = Route.useSearch();
  const nav = useNavigate();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await Auth.login({ email, password });
      await signIn(res.token);
      toast.success("Welcome back");
      nav({ to: search.redirect });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Sign In To Lokit"
      subtitle={
        <p className="text-[14px] text-[var(--color-text-gray)] font-montserrat">
          Enter your email and password to sign in
        </p>
      }
      showSocial
    >
      <form onSubmit={submit} className="w-full flex flex-col gap-4 font-montserrat">
        <div>
          <label className="block text-[14px] font-medium mb-1.5 text-[var(--color-darky)]">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[var(--color-text-gray)]" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-[10px] border border-[#212A2F29] py-3 pl-10 pr-4 text-[14px] outline-none focus:border-[var(--color-darky)] transition"
            />
          </div>
        </div>
        <div>
          <label className="block text-[14px] font-medium mb-1.5 text-[var(--color-darky)]">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[var(--color-text-gray)]" />
            <input
              type={showPw ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-[10px] border border-[#212A2F29] py-3 pl-10 pr-10 text-[14px] outline-none focus:border-[var(--color-darky)] transition"
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-gray)]"
            >
              {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <div className="text-right mt-2">
            <Link to="/forgot-password" className="text-[13px] text-[var(--color-text-gray)] hover:text-[var(--color-darky)]">
              Forget Password?
            </Link>
          </div>
        </div>
        <button
          type="submit"
          disabled={busy}
          className="btn-dark w-full flex justify-center font-montserrat font-semibold disabled:opacity-50"
        >
          {busy ? "Signing in…" : "Login"}
        </button>
        <p className="text-center text-[13px] text-[var(--color-text-gray)]">
          Don't have an account?{" "}
          <Link to="/signup" className="text-[var(--color-darky)] font-medium hover:underline">
            Sign Up
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
