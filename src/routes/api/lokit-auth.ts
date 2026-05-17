import { createFileRoute } from "@tanstack/react-router";
import { setCookie, deleteCookie } from "@tanstack/react-start/server";

const TOKEN_COOKIE = "lokit_jwt";

function decodeExp(token: string): number | null {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "===".slice((b64.length + 3) % 4);
    const json = Buffer.from(padded, "base64").toString("utf-8");
    const claims = JSON.parse(json) as { exp?: number };
    return typeof claims.exp === "number" ? claims.exp : null;
  } catch {
    return null;
  }
}

export const Route = createFileRoute("/api/lokit-auth")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let token = "";
        try {
          const body = (await request.json()) as { token?: string };
          token = typeof body?.token === "string" ? body.token : "";
        } catch {
          return new Response("Invalid JSON", { status: 400 });
        }
        if (!token || token.length < 10 || token.length > 4096) {
          return new Response("Invalid token", { status: 400 });
        }
        const exp = decodeExp(token);
        const maxAge = exp ? Math.max(0, exp - Math.floor(Date.now() / 1000)) : 60 * 60 * 24 * 7;
        setCookie(TOKEN_COOKIE, token, {
          httpOnly: true,
          secure: true,
          sameSite: "none",
          path: "/",
          maxAge,
        });
        return Response.json({ ok: true });
      },
      DELETE: async () => {
        deleteCookie(TOKEN_COOKIE, { path: "/" });
        return Response.json({ ok: true });
      },
    },
  },
});
