import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Orders, Products, type OrderResponse, type ProductSearchResponse } from "@/lib/lokit-api";

export const Route = createFileRoute("/_authenticated/admin/analytics")({
  component: AdminAnalytics,
});

function AdminAnalytics() {
  const [orders, setOrders] = useState<OrderResponse[] | null>(null);
  const [products, setProducts] = useState<ProductSearchResponse[] | null>(null);
  useEffect(() => {
    Orders.list().then(setOrders).catch(() => setOrders([]));
    Products.search().then(setProducts).catch(() => setProducts([]));
  }, []);

  const stats = useMemo(() => {
    const o = orders ?? [];
    const valid = o.filter((x) => x.status !== "CANCELLED");
    const revenue = valid.reduce((a, b) => a + Number(b.totalPrice || 0), 0);
    const aov = valid.length ? revenue / valid.length : 0;
    const byStatus: Record<string, number> = {};
    for (const x of o) byStatus[x.status] = (byStatus[x.status] ?? 0) + 1;
    return { revenue, aov, count: o.length, valid: valid.length, byStatus };
  }, [orders]);

  const STATUS = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Box label="Revenue" value={`${Math.round(stats.revenue).toLocaleString()} EGP`} />
        <Box label="Orders" value={stats.count.toString()} />
        <Box label="AOV" value={`${Math.round(stats.aov).toLocaleString()} EGP`} />
        <Box label="Catalog" value={(products?.length ?? 0).toString()} />
      </div>

      <div className="rounded-2xl border border-border bg-background p-6">
        <h2 className="font-display text-xl">Order status</h2>
        <div className="mt-6 space-y-3">
          {STATUS.map((s) => {
            const n = stats.byStatus[s] ?? 0;
            const pct = stats.count ? (n / stats.count) * 100 : 0;
            return (
              <div key={s} className="grid grid-cols-[140px_1fr_60px] items-center gap-4 text-sm">
                <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{s}</span>
                <div className="h-2 overflow-hidden rounded bg-muted">
                  <div className="h-full bg-foreground" style={{ width: `${pct}%` }} />
                </div>
                <span className="text-right tabular-nums">{n}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Box({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-background p-5">
      <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">{label}</div>
      <div className="mt-3 font-display text-3xl">{value}</div>
    </div>
  );
}
