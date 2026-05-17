import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import {
  LayoutGrid, BarChart3, Tag, FolderTree, Package, ShoppingCart,
  Users, UsersRound, Server, Settings, Bell, Search, Building2, Shirt,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — LOKIT" }] }),
  component: AdminLayout,
});

type NavItem = { to: string; label: string; icon: React.ComponentType<{ className?: string }>; exact?: boolean };
type NavGroup = { heading: string; items: NavItem[] };

const groups: NavGroup[] = [
  { heading: "Command", items: [
    { to: "/admin", label: "Overview", icon: LayoutGrid, exact: true },
    { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  ]},
  { heading: "Commerce", items: [
    { to: "/admin/brands", label: "Brands", icon: Tag },
    { to: "/admin/categories", label: "Categories", icon: FolderTree },
    { to: "/admin/departments", label: "Departments", icon: Building2 },
    { to: "/admin/materials", label: "Materials", icon: Shirt },
    { to: "/admin/catalog", label: "Products", icon: Package },
    { to: "/admin/orders", label: "Orders", icon: ShoppingCart },
  ]},
  { heading: "Organization", items: [
    { to: "/admin/customers", label: "Customers", icon: Users },
    { to: "/admin/users", label: "Team", icon: UsersRound },
  ]},
  { heading: "Platform", items: [
    { to: "/admin/system", label: "System", icon: Server },
  ]},
  { heading: "Account", items: [
    { to: "/admin/settings", label: "Settings", icon: Settings },
  ]},
];

function AdminLayout() {
  const { isAdmin, loading, user } = useAuth();
  const path = useRouterState({ select: (r) => r.location.pathname });

  if (loading) return <div className="px-4 py-12 text-sm text-muted-foreground">Loading…</div>;
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="font-display text-3xl">Not authorized</h1>
        <p className="mt-2 text-sm text-muted-foreground">Admin role required.</p>
        <Link to="/account" className="mt-6 inline-block underline">Back to account</Link>
      </div>
    );
  }

  const currentLabel =
    groups.flatMap((g) => g.items).find((i) => (i.exact ? path === i.to : path.startsWith(i.to)))?.label ?? "Overview";

  return (
    <div className="min-h-screen bg-[var(--color-light-gray)] text-foreground" style={{ fontFamily: "var(--font-montserrat)" }}>
      <div className="flex">
        {/* Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-border bg-background md:flex md:flex-col">
          <div className="px-6 py-6">
            <Link to="/" className="font-display text-3xl tracking-tight" style={{ color: "var(--color-darky)" }}>Lokit</Link>
            <div className="mt-1 text-[11px] uppercase tracking-[0.2em]" style={{ color: "var(--color-text-gray)" }}>Operations console</div>
          </div>
          <nav className="flex-1 overflow-y-auto px-3 pb-6">
            {groups.map((g) => (
              <div key={g.heading} className="mt-4">
                <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--color-text-gray)" }}>
                  {g.heading}
                </div>
                <ul className="space-y-0.5">
                  {g.items.map((it) => {
                    const active = it.exact ? path === it.to : path.startsWith(it.to);
                    const Icon = it.icon;
                    return (
                      <li key={it.to}>
                        <Link
                          to={it.to}
                          className="flex items-center gap-3 rounded-[10px] px-3 py-2 text-sm transition"
                          style={
                            active
                              ? { background: "var(--color-darky)", color: "#fff" }
                              : { color: "var(--color-darky)" }
                          }
                        >
                          <Icon className="h-4 w-4" />
                          {it.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </aside>

        {/* Main */}
        <div className="flex-1">
          {/* Topbar */}
          <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-border bg-background/80 px-6 py-3 backdrop-blur">
            <div className="flex items-center gap-3 text-sm">
              <span className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider" style={{ background: "#e7f6ec", color: "#1e7a44" }}>
                Production
              </span>
              <span style={{ color: "var(--color-text-gray)" }}>/</span>
              <span className="font-medium" style={{ color: "var(--color-darky)" }}>{currentLabel}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative hidden md:block">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: "var(--color-text-gray)" }} />
                <input
                  className="w-80 rounded-full border border-border bg-background py-2 ps-9 pe-4 text-sm outline-none focus:border-[var(--color-darky)]"
                  placeholder="Search catalog, customers, orders…"
                />
              </div>
              <button className="rounded-full border border-border bg-background p-2 hover:bg-[var(--color-btn-gray)]" aria-label="Notifications">
                <Bell className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Content */}
          <main className="px-6 py-8 md:px-10 md:py-10">
            <div className="mb-8 flex items-start justify-between gap-6">
              <div>
                <div className="text-[11px] uppercase tracking-[0.25em]" style={{ color: "var(--color-text-gray)" }}>{currentLabel}</div>
                <h1 className="mt-1 font-display text-4xl md:text-5xl" style={{ color: "var(--color-darky)" }}>
                  {path === "/admin" ? "Command center" : currentLabel}
                </h1>
                {path === "/admin" && (
                  <p className="mt-2 max-w-xl text-sm" style={{ color: "var(--color-text-gray)" }}>
                    Cross-brand inventory, customers, and platform health in one executive view.
                  </p>
                )}
              </div>
              {user && (
                <div className="hidden items-center gap-3 rounded-full border border-border bg-background px-3 py-2 md:flex">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold" style={{ background: "var(--color-darky)", color: "#fff" }}>
                    {user.firstName?.[0]}{user.lastName?.[0]}
                  </div>
                  <div className="pe-2 text-right text-xs">
                    <div className="font-semibold" style={{ color: "var(--color-darky)" }}>{user.firstName} {user.lastName}</div>
                    <div style={{ color: "var(--color-text-gray)" }}>Super administrator</div>
                  </div>
                </div>
              )}
            </div>
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
