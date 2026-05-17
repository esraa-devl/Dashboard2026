import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Orders, AdminOrders, type OrderResponse } from "@/lib/lokit-api";
import { ORDER_STATUSES, orderStatusLabel, orderStatusToneClass } from "@/lib/order-status";
import { toast } from "sonner";

const STATUSES = [...ORDER_STATUSES];

export const Route = createFileRoute("/_authenticated/admin/orders")({
  component: AdminOrdersPage,
});

function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderResponse[] | null>(null);
  const [filter, setFilter] = useState<string>("ALL");
  const [q, setQ] = useState("");

  const load = () => {
    Orders.list().then(setOrders).catch(() => setOrders([]));
  };
  useEffect(() => { load(); }, []);

  const update = async (id: number, status: string) => {
    try { await AdminOrders.updateStatus(id, status); toast.success("Updated"); load(); }
    catch (err) { toast.error(err instanceof Error ? err.message : "Failed"); }
  };

  const filtered = useMemo(() => {
    const base = (orders ?? []).filter((o) => filter === "ALL" || o.status === filter);
    if (!q.trim()) return base;
    const needle = q.toLowerCase();
    return base.filter((o) =>
      String(o.id).includes(needle) ||
      o.email?.toLowerCase().includes(needle) ||
      `${o.firstName} ${o.lastName}`.toLowerCase().includes(needle),
    );
  }, [orders, filter, q]);

  if (orders === null) return <p className="text-sm text-muted-foreground">Loading…</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {["ALL", ...STATUSES].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`border px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] transition ${
                filter === s ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"
              }`}
            >
              {s === "ALL" ? "ALL" : orderStatusLabel(s)}
            </button>
          ))}
        </div>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search id, name, email…"
          className="w-full border border-border bg-background px-3 py-2 text-sm md:w-64"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          No matching orders.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-sm">
            <thead className="border-b border-border text-left text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              <tr>
                <th className="py-3 pe-4">Order</th>
                <th className="py-3 pe-4">Customer</th>
                <th className="py-3 pe-4">Items</th>
                <th className="py-3 pe-4">Total</th>
                <th className="py-3 pe-4">Status</th>
                <th className="py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-muted/30">
                  <td className="py-3 pe-4 font-mono text-xs">#{o.id}</td>
                  <td className="py-3 pe-4">
                    <div>{o.firstName} {o.lastName}</div>
                    <div className="text-xs text-muted-foreground">{o.city}, {o.governorate}</div>
                  </td>
                  <td className="py-3 pe-4 text-xs text-muted-foreground">
                    {o.items?.reduce((a, b) => a + b.quantity, 0) ?? 0} pieces
                  </td>
                  <td className="py-3 pe-4 tabular-nums">{Number(o.totalPrice).toLocaleString()} EGP</td>
                  <td className="py-3 pe-4">
                    <select
                      value={o.status}
                      onChange={(e) => update(o.id, e.target.value)}
                      className={`border px-2 py-1 text-xs font-medium ${orderStatusToneClass(o.status)}`}
                    >
                      {!STATUSES.includes(o.status as (typeof STATUSES)[number]) && o.status && (
                        <option value={o.status}>{orderStatusLabel(o.status)}</option>
                      )}
                      {STATUSES.map((s) => (<option key={s} value={s}>{orderStatusLabel(s)}</option>))}
                    </select>
                  </td>
                  <td className="py-3 text-xs text-muted-foreground">
                    {new Date(o.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
