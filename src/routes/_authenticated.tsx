import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { tokenStore, decodeJwt, isExpired } from "@/lib/lokit-api";

const readToken = createIsomorphicFn()
  .server(() => getCookie("lokit_jwt") ?? null)
  .client(() => tokenStore.get());

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: ({ location }) => {
    const tk = readToken();
    if (!tk || isExpired(decodeJwt(tk))) {
      throw redirect({ to: "/login", search: { redirect: location.pathname } });
    }
  },
  component: () => <Outlet />,
});
