import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Orders, type OrderResponse } from "@/lib/lokit-api";

export const Route = createFileRoute("/_authenticated/admin/customers")({
  component: AdminCustomers,
});

type Row = { email: string; name: string; phone: string; orders: number; spend: number };

function AdminCustomers() {
  const [orders, setOrders] = useState<OrderResponse[] | null>(null);
  useEffect(() => { Orders.list().then(setOrders).catch(() => setOrders([])); }, []);

  const rows = useMemo<Row[]>(() => {
    const map = new Map<string, Row>();
    for (const o of orders ?? []) {
      const k = o.email;
      const r = map.get(k) ?? { email: o.email, name: `${o.firstName} ${o.lastName}`, phone: o.phone, orders: 0, spend: 0 };
      r.orders += 1;
      if (o.status !== "CANCELLED") r.spend += Number(o.totalPrice || 0);
      map.set(k, r);
    }
    return Array.from(map.values()).sort((a, b) => b.spend - a.spend);
  }, [orders]);

  return (
    <div className="rounded-2xl border border-border bg-background p-6">
      <h2 className="font-display text-xl">Customers</h2>
      {orders === null ? <p className="mt-4 text-sm text-muted-foreground">Loading…</p>
        : rows.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">No customers yet.</p>
        : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="text-left text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                <tr>
                  <th className="pb-3 pe-4">Customer</th>
                  <th className="pb-3 pe-4">Email</th>
                  <th className="pb-3 pe-4">Phone</th>
                  <th className="pb-3 pe-4 text-right">Orders</th>
                  <th className="pb-3 text-right">Lifetime spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((r) => (
                  <tr key={r.email}>
                    <td className="py-3 pe-4 font-medium">{r.name}</td>
                    <td className="py-3 pe-4 text-muted-foreground">{r.email}</td>
                    <td className="py-3 pe-4 text-muted-foreground">{r.phone}</td>
                    <td className="py-3 pe-4 text-right tabular-nums">{r.orders}</td>
                    <td className="py-3 text-right tabular-nums">{r.spend.toLocaleString()} EGP</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
    </div>
  );
}
