import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Account, type AccountResponse } from "@/lib/lokit-api";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import { Package, Heart, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/_authenticated/account/")({
  component: Overview,
});

const inputCls =
  "w-full rounded-[10px] border border-[#212A2F29] bg-white px-4 py-3 text-[14px] outline-none focus:border-[var(--color-darky)] transition font-montserrat";

function Overview() {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState<AccountResponse | null>(user);
  const [busy, setBusy] = useState(false);

  useEffect(() => { setForm(user); }, [user]);

  const save = async () => {
    if (!form) return;
    setBusy(true);
    try {
      await Account.update({ firstName: form.firstName, lastName: form.lastName, email: form.email, phone: form.phone });
      await refresh();
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally { setBusy(false); }
  };

  if (!form) return <p className="text-sm text-[var(--color-text-gray)] font-montserrat">Loading…</p>;

  return (
    <div className="grid gap-8 md:grid-cols-3 font-montserrat">
      <div className="md:col-span-2">
        <h2 className="font-cormorant text-[28px] text-[var(--color-darky)]">Profile</h2>
        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="First name"><input value={form.firstName ?? ""} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className={inputCls} /></Field>
            <Field label="Last name"><input value={form.lastName ?? ""} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className={inputCls} /></Field>
          </div>
          <Field label="Email"><input value={form.email ?? ""} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} /></Field>
          <Field label="Phone"><input value={form.phone ?? ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} /></Field>
          <button onClick={save} disabled={busy} className="bg-[var(--color-darky)] text-white rounded-[10px] px-6 py-3 text-[14px] font-medium hover:opacity-90 disabled:opacity-50 transition">
            {busy ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>
      <aside className="space-y-3">
        <Link to="/account/orders" className="block rounded-[14px] border border-[#212A2F1F] p-5 hover:border-[var(--color-darky)] hover:shadow-[--shadow-home-brand] transition group">
          <div className="flex items-center justify-between">
            <Package className="size-5 text-[var(--color-darky)]" />
            <ArrowRight className="size-4 text-[var(--color-text-gray)] group-hover:translate-x-1 transition-transform" />
          </div>
          <div className="mt-3 text-[12px] uppercase tracking-wider text-[var(--color-text-gray)]">Orders</div>
          <div className="mt-1 font-cormorant text-[22px] text-[var(--color-darky)]">View All</div>
        </Link>
        <Link to="/account/wishlist" className="block rounded-[14px] border border-[#212A2F1F] p-5 hover:border-[var(--color-darky)] hover:shadow-[--shadow-home-brand] transition group">
          <div className="flex items-center justify-between">
            <Heart className="size-5 text-[var(--color-darky)]" />
            <ArrowRight className="size-4 text-[var(--color-text-gray)] group-hover:translate-x-1 transition-transform" />
          </div>
          <div className="mt-3 text-[12px] uppercase tracking-wider text-[var(--color-text-gray)]">Wishlist</div>
          <div className="mt-1 font-cormorant text-[22px] text-[var(--color-darky)]">View All</div>
        </Link>
      </aside>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-[var(--color-darky)]">{label}</span>
      {children}
    </label>
  );
}
