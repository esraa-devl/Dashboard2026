import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Products, Brands, Categories, Departments, Materials, AdminProducts,
  Variants, ProductImages,
  type ProductSearchResponse, type BrandResponse, type CategoryResponse,
  type DepartmentResponse, type MaterialResponse, ApiError,
} from "@/lib/lokit-api";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/catalog")({
  component: AdminCatalog,
});

type Form = {
  name: string;
  description: string;
  brandId: string;
  categoryId: string;
  materialId: string;
  departmentId: string;
};
const empty: Form = { name: "", description: "", brandId: "", categoryId: "", materialId: "", departmentId: "" };

function AdminCatalog() {
  const [products, setProducts] = useState<ProductSearchResponse[] | null>(null);
  const [brands, setBrands] = useState<BrandResponse[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [departments, setDepartments] = useState<DepartmentResponse[]>([]);
  const [materials, setMaterials] = useState<MaterialResponse[]>([]);
  const [q, setQ] = useState("");
  const [form, setForm] = useState<Form>(empty);
  const [busy, setBusy] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const refreshProducts = () => Products.search().then(setProducts).catch(() => setProducts([]));

  useEffect(() => {
    refreshProducts();
    Brands.list().then(setBrands).catch(() => setBrands([]));
    Categories.list().then(setCategories).catch(() => setCategories([]));
    Departments.list().then(setDepartments).catch(() => setDepartments([]));
    Materials.list().then(setMaterials).catch(() => setMaterials([]));
  }, []);

  const filtered = useMemo(() => {
    const list = products ?? [];
    if (!q.trim()) return list;
    const n = q.toLowerCase();
    return list.filter((p) =>
      p.name?.toLowerCase().includes(n) ||
      p.brandName?.toLowerCase().includes(n) ||
      p.categoryName?.toLowerCase().includes(n),
    );
  }, [products, q]);

  function set<K extends keyof Form>(k: K, v: string) { setForm((f) => ({ ...f, [k]: v })); }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.description.trim() || !form.brandId || !form.categoryId || !form.materialId || !form.departmentId) {
      toast.error("Fill all required fields");
      return;
    }
    setBusy(true);
    try {
      await AdminProducts.create({
        name: form.name.trim(),
        description: form.description.trim(),
        brandId: Number(form.brandId),
        categoryId: Number(form.categoryId),
        materialId: Number(form.materialId),
        departmentId: Number(form.departmentId),
      });
      toast.success("Product created");
      setForm(empty);
      setShowForm(false);
      refreshProducts();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to create product");
    } finally { setBusy(false); }
  }

  async function onDelete(id: number) {
    if (!confirm("Delete this product? All variants and images will also be removed.")) return;
    try {
      // Cascade-delete dependents first (backend FK constraints prevent direct product delete)
      const [variants, images] = await Promise.all([
        Variants.byProduct(id).catch(() => []),
        ProductImages.byProduct(id).catch(() => []),
      ]);
      await Promise.all(variants.map((v) => Variants.remove(v.id).catch(() => null)));
      await Promise.all(images.map((i) => ProductImages.remove(i.id).catch(() => null)));
      await AdminProducts.remove(id);
      toast.success("Deleted");
      refreshProducts();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to delete");
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-3 gap-px bg-border">
        <Stat label="Products" value={(products?.length ?? 0).toString()} />
        <Stat label="Brands" value={brands.length.toString()} />
        <Stat label="Categories" value={categories.length.toString()} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search products by name, brand, category…"
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm md:max-w-md"
        />
        <button
          onClick={() => setShowForm((v) => !v)}
          className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background"
        >
          {showForm ? "Close" : "+ New product"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={onSubmit} className="rounded-2xl border border-border bg-background p-6">
          <h2 className="font-display text-xl">New product</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Create a SKU under a brand. Variants and images can be added separately.
          </p>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Product name">
              <input value={form.name} onChange={(e) => set("name", e.target.value)} maxLength={100}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
            </Field>
            <Field label="Brand">
              <Select value={form.brandId} onChange={(v) => set("brandId", v)}
                options={brands.map((b) => ({ value: String(b.id), label: b.name }))} placeholder="Select brand" />
            </Field>
            <Field label="Category">
              <Select value={form.categoryId} onChange={(v) => set("categoryId", v)}
                options={categories.map((c) => ({ value: String(c.id), label: c.name }))} placeholder="Select category" />
            </Field>
            <Field label="Department">
              <Select value={form.departmentId} onChange={(v) => set("departmentId", v)}
                options={departments.map((d) => ({ value: String(d.id), label: d.name }))} placeholder="Select department" />
            </Field>
            <Field label="Material">
              <Select value={form.materialId} onChange={(v) => set("materialId", v)}
                options={materials.map((m) => ({ value: String(m.id), label: m.name }))} placeholder="Select material" />
            </Field>
            <Field label="Description" className="md:col-span-2">
              <textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={4}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
            </Field>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={() => { setForm(empty); setShowForm(false); }}
              className="rounded-md border border-border px-4 py-2 text-sm">Cancel</button>
            <button type="submit" disabled={busy}
              className="rounded-md bg-foreground px-5 py-2 text-sm font-medium text-background disabled:opacity-50">
              {busy ? "Saving…" : "Save product"}
            </button>
          </div>
        </form>
      )}

      {products === null ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : filtered.length === 0 ? (
        <p className="border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          No products.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-background">
          <table className="w-full min-w-[700px] text-sm">
            <thead className="border-b border-border text-left text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Image</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Brand</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Min price</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt="" className="h-12 w-12 object-cover" />
                    ) : (
                      <div className="h-12 w-12 bg-muted" />
                    )}
                  </td>
                  <td className="px-4 py-3">{p.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.brandName}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.categoryName}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{Number(p.minPrice ?? 0).toLocaleString()} EGP</td>
                  <td className="px-4 py-3 text-right">
                    <Link to="/admin/product/$id" params={{ id: String(p.id) }} className="text-xs hover:underline">Manage</Link>
                    <button onClick={() => onDelete(p.id)} className="ms-3 text-xs text-red-600 hover:underline">Delete</button>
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

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-background p-6">
      <div className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">{label}</div>
      <div className="mt-3 font-display text-3xl">{value}</div>
    </div>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className ?? ""}`}>
      <div className="mb-1.5 text-sm font-medium">{label}</div>
      {children}
    </label>
  );
}

function Select({
  value, onChange, options, placeholder,
}: {
  value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[]; placeholder: string;
}) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm">
      <option value="">{placeholder}</option>
      {options.map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
    </select>
  );
}
