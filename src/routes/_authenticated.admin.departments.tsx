import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Departments, type DepartmentResponse, ApiError } from "@/lib/lokit-api";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/departments")({
  component: AdminDepartments,
});

function AdminDepartments() {
  const [list, setList] = useState<DepartmentResponse[] | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = () => Departments.list().then(setList).catch(() => setList([]));
  useEffect(() => { refresh(); }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 3) { toast.error("Min 3 characters"); return; }
    setBusy(true);
    try {
      await Departments.create(name.trim());
      setName(""); toast.success("Department created"); refresh();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed");
    } finally { setBusy(false); }
  }

  async function onDelete(id: number) {
    if (!confirm("Delete this department?")) return;
    try { await Departments.remove(id); toast.success("Deleted"); refresh(); }
    catch (err) { toast.error(err instanceof ApiError ? err.message : "Failed"); }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={onSubmit} className="rounded-2xl border border-border bg-background p-6">
        <h2 className="font-display text-xl">Add department</h2>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Department name (3–100)" maxLength={100}
            className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm" />
          <button type="submit" disabled={busy || name.trim().length < 3}
            className="rounded-md bg-foreground px-5 py-2 text-sm font-medium text-background disabled:opacity-50">
            {busy ? "Saving…" : "Create"}
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-border bg-background p-6">
        <h2 className="font-display text-xl">Departments</h2>
        {list === null ? <p className="mt-4 text-sm text-muted-foreground">Loading…</p>
          : list.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">None yet.</p>
          : (
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {list.map((d) => (
                <li key={d.id} className="flex items-center justify-between rounded-xl border border-border p-4">
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">#{d.id}</div>
                    <div className="mt-1 font-display text-lg">{d.name}</div>
                  </div>
                  <button onClick={() => onDelete(d.id)} className="text-xs text-red-600 hover:underline">Delete</button>
                </li>
              ))}
            </ul>
          )}
      </div>
    </div>
  );
}
