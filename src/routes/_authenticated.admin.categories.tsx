import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Categories, type CategoryResponse, ApiError } from "@/lib/lokit-api";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/categories")({
  component: AdminCategories,
});

function AdminCategories() {
  const [list, setList] = useState<CategoryResponse[] | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = () => Categories.list().then(setList).catch(() => setList([]));
  useEffect(() => { refresh(); }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 3) {
      toast.error("Name must be at least 3 characters");
      return;
    }
    setBusy(true);
    try {
      await Categories.create(name.trim());
      setName("");
      toast.success("Category created");
      refresh();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to create category");
    } finally { setBusy(false); }
  }

  async function onDelete(id: number) {
    if (!confirm("Delete this category?")) return;
    try {
      await Categories.remove(id);
      toast.success("Deleted");
      refresh();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to delete");
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={onSubmit} className="rounded-2xl border border-border bg-background p-6">
        <h2 className="font-display text-xl">Add category</h2>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Category name (3–100 chars)"
            maxLength={100}
            className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:border-foreground"
          />
          <button
            type="submit"
            disabled={busy || name.trim().length < 3}
            className="rounded-md bg-foreground px-5 py-2 text-sm font-medium text-background disabled:opacity-50"
          >
            {busy ? "Saving…" : "Create category"}
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-border bg-background p-6">
        <h2 className="font-display text-xl">Categories</h2>
        {list === null ? (
          <p className="mt-4 text-sm text-muted-foreground">Loading…</p>
        ) : list.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">No categories yet.</p>
        ) : (
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {list.map((c) => (
              <li key={c.id} className="flex items-center justify-between rounded-xl border border-border p-4">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">#{c.id}</div>
                  <div className="mt-1 font-display text-lg">{c.name}</div>
                </div>
                <button
                  onClick={() => onDelete(c.id)}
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
