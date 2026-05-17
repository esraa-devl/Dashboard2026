import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import { useAuth } from "@/lib/auth";
import { pushRecent } from "@/lib/recently-viewed";
import { Products, TryOn, type ProductDetailsResponse } from "@/lib/lokit-api";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ShoppingBag, Heart, Sparkles, Camera, Image as ImageIcon, Loader2, Download } from "lucide-react";
import { toast } from "sonner";
import { products as catalogProducts } from "@/data/catalog";
import { ProductCard } from "@/components/product-card";

const COLOR_HEX: Record<string, string> = {
  black: "#000000", white: "#ffffff", red: "#dc2626", blue: "#2563eb",
  green: "#16a34a", yellow: "#facc15", gray: "#6b7280", grey: "#6b7280",
  orange: "#f97316", purple: "#7c3aed", pink: "#ec4899", brown: "#78350f",
  beige: "#e7d7b8", navy: "#1e3a8a",
};
function colorToHex(name: string): string {
  return COLOR_HEX[name?.toLowerCase()?.trim()] ?? name?.toLowerCase() ?? "#cccccc";
}

export const Route = createFileRoute("/products/$id")({
  loader: async ({ params }) => {
    try {
      return await Products.details(params.id);
    } catch {
      throw notFound();
    }
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} — LOKIT` },
          { name: "description", content: loaderData.description },
          { property: "og:title", content: `${loaderData.name} — LOKIT` },
          { property: "og:image", content: loaderData.images?.[0]?.imageUrl ?? "" },
        ]
      : [],
  }),
  component: ProductPage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-display text-3xl">Piece not found</h1>
      <Link to="/search" className="mt-6 inline-block underline">Back to shop</Link>
    </div>
  ),
});

function ProductPage() {
  const product = Route.useLoaderData() as ProductDetailsResponse;
  const gallery = product.images?.length ? product.images.map((i) => i.imageUrl) : [];
  const [activeImg, setActiveImg] = useState(gallery[0] ?? "");

  const sizeNames = Array.from(new Set(product.variants.map((v) => v.sizeName)));
  const colorNames = Array.from(new Set(product.variants.map((v) => v.colorName)));
  const [size, setSize] = useState(sizeNames[0] ?? "");
  const [color, setColor] = useState(colorNames[0] ?? "");

  const variant = product.variants.find((v) => v.sizeName === size && v.colorName === color)
    ?? product.variants[0];

  const { add } = useCart();
  const { isAuthenticated } = useAuth();
  const { has, toggle } = useWishlist();
  const nav = useNavigate();
  const saved = has(String(product.id));

  useEffect(() => { pushRecent(String(product.id)); }, [product.id]);
  useEffect(() => { setActiveImg(gallery[0] ?? ""); }, [product.id]);

  // Switch main image when color changes (map color index → image index)
  useEffect(() => {
    if (!colorNames.length || !gallery.length) return;
    const idx = colorNames.indexOf(color);
    if (idx >= 0 && idx < gallery.length) setActiveImg(gallery[idx]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [color]);

  const addToBag = () => {
    if (!isAuthenticated) {
      toast.message("Sign in to add to bag");
      nav({ to: "/login", search: { redirect: `/products/${product.id}` } });
      return;
    }
    if (!variant) return toast.error("Please select size and color");
    if (variant.stock <= 0) return toast.error("Out of stock");
    add({
      productId: String(product.id),
      variantId: variant.id,
      name: product.name,
      brandName: product.brandName,
      image: gallery[0] ?? "",
      price: variant.price,
      size: variant.sizeName,
      color: variant.colorName,
    });
    toast.success("Added to bag");
  };

  const onHeart = async () => {
    if (!isAuthenticated) {
      nav({ to: "/login", search: { redirect: `/products/${product.id}` } });
      return;
    }
    await toggle(String(product.id));
  };

  // ---------- AI Try-On ----------
  const [tryOnOpen, setTryOnOpen] = useState(false);
  const [tryFile, setTryFile] = useState<File | null>(null);
  const [tryPreview, setTryPreview] = useState<string | null>(null);
  const [tryResult, setTryResult] = useState<string | null>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const tryOnMutation = useMutation({
    mutationFn: async () => {
      if (!tryFile) throw new Error("Please select a photo first");
      const res = await TryOn.run(tryFile, product.id);
      return res.imageUrl || res.resultImageUrl || res.resultImage || res.image || res.url || "";
    },
    onSuccess: (url) => {
      if (!url) return toast.error("No image returned");
      setTryResult(url);
    },
    onError: (e: Error) => toast.error(e.message || "Try-on failed"),
  });

  const onPickFile = (f: File | undefined) => {
    if (!f) return;
    setTryResult(null);
    setTryFile(f);
    setTryPreview(URL.createObjectURL(f));
  };

  const openTryOn = () => {
    if (!isAuthenticated) {
      nav({ to: "/login", search: { redirect: `/products/${product.id}` } });
      return;
    }
    setTryOnOpen(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12 font-montserrat">
      <div className="md:grid md:grid-cols-2 md:gap-12">
        <div>
          <div className="bg-[var(--color-light-gray)] aspect-square rounded-[14px] overflow-hidden">
            {activeImg && <img src={activeImg} alt={product.name} className="h-full w-full object-cover" />}
          </div>
          {gallery.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-2">
              {gallery.map((src) => (
                <button
                  key={src}
                  onClick={() => setActiveImg(src)}
                  className={`aspect-square overflow-hidden rounded-[10px] bg-[var(--color-light-gray)] transition ${
                    activeImg === src
                      ? "ring-2 ring-[var(--color-darky)] ring-offset-2 ring-offset-white"
                      : "opacity-70 hover:opacity-100"
                  }`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="mt-8 md:mt-0 md:py-4">
          <div className="text-[12px] uppercase tracking-[0.25em] text-[var(--color-text-gray)] font-montserrat">{product.brandName}</div>
          <h1 className="mt-3 font-cormorant text-[36px] md:text-[44px] text-[var(--color-darky)] leading-tight">{product.name}</h1>
          <div className="mt-4 text-[22px] font-medium text-[var(--color-darky)]">
            {(variant?.price ?? 0).toLocaleString()} <span className="text-[14px] text-[var(--color-text-gray)] font-normal">EGP</span>
          </div>
          <p className="mt-5 text-[14px] text-[var(--color-text-gray)] leading-relaxed">{product.description}</p>

          {colorNames.length > 0 && (
            <div className="mt-7">
              <div className="text-[12px] uppercase tracking-[0.2em] text-[var(--color-text-gray)]">
                Color — <span className="text-[var(--color-darky)] font-medium normal-case tracking-normal">{color}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-3">
                {colorNames.map((c) => {
                  const swatch = colorToHex(c);
                  const selected = color === c;
                  return (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      title={c}
                      aria-label={c}
                      aria-pressed={selected}
                      className={`relative h-10 w-10 rounded-full border transition ${
                        selected
                          ? "border-[var(--color-darky)] ring-2 ring-[var(--color-darky)] ring-offset-2 ring-offset-white"
                          : "border-[#212A2F33] hover:border-[var(--color-darky)]"
                      }`}
                      style={{ backgroundColor: swatch }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {sizeNames.length > 0 && (
            <div className="mt-6">
              <div className="text-[12px] uppercase tracking-[0.2em] text-[var(--color-text-gray)]">Size</div>
              <div className="mt-3 flex flex-wrap gap-2">
                {sizeNames.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`min-w-12 rounded-[10px] border px-4 py-2.5 text-[13px] font-medium transition ${
                      size === s
                        ? "border-[var(--color-darky)] bg-[var(--color-darky)] text-white"
                        : "border-[#212A2F33] text-[var(--color-darky)] hover:border-[var(--color-darky)]"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex gap-3">
            <button
              onClick={addToBag}
              className="inline-flex flex-1 items-center justify-center gap-2 bg-[var(--color-darky)] text-white rounded-[10px] px-6 py-4 text-[14px] font-medium transition hover:opacity-90"
            >
              <ShoppingBag className="size-4" /> Add to Bag
            </button>
            <button
              onClick={onHeart}
              className="rounded-[10px] border border-[var(--color-darky)] px-4 py-4 transition hover:bg-[var(--color-darky)] hover:text-white text-[var(--color-darky)]"
              aria-label="Save"
            >
              <Heart className={`size-4 ${saved ? "fill-current" : ""}`} />
            </button>
          </div>

          <button
            onClick={openTryOn}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-[10px] border border-[var(--color-darky)] text-[var(--color-darky)] px-6 py-4 text-[14px] font-medium transition hover:bg-[var(--color-darky)] hover:text-white"
          >
            <Sparkles className="size-4" /> AI Try-On
          </button>

          {variant && variant.stock <= 5 && variant.stock > 0 && (
            <p className="mt-3 text-[12px] text-[var(--color-error-red)] font-medium">Only {variant.stock} left in stock</p>
          )}
        </div>
      </div>

      {/* AI Try-On Dialog */}
      <Dialog open={tryOnOpen} onOpenChange={(o) => { setTryOnOpen(o); if (!o) setTryResult(null); }}>
        <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">
          <DialogHeader className="px-6 pt-6 pb-4">
            <DialogTitle className="text-center text-base font-medium tracking-wide">
              AI Try-On Preview
            </DialogTitle>
          </DialogHeader>

          <div className="px-6">
            <div className="aspect-[3/4] w-full bg-secondary flex items-center justify-center overflow-hidden">
              {tryOnMutation.isPending ? (
                <div className="flex flex-col items-center gap-3 text-muted-foreground">
                  <Loader2 className="size-8 animate-spin" />
                  <span className="text-xs uppercase tracking-widest">Generating…</span>
                </div>
              ) : tryResult ? (
                <img src={tryResult} alt="Try-on result" className="h-full w-full object-cover" />
              ) : tryPreview ? (
                <img src={tryPreview} alt="Your photo" className="h-full w-full object-cover" />
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <ImageIcon className="size-10 opacity-50" />
                  <span className="text-xs">No image selected</span>
                </div>
              )}
            </div>
          </div>

          <div className="p-6 space-y-3">
            <button
              onClick={() => tryOnMutation.mutate()}
              disabled={!tryFile || tryOnMutation.isPending}
              className="inline-flex w-full items-center justify-center gap-2 bg-foreground px-6 py-3.5 text-sm text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {tryOnMutation.isPending ? (
                <><Loader2 className="size-4 animate-spin" /> Generating</>
              ) : (
                <><Sparkles className="size-4" /> Try On Product</>
              )}
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 border border-border px-4 py-3 text-sm transition hover:border-foreground"
              >
                <Camera className="size-4" /> Camera
              </button>
              <button
                onClick={() => galleryInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 border border-border px-4 py-3 text-sm transition hover:border-foreground"
              >
                <ImageIcon className="size-4" /> Gallery
              </button>
            </div>

            {tryResult && (
              <a
                href={tryResult}
                download={`tryon-${product.id}.png`}
                className="inline-flex w-full items-center justify-center gap-2 text-xs text-muted-foreground underline-offset-4 hover:underline"
              >
                <Download className="size-3.5" /> Download result
              </a>
            )}

            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => onPickFile(e.target.files?.[0])}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="user"
              className="hidden"
              onChange={(e) => onPickFile(e.target.files?.[0])}
            />
          </div>
        </DialogContent>
      </Dialog>

      <ProductTabs product={product} />
      <FamiliarProducts product={product} />
    </div>
  );
}

