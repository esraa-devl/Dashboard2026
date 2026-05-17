import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Orders, Products, Brands, Categories,
  type OrderResponse, type ProductSearchResponse,
} from "@/lib/lokit-api";
import { ArrowUpRight, BarChart3, Users, Server, ShieldCheck, BarChart2, Star } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: AdminOverview,
});

function AdminOverview() {
  const [orders, setOrders] = useState<OrderResponse[] | null>(null);
  const [products, setProducts] = useState<ProductSearchResponse[] | null>(null);
  const [brandCount, setBrandCount] = useState(0);
  const [catCount, setCatCount] = useState(0);

  useEffect(() => {
    Orders.list().then(setOrders).catch(() => setOrders([]));
    Products.search().then(setProducts).catch(() => setProducts([]));
    Brands.list().then((b) => setBrandCount(b.length)).catch(() => {});
    Categories.list().then((c) => setCatCount(c.length)).catch(() => {});
  }, []);

  const stats = useMemo(() => {
    const o = orders ?? [];
    const last30 = o.filter((x) => Date.now() - new Date(x.createdAt).getTime() < 30 * 86400_000);
    const revenue = o.filter((x) => x.status !== "CANCELLED")
      .reduce((a, b) => a + Number(b.totalPrice ?? 0), 0);
    return { count30: last30.length, revenue, count: o.length };
  }, [orders]);

  const lowStock = useMemo(() => 0, []); // backend doesn't expose stock here

  // Top products by quantity sold (aggregate from orders)
  const topProducts = useMemo(() => {
    const map = new Map<number, { name: string; image: string; qty: number; sales: number; sub: string }>();
    for (const o of orders ?? []) {
      for (const it of o.items ?? []) {
        const cur = map.get(it.productId) ?? { name: it.productName, image: it.imageUrl, qty: 0, sales: 0, sub: it.colorName || it.sizeName || "" };
        cur.qty += it.quantity;
        cur.sales += it.lineTotal;
        map.set(it.productId, cur);
      }
    }
    return Array.from(map.values()).sort((a, b) => b.qty - a.qty).slice(0, 5);
  }, [orders]);

  // Sales by month (last 7 months)
  const monthly = useMemo(() => {
    const now = new Date();
    const buckets: { label: string; total: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      buckets.push({ label: d.toLocaleString("en", { month: "short" }), total: 0 });
    }
    for (const o of orders ?? []) {
      if (o.status === "CANCELLED") continue;
      const d = new Date(o.createdAt);
      const idx = buckets.findIndex(
        (_, i) => {
          const ref = new Date(now.getFullYear(), now.getMonth() - (6 - i), 1);
          return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth();
        }
      );
      if (idx >= 0) buckets[idx].total += Number(o.totalPrice || 0);
    }
    return buckets;
  }, [orders]);
  const maxMonthly = Math.max(1, ...monthly.map((m) => m.total));

  const currentMonth = new Date().toLocaleString("en", { month: "long" });
  const monthOrders = (orders ?? []).filter(
    (o) => new Date(o.createdAt).getMonth() === new Date().getMonth() && o.status !== "CANCELLED",
  );
  const monthQty = monthOrders.reduce((a, o) => a + (o.items ?? []).reduce((x, i) => x + i.quantity, 0), 0);
  const monthSales = monthOrders.reduce((a, o) => a + Number(o.totalPrice || 0), 0);
  const topMonthProduct = topProducts[0];

  return (
    <div className="space-y-8">
      {/* Quick links */}
      <div className="flex flex-wrap gap-2">
        <QuickLink to="/admin/analytics" icon={BarChart3} label="Analytics" />
        <QuickLink to="/admin/customers" icon={Users} label="Customers" />
        <QuickLink to="/admin/system" icon={Server} label="System status" />
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Brands" value={brandCount.toString()} hint="Active portfolios" to="/admin/brands" />
        <Kpi label="Live SKUs" value={(products?.length ?? 0).toString()} hint="Catalog" to="/admin/catalog" />
        <Kpi label="Orders (30d)" value={stats.count30.toLocaleString()} hint="Operations" to="/admin/orders" />
        <Kpi label="Low stock" value={lowStock.toString()} hint="Replenishment" tone="warn" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Sales summary */}
        <Card>
          <CardHeader title={`${currentMonth} Sales`} subtitle="Sales Summary" />
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <SummaryTile color="emerald" icon={ShieldCheck} value={monthQty.toString()} label="Products Sold" />
            <SummaryTile color="pink" icon={BarChart2} value={`${formatK(monthSales)} EGP`} label="Total Sales" />
            <SummaryTile
              color="blue"
              icon={Star}
              value={topMonthProduct?.name ?? "—"}
              label="Top Product of the Month"
              compact
            />
          </div>
        </Card>

        {/* Top Products */}
        <Card>
          <CardHeader title="Top Products" />
          <div className="mt-4 overflow-x-auto">
            {orders === null ? (
              <Skeleton lines={4} />
            ) : topProducts.length === 0 ? (
              <Empty>No sales yet.</Empty>
            ) : (
              <table className="w-full min-w-[420px] text-sm">
                <thead className="text-left text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                  <tr>
                    <th className="pb-3 pe-4">Product</th>
                    <th className="pb-3 pe-4 text-right">Quantity Sold</th>
                    <th className="pb-3 text-right">Sales</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {topProducts.map((p, i) => (
                    <tr key={i}>
                      <td className="py-3 pe-4">
                        <div className="flex items-center gap-3">
                          {p.image ? (
                            <img src={p.image} alt="" className="h-10 w-10 rounded object-cover" />
                          ) : (
                            <div className="h-10 w-10 rounded bg-muted" />
                          )}
                          <div>
                            <div className="font-medium">{p.name}</div>
                            {p.sub && <div className="text-xs text-muted-foreground">{p.sub}</div>}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pe-4 text-right tabular-nums">{p.qty}</td>
                      <td className="py-3 text-right tabular-nums">{p.sales.toLocaleString()} EGP</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Customer Reviews placeholder (no backend) */}
        <Card>
          <CardHeader title="Customer Reviews" />
          <div className="mt-6 flex items-center justify-between gap-8">
            <div className="flex-1 space-y-2">
              {[5, 4, 3, 2, 1].map((s) => (
                <div key={s} className="flex items-center gap-3 text-xs">
                  <span className="w-3 text-muted-foreground">{s}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded bg-muted">
                    <div
                      className="h-full bg-amber-400"
                      style={{ width: `${s === 5 ? 80 : s === 4 ? 60 : s === 3 ? 25 : s === 2 ? 10 : 8}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center">
              <div className="font-display text-4xl">—</div>
              <div className="mt-1 text-amber-400">★★★★★</div>
              <div className="mt-1 text-xs text-muted-foreground">No reviews yet</div>
            </div>
          </div>
        </Card>

        {/* Sales by month */}
        <Card>
          <CardHeader title="Total Sales By Month" right={<span className="text-xs text-muted-foreground">● Sales</span>} />
          <div className="mt-6 flex h-56 items-end gap-3">
            {monthly.map((m) => (
              <div key={m.label} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className="w-full rounded-t bg-foreground transition-all"
                  style={{ height: `${(m.total / maxMonthly) * 100}%`, minHeight: 4 }}
                  title={`${m.total.toLocaleString()} EGP`}
                />
                <div className="text-[11px] text-muted-foreground">{m.label}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent activity (live: recent orders) */}
      <Card>
        <CardHeader title="Recent activity" right={
          <Link to="/admin/orders" className="text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground">
            View all →
          </Link>
        } />
        {orders === null ? (
          <Skeleton lines={4} />
        ) : (orders ?? []).length === 0 ? (
          <Empty>No activity yet.</Empty>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {(orders ?? []).slice(0, 5).map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <div>
                  <div className="font-medium">Order #{o.id} — {o.status}</div>
                  <div className="text-xs text-muted-foreground">
                    {o.firstName} {o.lastName} · {new Date(o.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="tabular-nums">{Number(o.totalPrice).toLocaleString()} EGP</div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="text-xs text-muted-foreground">
        Catalog: {products?.length ?? 0} products · {catCount} categories
      </div>
    </div>
  );
}

function formatK(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K`;
  return n.toFixed(0);
}

function QuickLink({ to, icon: Icon, label }: { to: string; icon: React.ComponentType<{ className?: string }>; label: string }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm hover:bg-muted"
    >
      <Icon className="h-4 w-4" />
      {label}
      <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
    </Link>
  );
}

function Kpi({
  label, value, hint, to, tone,
}: { label: string; value: string; hint?: string; to?: string; tone?: "warn" }) {
  const cls = tone === "warn"
    ? "border-amber-200 bg-amber-50"
    : "border-border bg-background";
  const inner = (
    <div className={`rounded-2xl border ${cls} p-5`}>
      <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">{label}</div>
      <div className="mt-3 font-display text-4xl tabular-nums">{value}</div>
      {hint && <div className="mt-2 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
  return to ? <Link to={to} className="block transition hover:-translate-y-0.5">{inner}</Link> : inner;
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-border bg-background p-6">{children}</div>;
}

function CardHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2 className="font-display text-xl">{title}</h2>
        {subtitle && <div className="mt-0.5 text-xs text-muted-foreground">{subtitle}</div>}
      </div>
      {right}
    </div>
  );
}

function SummaryTile({
  color, icon: Icon, value, label, compact,
}: {
  color: "emerald" | "pink" | "blue";
  icon: React.ComponentType<{ className?: string }>;
  value: string; label: string; compact?: boolean;
}) {
  const bg =
    color === "emerald" ? "bg-gradient-to-br from-emerald-400 to-emerald-500"
    : color === "pink" ? "bg-gradient-to-br from-pink-400 to-pink-500"
    : "bg-gradient-to-br from-blue-400 to-blue-500";
  return (
    <div className={`relative overflow-hidden rounded-xl ${bg} p-5 text-white`}>
      <Icon className="h-5 w-5 opacity-90" />
      <div className={`mt-6 font-display ${compact ? "text-lg leading-tight" : "text-3xl"}`}>{value}</div>
      <div className="mt-1 text-xs opacity-90">{label}</div>
    </div>
  );
}

function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="mt-4 space-y-3">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="h-4 animate-pulse rounded bg-muted" />
      ))}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-4 rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
      {children}
    </div>
  );
}
