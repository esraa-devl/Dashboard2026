import { Link, useNavigate, useLocation } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { useCart, cartCount } from "@/lib/cart";
import { Bell, Globe, Menu, X } from "lucide-react";

function Logo({
  size = "text-[40px]",
  color = "text-[var(--color-darky)]",
}: {
  size?: string;
  color?: string;
}) {
  return (
    <Link to="/" className={`font-volkhov font-normal cursor-pointer select-none ${color} ${size}`}>
      Lokit
    </Link>
  );
}

function LangBtn() {
  const { lang, toggle } = useI18n();
  return (
    <button
      onClick={toggle}
      className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-all font-montserrat text-[16px] text-[var(--color-darky)]"
    >
      <Globe className="size-5" />
      <span className="uppercase font-medium">{lang === "en" ? "Ar" : "En"}</span>
    </button>
  );
}

const NAV_LINKS = [
  { name: "Home", path: "/" as const },
  { name: "Search", path: "/search" as const },
  { name: "Wishlist", path: "/account/wishlist" as const },
  { name: "My Cart", path: "/cart" as const },
];

function NavLinkItem({
  to,
  label,
  mobile,
  onClick,
}: {
  to: string;
  label: string;
  mobile?: boolean;
  onClick?: () => void;
}) {
  const loc = useLocation();
  const isActive = loc.pathname === to;
  if (mobile) {
    return (
      <Link
        to={to}
        onClick={onClick}
        className={`text-xl font-montserrat border-b border-gray-100 pb-2 ${
          isActive ? "text-[var(--color-darky)] font-bold" : "text-gray-600"
        }`}
      >
        {label}
      </Link>
    );
  }
  return (
    <Link
      to={to}
      className={`text-[16px] font-montserrat font-normal pb-1 transition-all duration-300 ${
        isActive
          ? "text-[var(--color-darky)] border-b-2 border-[var(--color-darky)] font-semibold scale-105"
          : "text-gray-500 hover:text-[var(--color-darky)] hover:scale-105"
      }`}
    >
      {label}
    </Link>
  );
}

export function Header() {
  const { user, signOut } = useAuth();
  const { items } = useCart();
  const nav = useNavigate();
  const count = cartCount(items);
  const [open, setOpen] = useState(false);

  // Close drawer on route change
  const loc = useLocation();
  useEffect(() => {
    setOpen(false);
  }, [loc.pathname]);

  const handleLogout = async () => {
    await signOut();
    nav({ to: "/login", search: { redirect: "/" } });
  };

  return (
    <header className="w-full bg-white sticky top-0 z-50 border-b border-gray-100 shadow-sm transition-all duration-300">
      <div className="container mx-auto flex justify-between items-center px-6 py-4">
        <Logo />

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-10">
          <nav className="flex items-center gap-8">
            {NAV_LINKS.map((l) => (
              <NavLinkItem key={l.path} to={l.path} label={l.name} />
            ))}

            <LangBtn />

            <Link
              to="/cart"
              className="relative cursor-pointer hover:scale-110 transition-transform"
            >
              <Bell className="size-[22px] text-[var(--color-darky)]" />
              {count > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 size-2 rounded-full border border-white" />
              )}
            </Link>
          </nav>

          {user ? (
            <div className="flex items-center gap-5">
              <Link
                to="/account"
                className="text-[var(--color-darky)] font-semibold hover:underline font-montserrat truncate max-w-[180px]"
              >
                {user.firstName || user.email?.split("@")[0] || "Account"}
              </Link>
              <button
                onClick={handleLogout}
                className="text-[var(--color-darky)] hover:text-red-500 font-semibold hover:underline cursor-pointer font-montserrat"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              search={{ redirect: "/account" }}
              className="btn-dark inline-flex min-w-[104px] items-center justify-center font-montserrat font-semibold"
            >
              Login
            </Link>
          )}
        </div>

        {/* Mobile trigger */}
        <button
          className="lg:hidden text-4xl text-[var(--color-darky)]"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
        >
          <Menu />
        </button>
      </div>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-[60] transition-all duration-500 lg:hidden ${open ? "visible" : "invisible"}`}
      >
        <div
          className={`absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`}
          onClick={() => setOpen(false)}
        />
        <div
          className={`absolute right-0 top-0 h-full w-72 bg-white shadow-2xl p-8 flex flex-col transition-transform duration-500 ${open ? "translate-x-0" : "translate-x-full"}`}
        >
          <div className="flex justify-end mb-8">
            <button onClick={() => setOpen(false)} aria-label="Close">
              <X className="size-7" />
            </button>
          </div>
          <nav className="flex flex-col gap-6">
            {NAV_LINKS.map((l) => (
              <NavLinkItem
                key={l.path}
                to={l.path}
                label={l.name}
                mobile
                onClick={() => setOpen(false)}
              />
            ))}
          </nav>
          <div className="mt-auto">
            {user ? (
              <div className="flex flex-col gap-3">
                <Link
                  to="/account"
                  onClick={() => setOpen(false)}
                  className="btn-dark w-full text-center font-montserrat truncate"
                >
                  {user.firstName || user.email?.split("@")[0] || "Account"}
                </Link>
                <button
                  onClick={() => {
                    setOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-[var(--color-darky)] hover:text-red-500 font-semibold hover:underline cursor-pointer"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                search={{ redirect: "/account" }}
                onClick={() => setOpen(false)}
                className="btn-dark w-full flex justify-center font-montserrat font-semibold"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const { user } = useAuth();
  const links = [
    { name: "Home", path: "/" as const },
    { name: "Search", path: "/search" as const },
    { name: "Wishlist", path: "/account/wishlist" as const },
    { name: "My Cart", path: "/cart" as const },
    ...(!user
      ? [
          { name: "Sign In", path: "/login" as const },
          { name: "Sign Up", path: "/signup" as const },
        ]
      : []),
  ];
  const loc = useLocation();

  return (
    <footer className="bg-[var(--color-darky)] text-white font-montserrat mt-16">
      <div className="container mx-auto px-6 py-12">
        <div className="flex flex-col lg:flex-row justify-between items-center border-b border-white/10 pb-10 gap-8">
          <Logo color="text-white" size="text-[32px]" />
          <nav className="flex flex-wrap justify-center gap-6 lg:gap-10">
            {links.map((l) => {
              const isActive = loc.pathname === l.path;
              return (
                <Link
                  key={l.path}
                  to={l.path}
                  search={l.path === "/login" ? { redirect: "/" } : undefined}
                  className={`text-[15px] font-montserrat transition-all duration-300 ${
                    isActive
                      ? "opacity-100 border-b border-white font-medium"
                      : "opacity-60 hover:opacity-100"
                  }`}
                >
                  {l.name}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-[13px] opacity-60 font-light">
          <p>Copyright © Lokit 2026. All Rights Reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:underline">
              Privacy Policy
            </a>
            <a href="#" className="hover:underline">
              Terms of Service
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
