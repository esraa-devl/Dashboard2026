import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Addresses, type AddressResponse, type AddressRequest } from "@/lib/lokit-api";
import { toast } from "sonner";
import { Trash2, MapPin } from "lucide-react";

export const Route = createFileRoute("/_authenticated/account/addresses")({
  component: AddressesPage,
});

const inputCls =
  "w-full rounded-[10px] border border-[#212A2F29] bg-white px-4 py-3 text-[14px] outline-none focus:border-[var(--color-darky)] transition font-montserrat";

function AddressesPage() {
  const [list, setList] = useState<AddressResponse[]>([]);
  const [form, setForm] = useState<AddressRequest>({ country: "Egypt", city: "", street: "", zipCode: "", governorate: "" });
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try { setList(await Addresses.list()); } catch { setList([]); }
  };
  useEffect(() => { load(); }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await Addresses.create(form);
      toast.success("Address saved");
      setForm({ country: "Egypt", city: "", street: "", zipCode: "", governorate: "" });
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally { setBusy(false); }
  };

  const remove = async (id: number) => {
    try { await Addresses.remove(id); load(); } catch (err) { toast.error(err instanceof Error ? err.message : "Failed"); }
  };

  return (
    <div className="grid gap-10 md:grid-cols-2 font-montserrat">
      <div>
        <h2 className="font-cormorant text-[28px] text-[var(--color-darky)]">Saved Addresses</h2>
        <div className="mt-5 space-y-3">
          {list.length === 0 && (
            <div className="rounded-[14px] border border-dashed border-[#212A2F33] p-8 text-center">
              <MapPin className="size-8 mx-auto text-[var(--color-text-gray)] mb-2" />
              <p className="text-[13px] text-[var(--color-text-gray)]">No addresses yet.</p>
            </div>
          )}
          {list.map((a) => (
            <div key={a.id} className="rounded-[14px] border border-[#212A2F1F] p-5 hover:border-[var(--color-darky)] transition">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[14px] text-[var(--color-darky)] font-medium">{a.street}</div>
                  <div className="text-[13px] text-[var(--color-text-gray)] mt-1">{a.city}, {a.governorate}</div>
                  <div className="text-[12px] text-[var(--color-text-gray)]">{a.country} {a.zipCode}</div>
                </div>
                <button onClick={() => remove(a.id)} className="rounded-full p-2 hover:bg-red-50 text-[var(--color-error-red)] transition">
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <form onSubmit={add} className="space-y-4">
        <h2 className="font-cormorant text-[28px] text-[var(--color-darky)]">Add New Address</h2>
        <Input v={form.street} on={(v) => setForm({ ...form, street: v })} label="Street" req />
        <div className="grid grid-cols-2 gap-3">
          <Input v={form.city} on={(v) => setForm({ ...form, city: v })} label="City" req />
          <Input v={form.governorate} on={(v) => setForm({ ...form, governorate: v })} label="Governorate" req />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input v={form.country} on={(v) => setForm({ ...form, country: v })} label="Country" req />
          <Input v={form.zipCode} on={(v) => setForm({ ...form, zipCode: v })} label="Zip code" req />
        </div>
        <button disabled={busy} className="bg-[var(--color-darky)] text-white rounded-[10px] px-6 py-3 text-[14px] font-medium hover:opacity-90 disabled:opacity-50 transition">
          {busy ? "Saving…" : "Save Address"}
        </button>
      </form>
    </div>
  );
}

function Input({ label, v, on, req }: { label: string; v: string; on: (s: string) => void; req?: boolean }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-[var(--color-darky)]">{label}</span>
      <input required={req} value={v} onChange={(e) => on(e.target.value)} className={inputCls} />
    </label>
  );
}
