import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Products, Variants, ProductImages, SIZES, COLORS, ApiError,
  type ProductDetailsResponse, type ProductVariantDetails, type ProductImageResponse,
} from "@/lib/lokit-api";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/product/$id")({
  component: ManageProduct,
});

function ManageProduct() {
  const { id } = Route.useParams();
  const productId = Number(id);
  const [product, setProduct] = useState<ProductDetailsResponse | null>(null);
  const [variants, setVariants] = useState<ProductVariantDetails[]>([]);
  const [images, setImages] = useState<ProductImageResponse[]>([]);

  const reloadVariants = () => Variants.byProduct(productId).then(setVariants).catch(() => setVariants([]));
  const reloadImages = () => ProductImages.byProduct(productId).then(setImages).catch(() => setImages([]));

  useEffect(() => {
    Products.details(productId).then(setProduct).catch(() => setProduct(null));
    reloadVariants();
    reloadImages();
  }, [productId]);

  // Variant form (modal-style card)
  const [showVariantForm, setShowVariantForm] = useState(false);
  const [vSize, setVSize] = useState(""); const [vColor, setVColor] = useState("");
  const [vSku, setVSku] = useState(""); const [vPrice, setVPrice] = useState("");
  const [vStock, setVStock] = useState(""); const [vDiscount, setVDiscount] = useState("0");
  const [vFiles, setVFiles] = useState<File[]>([]);
  const [vBusy, setVBusy] = useState(false);

  function resetVariantForm() {
    setVSize(""); setVColor(""); setVSku(""); setVPrice(""); setVStock("");
    setVDiscount("0"); setVFiles([]);
  }

  function onPickFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const list = Array.from(e.target.files ?? []);
    const ok: File[] = [];
    for (const f of list) {
      if (!/^image\/(jpe?g|png|webp)$/i.test(f.type)) { toast.error(`${f.name}: unsupported format`); continue; }
      if (f.size > 5 * 1024 * 1024) { toast.error(`${f.name}: exceeds 5MB`); continue; }
      ok.push(f);
    }
    setVFiles((prev) => [...prev, ...ok]);
    e.target.value = "";
  }

  function fileToDataUrl(f: File): Promise<string> {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result));
      r.onerror = () => rej(r.error);
      r.readAsDataURL(f);
    });
  }

  async function addVariant(e: React.FormEvent) {
    e.preventDefault();
    if (!vSize || !vColor || !vSku.trim() || !vPrice || !vStock) { toast.error("Fill all required fields"); return; }
    const discount = Number(vDiscount || "0");
    if (discount < 0 || discount > 100) { toast.error("Discount must be 0–100"); return; }
    setVBusy(true);
    try {
      await Variants.create({
        productId, sizeId: Number(vSize), colorId: Number(vColor),
        sku: vSku.trim(), price: Number(vPrice), stock: Number(vStock),
        discount,
      });
      // Upload chosen images as product images (DB stores images at product level)
      for (let i = 0; i < vFiles.length; i++) {
        try {
          const url = await fileToDataUrl(vFiles[i]);
          await ProductImages.create({ productId, imageUrl: url, isMain: false });
        } catch { /* skip single image failure */ }
      }
      toast.success("Variant added");
      resetVariantForm();
      setShowVariantForm(false);
      reloadVariants();
      if (vFiles.length) reloadImages();
    } catch (err) { toast.error(err instanceof ApiError ? err.message : "Failed"); }
    finally { setVBusy(false); }
  }
  async function delVariant(id: number) {
    if (!confirm("Delete variant?")) return;
    try { await Variants.remove(id); toast.success("Deleted"); reloadVariants(); }
    catch (err) { toast.error(err instanceof ApiError ? err.message : "Failed"); }
  }

  // Image form
  const [imgUrl, setImgUrl] = useState(""); const [imgMain, setImgMain] = useState(false);
  const [iBusy, setIBusy] = useState(false);
  async function addImage(e: React.FormEvent) {
    e.preventDefault();
    if (!imgUrl.trim()) { toast.error("Image URL is required"); return; }
    setIBusy(true);
    try {
      await ProductImages.create({ productId, imageUrl: imgUrl.trim(), isMain: imgMain });
      toast.success("Image added");
      setImgUrl(""); setImgMain(false);
      reloadImages();
    } catch (err) { toast.error(err instanceof ApiError ? err.message : "Failed"); }
    finally { setIBusy(false); }
  }
  async function delImage(id: number) {
    if (!confirm("Delete image?")) return;
    try { await ProductImages.remove(id); toast.success("Deleted"); reloadImages(); }
    catch (err) { toast.error(err instanceof ApiError ? err.message : "Failed"); }
  }
  async function setMain(id: number) {
    try { await ProductImages.setMain(id); toast.success("Main image set"); reloadImages(); }
    catch (err) { toast.error(err instanceof ApiError ? err.message : "Failed"); }
  }

  return (
    <div className="space-y-8">
      <div>
        <Link to="/admin/catalog" className="text-sm text-muted-foreground hover:underline">← Back to products</Link>
        <h1 className="mt-2 font-display text-3xl">{product?.name ?? `Product #${productId}`}</h1>
        {product && (
          <p className="mt-1 text-sm text-muted-foreground">
            {product.brandName} · {product.categoryName} · {product.departmentName} · {product.materialName}
          </p>
        )}
      </div>

      {/* Variants */}
      <section className="rounded-2xl border border-border bg-background p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl">Variants</h2>
          {!showVariantForm && (
            <button onClick={() => setShowVariantForm(true)}
              className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background">
              + Add Variant
            </button>
          )}
        </div>

        {showVariantForm && (
          <form onSubmit={addVariant} className="mt-6 rounded-2xl border border-border bg-background p-6 shadow-sm">
            <h3 className="text-lg font-semibold">Add New Variant</h3>

            <div className="mt-6 space-y-4">
              <select value={vSize} onChange={(e) => setVSize(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm">
                <option value="">Size</option>
                {SIZES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>

              <select value={vColor} onChange={(e) => setVColor(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm">
                <option value="">Colors</option>
                {COLORS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <input value={vPrice} onChange={(e) => setVPrice(e.target.value)} placeholder="Price (EGP)"
                  type="number" min="0" step="0.01"
                  className="rounded-xl border border-border bg-background px-4 py-3 text-sm" />
                <input value={vStock} onChange={(e) => setVStock(e.target.value)} placeholder="Stock Quantity"
                  type="number" min="0"
                  className="rounded-xl border border-border bg-background px-4 py-3 text-sm" />
                <div className="relative">
                  <label className="absolute -top-2 start-3 bg-background px-1 text-[11px] text-muted-foreground">Discount (%)</label>
                  <input value={vDiscount} onChange={(e) => setVDiscount(e.target.value)}
                    type="number" min="0" max="100" step="1"
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm" />
                </div>
              </div>

              <input value={vSku} onChange={(e) => setVSku(e.target.value)} placeholder="SKU (unique)"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm" />

              <div>
                <h4 className="text-sm font-semibold">Variant Images</h4>
                <label htmlFor="variant-files"
                  className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-3 text-sm hover:bg-muted/40">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                    strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                  <span className="font-medium">Upload Images</span>
                </label>
                <input id="variant-files" type="file" accept="image/jpeg,image/png,image/webp"
                  multiple className="hidden" onChange={onPickFiles} />
                <p className="mt-2 text-xs text-muted-foreground">
                  Accepted formats: JPG, JPEG, PNG, WEBP · Maximum 5MB per image · Multiple images allowed · Show all angles for better conversions
                </p>

                {vFiles.length > 0 && (
                  <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {vFiles.map((f, i) => (
                      <li key={i} className="flex items-center justify-between rounded-md border border-border px-2 py-1 text-xs">
                        <span className="truncate">{f.name}</span>
                        <button type="button" onClick={() => setVFiles((p) => p.filter((_, x) => x !== i))}
                          className="ms-2 text-red-600 hover:underline">×</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => { resetVariantForm(); setShowVariantForm(false); }}
                className="rounded-xl border border-border px-5 py-2.5 text-sm font-medium">
                Cancel
              </button>
              <button type="submit" disabled={vBusy}
                className="rounded-xl bg-foreground px-6 py-2.5 text-sm font-medium text-background disabled:opacity-50">
                {vBusy ? "Saving…" : "Add Variant"}
              </button>
            </div>
          </form>
        )}

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[600px] text-sm">
            <thead className="border-b border-border text-left text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              <tr>
                <th className="py-2 pe-4">SKU</th><th className="py-2 pe-4">Size</th><th className="py-2 pe-4">Color</th>
                <th className="py-2 pe-4 text-right">Price</th><th className="py-2 pe-4 text-right">Stock</th><th></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {variants.length === 0 ? (
                <tr><td colSpan={6} className="py-6 text-center text-muted-foreground">No variants yet.</td></tr>
              ) : variants.map((v) => (
                <tr key={v.id}>
                  <td className="py-2 pe-4">{v.sku}</td>
                  <td className="py-2 pe-4">{v.sizeName}</td>
                  <td className="py-2 pe-4">{v.colorName}</td>
                  <td className="py-2 pe-4 text-right tabular-nums">{Number(v.price).toLocaleString()} EGP</td>
                  <td className="py-2 pe-4 text-right">{v.stock}</td>
                  <td className="py-2 text-right">
                    <button onClick={() => delVariant(v.id)} className="text-xs text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Images */}
      <section className="rounded-2xl border border-border bg-background p-6">
        <h2 className="font-display text-xl">Images</h2>
        <form onSubmit={addImage} className="mt-4 flex flex-col gap-3 md:flex-row md:items-center">
          <input value={imgUrl} onChange={(e) => setImgUrl(e.target.value)} placeholder="https://image-url" className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={imgMain} onChange={(e) => setImgMain(e.target.checked)} /> Main image
          </label>
          <button type="submit" disabled={iBusy} className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-50">
            {iBusy ? "…" : "Add image"}
          </button>
        </form>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {images.length === 0 ? (
            <p className="col-span-full text-sm text-muted-foreground">No images yet.</p>
          ) : images.map((img) => (
            <div key={img.id} className="rounded-xl border border-border p-2">
              <img src={img.imageUrl} alt="" className="aspect-square w-full object-cover" />
              <div className="mt-2 flex items-center justify-between text-xs">
                {img.isMain ? <span className="rounded bg-foreground px-2 py-0.5 text-background">Main</span>
                  : <button onClick={() => setMain(img.id)} className="hover:underline">Set main</button>}
                <button onClick={() => delImage(img.id)} className="text-red-600 hover:underline">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
