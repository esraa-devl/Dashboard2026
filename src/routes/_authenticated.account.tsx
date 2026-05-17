import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { User, Package, Heart, MapPin, LogOut, ShieldCheck } from "lucide-react";
import { TopSection } from "@/components/top-section";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({ meta: [{ title: "My Account — LOKIT" }] }),
  component: AccountLayout,
});

const tabs = [
  { to: "/account", label: "Account Details", icon: User, exact: true },
  { to: "/account/orders", label: "My Orders", icon: Package },
  { to: "/account/wishlist", label: "Wishlist", icon: Heart },
  { to: "/account/addresses", label: "Addresses", icon: MapPin },
];

function AccountLayout() {
  const { user, signOut, isAdmin } = useAuth();
  const path = useRouterState({ select: (r) => r.location.pathname });
  const displayName = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || user?.email || "Welcome";

  return (
    <>
      <TopSection name="Account" path="account" />
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <div className="mb-10 font-montserrat">
          <h2 className="font-cormorant text-[34px] md:text-[42px] text-[var(--color-darky)] leading-tight">
            {displayName}
          </h2>
          <p className="mt-1 text-[14px] text-[var(--color-text-gray)]">{user?.email}</p>
        </div>
        <div className="grid gap-10 md:grid-cols-[260px_1fr]">
          <aside className="space-y-1 font-montserrat">
            {tabs.map((t) => {
              const active = t.exact ? path === t.to : path.startsWith(t.to);
              const Icon = t.icon;
              return (
                <Link
                  key={t.to}
                  to={t.to}
                  className={`flex items-center gap-3 rounded-[10px] px-4 py-3 text-[14px] transition ${
                    active
                      ? "bg-[var(--color-darky)] text-white font-medium"
                      : "text-[var(--color-text-gray)] hover:bg-[var(--color-light-gray)] hover:text-[var(--color-darky)]"
                  }`}
                >
                  <Icon className="size-4" />
                  {t.label}
                </Link>
              );
            })}
            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center gap-3 rounded-[10px] px-4 py-3 text-[14px] text-[var(--color-text-gray)] hover:bg-[var(--color-light-gray)] hover:text-[var(--color-darky)]"
              >
                <ShieldCheck className="size-4" />
                Admin
              </Link>
            )}
            <button
              onClick={signOut}
              className="mt-4 flex w-full items-center gap-3 rounded-[10px] px-4 py-3 text-[14px] text-[var(--color-error-red)] hover:bg-red-50 transition"
            >
              <LogOut className="size-4" />
              Sign Out
            </button>
          </aside>
          <div>
            <Outlet />
          </div>
        </div>
      </div>
    </>
  );
}
