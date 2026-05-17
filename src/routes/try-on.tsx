import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { products, findProduct, loadCatalog, hydrateCatalog } from "@/data/catalog";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { TryOn } from "@/lib/lokit-api";
import { Sparkles, Upload, Download, Loader2, ImageIcon, AlertCircle } from "lucide-react";

const search = z.object({ product: z.string().optional() });

export const Route = createFileRoute("/try-on")({
  validateSearch: (s) => search.parse(s),
  loader: async () => {
    return await loadCatalog();
  },
  head: () => ({
    meta: [
      { title: "Virtual Try-On — LOKIT" },
      { name: "description", content: "Upload a photo and try LOKIT pieces on with AI." },
    ],
  }),
  component: TryOnPage,
});

async function fileToResizedDataUrl(file: File, maxDim = 1280, quality = 0.85): Promise<string> {
  const dataUrl = await new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(file);
  });
  const img = new Image();
  await new Promise<void>((res, rej) => {
    img.onload = () => res();
    img.onerror = () => rej(new Error("Could not load image"));
    img.src = dataUrl;
  });
  const scale = Math.min(maxDim / img.width, maxDim / img.height, 1);
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", quality);
}

async function urlToDataUrl(url: string): Promise<string> {
  const r = await fetch(url);
  const blob = await r.blob();
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => res(fr.result as string);
    fr.onerror = () => rej(fr.error);
    fr.readAsDataURL(blob);
  });
}

function TryOnPage() {
  hydrateCatalog(Route.useLoaderData());
  const { t } = useI18n();
  const search = Route.useSearch();
  const { isAuthenticated, isAdmin } = useAuth();
  const nav = useNavigate();
  const [personUrl, setPersonUrl] = useState<string | null>(null);
  const [personFile, setPersonFile] = useState<File | null>(null);
  const [productId, setProductId] = useState<string | null>(search.product ?? products[0]?.id ?? null);
  const [result, setResult] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { if (search.product) setProductId(search.product); }, [search.product]);

  const mutation = useMutation({
    mutationFn: async () => {
      if (!personFile || !productId) throw new Error("Pick a photo and a product.");
      const res = await TryOn.run(personFile, productId);
      const url =
        res.imageUrl || res.resultImageUrl || res.resultImage || res.image || res.url;
      if (!url) throw new Error(res.message || "No image returned from try-on service.");
      return url;
    },
    onSuccess: (url) => { setResult(url); setErrorMsg(null); },
    onError: (e: Error) => { setErrorMsg(e.message || t("tryon.error")); setResult(null); },
  });

  const onGenerate = () => {
    if (!isAuthenticated) {
      nav({ to: "/login", search: { redirect: `/try-on${productId ? `?product=${productId}` : ""}` } });
      return;
    }
    if (isAdmin) {
      setErrorMsg("Virtual Try-On is available for customer accounts only. Please sign in with a customer account to use this feature.");
      return;
    }
    mutation.mutate();
  };

  const product = productId ? findProduct(productId) : undefined;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
        <Sparkles className="size-3.5" /> AI Studio
      </div>
      <h1 className="mt-3 font-display text-4xl md:text-6xl text-balance">
        {t("section.tryon.title")}
      </h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{t("section.tryon.body")}</p>

      {isAdmin && (
        <div className="mt-6 flex items-start gap-2 border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive max-w-2xl">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>You're signed in as an admin. Virtual Try-On is available for customer accounts only.</span>
        </div>
      )}

      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        {/* LEFT: controls */}
        <div className="space-y-8">
          {/* Step 1: Upload */}
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">01 — {t("tryon.upload")}</div>
            <div
              onClick={() => fileRef.current?.click()}
              className="mt-3 flex aspect-[3/4] cursor-pointer items-center justify-center overflow-hidden border border-dashed border-border bg-secondary transition hover:border-foreground"
            >
              {personUrl ? (
                <img src={personUrl} alt="You" className="h-full w-full object-cover" />
              ) : (
                <div className="flex flex-col items-center gap-2 p-6 text-center text-sm text-muted-foreground">
                  <Upload className="size-6" />
                  <div>{t("tryon.upload")}</div>
                  <div className="text-xs">{t("tryon.uploadHint")}</div>
                </div>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setResult(null);
                    setErrorMsg(null);
                    setPersonFile(f);
                    setPersonUrl(await fileToResizedDataUrl(f));
                  }
                }}
              />
            </div>
          </div>

          {/* Step 2: Choose product */}
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">02 — {t("tryon.choose")}</div>
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {products.map((p) => (
                <button
                  key={p.id}
                  onClick={() => { setProductId(p.id); setResult(null); }}
                  className={`group relative aspect-square overflow-hidden bg-secondary transition ${
                    productId === p.id ? "ring-2 ring-foreground ring-offset-2 ring-offset-background" : ""
                  }`}
                  title={p.name}
                >
                  <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
            {product && (
              <div className="mt-3 text-xs text-muted-foreground">
                {product.name} · {product.price.toLocaleString()} {t("egp")}
              </div>
            )}
          </div>

          {/* Step 3: Generate */}
          <button
            onClick={onGenerate}
            disabled={!personFile || !productId || mutation.isPending}
            className="inline-flex w-full items-center justify-center gap-2 bg-foreground px-6 py-4 text-sm text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {mutation.isPending ? (
              <><Loader2 className="size-4 animate-spin" /> {t("tryon.generating")}</>
            ) : (
              <><Sparkles className="size-4" /> {t("tryon.generate")}</>
            )}
          </button>

          {errorMsg && (
            <div className="flex items-start gap-2 border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* RIGHT: result */}
        <div>
          <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{t("tryon.result")}</div>
          <div className="mt-3 grid grid-cols-2 gap-px bg-border">
            <div className="relative aspect-[3/4] bg-secondary">
              <span className="absolute left-2 top-2 z-10 bg-background px-2 py-0.5 text-[10px] uppercase tracking-widest">
                {t("tryon.before")}
              </span>
              {personUrl ? (
                <img src={personUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                  <ImageIcon className="size-8" />
                </div>
              )}
            </div>
            <div className="relative aspect-[3/4] bg-secondary">
              <span className="absolute left-2 top-2 z-10 bg-background px-2 py-0.5 text-[10px] uppercase tracking-widest">
                {t("tryon.after")}
              </span>
              {mutation.isPending ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-muted-foreground">
                  <Loader2 className="size-8 animate-spin" />
                  <div className="text-xs">{t("tryon.generating")}</div>
                </div>
              ) : result ? (
                <img src={result} alt="Try-on result" className="h-full w-full object-cover fade-up" />
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                  <Sparkles className="size-8 opacity-40" />
                </div>
              )}
            </div>
          </div>

          {result && (
            <a
              href={result}
              download="lokit-tryon.png"
              className="mt-4 inline-flex items-center gap-2 border border-foreground px-5 py-3 text-sm transition hover:bg-foreground hover:text-background"
            >
              <Download className="size-4" /> {t("tryon.download")}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
