import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LOKIT_API_URL } from "@/lib/lokit-api";

export const Route = createFileRoute("/_authenticated/admin/system")({
  component: AdminSystem,
});

function AdminSystem() {
  const [apiOk, setApiOk] = useState<"checking" | "ok" | "fail">("checking");
  const [latency, setLatency] = useState<number | null>(null);

  useEffect(() => {
    const t0 = performance.now();
    fetch("/api/lokit-proxy/v3/api-docs", { credentials: "same-origin" })
      .then((r) => {
        setLatency(Math.round(performance.now() - t0));
        setApiOk(r.ok ? "ok" : "fail");
      })
      .catch(() => setApiOk("fail"));
  }, []);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-background p-6">
        <h2 className="font-display text-xl">System status</h2>
        <ul className="mt-6 divide-y divide-border text-sm">
          <Row label="Backend API" status={apiOk} detail={latency != null ? `${latency} ms` : "—"} />
          <Row label="Auth gateway" status={apiOk} detail="JWT cookie" />
          <Row label="Catalog service" status={apiOk} detail="/products" />
          <Row label="Orders service" status={apiOk} detail="/orders" />
        </ul>
      </div>

      <div className="rounded-2xl border border-border bg-background p-6 text-sm">
        <h3 className="font-display text-lg">Endpoints</h3>
        <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Item k="API base" v={LOKIT_API_URL} />
          <Item k="Swagger" v={`${LOKIT_API_URL}/swagger-ui/index.html`} />
          <Item k="OpenAPI JSON" v={`${LOKIT_API_URL}/v3/api-docs`} />
        </dl>
      </div>
    </div>
  );
}

function Row({ label, status, detail }: { label: string; status: "checking" | "ok" | "fail"; detail: string }) {
  const dot =
    status === "ok" ? "bg-emerald-500" : status === "fail" ? "bg-rose-500" : "bg-amber-400";
  return (
    <li className="flex items-center justify-between py-3">
      <div className="flex items-center gap-3">
        <span className={`h-2 w-2 rounded-full ${dot}`} />
        <span>{label}</span>
      </div>
      <span className="text-xs text-muted-foreground">{detail}</span>
    </li>
  );
}

function Item({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{k}</dt>
      <dd className="mt-1 break-all font-mono text-xs">{v}</dd>
    </div>
  );
}
