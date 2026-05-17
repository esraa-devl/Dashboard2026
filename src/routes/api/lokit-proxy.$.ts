import { createFileRoute } from "@tanstack/react-router";
import { getCookie } from "@tanstack/react-start/server";

const UPSTREAM =
  process.env.LOKIT_API_URL ?? "https://lokit-production.up.railway.app";

const TOKEN_COOKIE = "lokit_jwt";

const HOP_BY_HOP = new Set([
  "host",
  "connection",
  "content-length",
  "transfer-encoding",
  "accept-encoding",
  "cookie",
  "authorization",
]);

async function forward({ request, params }: { request: Request; params: { _splat?: string } }) {
  const splat = params._splat ?? "";
  const incoming = new URL(request.url);
  const target = new URL(`/${splat}`, UPSTREAM);
  incoming.searchParams.forEach((v, k) => target.searchParams.set(k, v));

  const headers = new Headers();
  request.headers.forEach((v, k) => {
    if (!HOP_BY_HOP.has(k.toLowerCase())) headers.set(k, v);
  });

  const token = getCookie(TOKEN_COOKIE);
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const init: RequestInit = { method: request.method, headers };
  if (request.method !== "GET" && request.method !== "HEAD") {
    const buf = await request.arrayBuffer();
    if (buf.byteLength > 0) init.body = buf;
  }

  const upstream = await fetch(target.toString(), init);
  const respHeaders = new Headers();
  upstream.headers.forEach((v, k) => {
    const lk = k.toLowerCase();
    if (lk === "content-encoding" || lk === "transfer-encoding" || lk === "content-length") return;
    respHeaders.set(k, v);
  });
  return new Response(upstream.body, { status: upstream.status, headers: respHeaders });
}

export const Route = createFileRoute("/api/lokit-proxy/$")({
  server: {
    handlers: {
      GET: forward,
      POST: forward,
      PUT: forward,
      PATCH: forward,
      DELETE: forward,
      OPTIONS: forward,
    },
  },
});