function ProductTabs({ product }: { product: ProductDetailsResponse }) {
  const [tab, setTab] = useState<"desc" | "details">("desc");
  return (
    <section className="mt-20 font-montserrat">
      <div className="flex gap-8 border-b border-[#212A2F1F]">
        {[
          { id: "desc" as const, label: "Description" },
          { id: "details" as const, label: "Product Details" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`pb-3 text-[14px] tracking-wide transition relative ${
              tab === t.id ? "text-[var(--color-darky)] font-semibold" : "text-[var(--color-text-gray)] hover:text-[var(--color-darky)]"
            }`}
          >
            {t.label}
            {tab === t.id && <span className="absolute -bottom-px left-0 right-0 h-[2px] bg-[var(--color-darky)]" />}
          </button>
        ))}
      </div>
      <div className="py-6 text-[14px] text-[var(--color-text-gray)] leading-relaxed max-w-3xl">
        {tab === "desc" ? (
          <p>{product.description || "No description available."}</p>
        ) : (
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
            <Detail k="Brand" v={product.brandName} />
            <Detail k="Category" v={(product as { categoryName?: string }).categoryName} />
            <Detail k="Material" v={(product as { materialName?: string }).materialName} />
            <Detail k="Available Sizes" v={Array.from(new Set(product.variants.map((v) => v.sizeName))).join(", ")} />
            <Detail k="Available Colors" v={Array.from(new Set(product.variants.map((v) => v.colorName))).join(", ")} />
          </dl>
        )}
      </div>
    </section>
  );
}

function Detail({ k, v }: { k: string; v?: string }) {
  if (!v) return null;
  return (
    <div className="flex gap-3 border-b border-[#212A2F12] py-2">
      <dt className="text-[var(--color-darky)] font-medium min-w-[120px]">{k}</dt>
      <dd className="text-[var(--color-text-gray)]">{v}</dd>
    </div>
  );
}

function FamiliarProducts({ product }: { product: ProductDetailsResponse }) {
  const familiar = catalogProducts
    .filter((p) => p.brandName === product.brandName && p.id !== String(product.id))
    .slice(0, 4);
  if (familiar.length === 0) return null;
  return (
    <section className="mt-20 font-montserrat">
      <div className="flex items-end justify-between mb-6">
        <h2 className="font-cormorant text-[32px] md:text-[40px] text-[var(--color-darky)]">Familiar Products</h2>
        <Link to="/search" className="text-[13px] text-[var(--color-text-gray)] hover:text-[var(--color-darky)] underline-offset-4 hover:underline">
          View All
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
        {familiar.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
