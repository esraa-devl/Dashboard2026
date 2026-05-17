import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, useMemo } from "react";
import {
  brands,
  products,
  loadCatalog,
  hydrateCatalog,
  type CatalogSnapshot,
} from "@/data/catalog";
import { ProductCard } from "@/components/product-card";
import { TopSection } from "@/components/top-section";
import { Search, X, Plus, Minus, ChevronLeft, ChevronRight } from "lucide-react";
import { z } from "zod";

const searchSchema = z
  .object({
    q: z.string().optional(),
    brand: z.string().optional(),
    category: z.string().optional(),
    page: z.coerce.number().int().min(1).optional(),
  })
  .catch({});

const PAGE_SIZE = 9;

export const Route = createFileRoute("/search")({
  validateSearch: (s) => searchSchema.parse(s),
  loader: (): Promise<CatalogSnapshot> => loadCatalog(),
  head: () => ({ meta: [{ title: "Search — LOKIT" }] }),
  component: SearchPage,
});

function SearchPage() {
  hydrateCatalog(Route.useLoaderData());
  const params = Route.useSearch();
  const navigate = useNavigate({ from: "/search" });

  const [query, setQuery] = useState(params.q ?? "");
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    params.brand ? [params.brand] : [],
  );
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    params.category ? [params.category] : [],
  );
  const page = params.page ?? 1;
  const setPage = (n: number | ((prev: number) => number)) => {
    const next = typeof n === "function" ? n(page) : n;
    navigate({
      search: (prev: Record<string, unknown>) => ({ ...prev, page: next === 1 ? undefined : next }),
      replace: false,
    });
  };
  const [openSections, setOpenSections] = useState({ brand: true, category: true });

  useEffect(() => {
    const saved = sessionStorage.getItem("lokit:scroll:/search");
    if (!saved) return;
    const y = Number(saved);
    let tries = 0;
    const restore = () => {
      window.scrollTo(0, y);
      if (++tries < 6 && Math.abs(window.scrollY - y) > 4) setTimeout(restore, 80);
    };
    restore();
  }, []);

  const allCategories = Array.from(new Set(products.map((p) => p.categoryName).filter(Boolean)));

  const toggleSection = (k: keyof typeof openSections) =>
    setOpenSections((prev) => ({ ...prev, [k]: !prev[k] }));
  const toggleBrand = (name: string) =>
    setSelectedBrands((prev) =>
      prev.includes(name) ? prev.filter((b) => b !== name) : [...prev, name],
    );
  const toggleCategory = (c: string) =>
    setSelectedCategories((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c],
    );
  const resetAll = () => {
    setSelectedBrands([]);
    setSelectedCategories([]);
    setQuery("");
    setPage(1);
  };

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchQ = !query || p.name.toLowerCase().includes(query.toLowerCase());
      const matchBrand =
        selectedBrands.length === 0 ||
        selectedBrands.some((b) => p.brandName.toLowerCase() === b.toLowerCase());
      const matchCat =
        selectedCategories.length === 0 || selectedCategories.includes(p.categoryName);
      return matchQ && matchBrand && matchCat;
    });
  }, [query, selectedBrands, selectedCategories]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const activeTags = [
    ...selectedBrands.map((b) => ({ label: b, remove: () => toggleBrand(b) })),
    ...selectedCategories.map((c) => ({ label: c, remove: () => toggleCategory(c) })),
  ];

  return (
    <div>
      <TopSection name="Search" path="search" />

      <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 font-montserrat">
        <div className="flex gap-8">
          <aside className="hidden md:block w-64 shrink-0">
            {activeTags.length > 0 && (
              <div className="mb-5 rounded-[14px] border border-[#212A2F1F] p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[13px] font-medium text-[var(--color-darky)]">Active Filters</span>
                  <button
                    onClick={resetAll}
                    className="text-[11px] uppercase tracking-wider text-[var(--color-text-gray)] hover:text-[var(--color-error-red)] flex items-center gap-1 transition"
                  >
                    <X className="size-3" /> Reset All
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeTags.map((t, i) => (
                    <button
                      key={i}
                      onClick={t.remove}
                      className="flex items-center gap-1 text-[11px] rounded-full border border-[var(--color-darky)] text-[var(--color-darky)] px-2.5 py-1 hover:bg-[var(--color-darky)] hover:text-white transition"
                    >
                      <X className="size-2.5" /> {t.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <FilterSection
              title="Brand"
              open={openSections.brand}
              onToggle={() => toggleSection("brand")}
            >
              {brands.map((b) => (
                <label key={b.id} className="flex items-center gap-2 text-[13px] cursor-pointer py-1 text-[var(--color-text-gray)] hover:text-[var(--color-darky)] transition">
                  <input
                    type="checkbox"
                    checked={selectedBrands.includes(b.name)}
                    onChange={() => toggleBrand(b.name)}
                    className="accent-[var(--color-darky)] size-3.5"
                  />
                  {b.name}
                </label>
              ))}
            </FilterSection>
            <FilterSection
              title="Category"
              open={openSections.category}
              onToggle={() => toggleSection("category")}
            >
              {allCategories.map((c) => (
                <label key={c} className="flex items-center gap-2 text-[13px] cursor-pointer py-1 text-[var(--color-text-gray)] hover:text-[var(--color-darky)] transition">
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(c)}
                    onChange={() => toggleCategory(c)}
                    className="accent-[var(--color-darky)] size-3.5"
                  />
                  {c}
                </label>
              ))}
            </FilterSection>
          </aside>

          <div className="flex-1 min-w-0">
            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[var(--color-text-gray)]" />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search for pieces, brands…"
                className="w-full rounded-[10px] border border-[#212A2F29] bg-white pl-11 pr-4 py-3 text-[14px] outline-none focus:border-[var(--color-darky)] transition"
              />
            </div>
            {paged.length === 0 ? (
              <div className="py-24 text-center text-[14px] text-[var(--color-text-gray)] rounded-[14px] border border-dashed border-[#212A2F33]">
                No products found.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-2 lg:grid-cols-3 md:gap-x-6">
                {paged.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-between text-[13px] text-[var(--color-text-gray)]">
                <span>
                  Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)}{" "}
                  of {filtered.length} results.
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="rounded border border-border p-1.5 hover:border-foreground disabled:opacity-40"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  {(() => {
                    const windowSize = 5;
                    let start = Math.max(1, page - Math.floor(windowSize / 2));
                    let end = start + windowSize - 1;
                    if (end > totalPages) {
                      end = totalPages;
                      start = Math.max(1, end - windowSize + 1);
                    }
                    const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);
                    return (
                      <>
                        {start > 1 && (
                          <>
                            <button
                              onClick={() => setPage(1)}
                              className="size-8 rounded border border-border text-xs hover:border-foreground"
                            >
                              1
                            </button>
                            {start > 2 && <span className="px-1">...</span>}
                          </>
                        )}
                        {pages.map((n) => (
                          <button
                            key={n}
                            onClick={() => setPage(n)}
                            className={`size-8 rounded border text-xs transition ${page === n ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"}`}
                          >
                            {n}
                          </button>
                        ))}
                        {end < totalPages && (
                          <>
                            {end < totalPages - 1 && <span className="px-1">...</span>}
                            <button
                              onClick={() => setPage(totalPages)}
                              className="size-8 rounded border border-border text-xs hover:border-foreground"
                            >
                              {totalPages}
                            </button>
                          </>
                        )}
                      </>
                    );
                  })()}
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="rounded border border-border p-1.5 hover:border-foreground disabled:opacity-40"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterSection({
  title,
  open,
  onToggle,
  children,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-border pb-4 mb-4">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between py-2 text-sm font-medium"
      >
        {title}
        {open ? <Minus className="size-3.5" /> : <Plus className="size-3.5" />}
      </button>
      {open && <div className="mt-2 space-y-1">{children}</div>}
    </div>
  );
}
