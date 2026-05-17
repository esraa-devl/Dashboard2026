import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Brands, type BrandResponse, ApiError } from "@/lib/lokit-api";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/brands")({
  component: AdminBrands,
});

function AdminBrands() {
  const [list, setList] = useState<BrandResponse[] | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = () => Brands.list().then(setList).catch(() => setList([]));
  useEffect(() => { refresh(); }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      await Brands.create(name.trim());
      setName("");
      toast.success("Brand created");
      refresh();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to create brand");
    } finally { setBusy(false); }
  }

  async function onDelete(id: number) {
    if (!confirm("Delete this brand?")) return;
    try {
      await Brands.remove(id);
      toast.success("Deleted");
      refresh();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to delete");
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={onSubmit} className="rounded-2xl border border-border bg-background p-6">
        <h2 className="font-display text-xl">Add brand</h2>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Brand name"
            maxLength={80}
            className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:border-foreground"
          />
          <button
            type="submit"
            disabled={busy || !name.trim()}
            className="rounded-md bg-foreground px-5 py-2 text-sm font-medium text-background disabled:opacity-50"
          >
            {busy ? "Saving…" : "Create brand"}
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-border bg-background p-6">
        <h2 className="font-display text-xl">Brands</h2>
        {list === null ? (
          <p className="mt-4 text-sm text-muted-foreground">Loading…</p>
        ) : list.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">No brands yet.</p>
        ) : (
          <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((b) => (
              <li key={b.id} className="flex items-center justify-between rounded-xl border border-border p-4">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Brand #{b.id}</div>
                  <div className="mt-1 font-display text-lg">{b.name}</div>
                </div>
                <button
                  onClick={() => onDelete(b.id)}
                  className="text-xs text-red-600 hover:underline"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
