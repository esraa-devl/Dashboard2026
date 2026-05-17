import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { Account, ApiError, decodeJwt, isExpired, tokenStore, type AccountResponse, type JwtClaims } from "./lokit-api";

type AuthCtx = {
  user: AccountResponse | null;
  claims: JwtClaims | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  signIn: (token: string) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

function collectRoleStrings(claims: JwtClaims | null): string[] {
  if (!claims) return [];
  const out: string[] = [];
  if (typeof claims.role === "string") out.push(claims.role);
  if (Array.isArray(claims.roles)) out.push(...claims.roles.map(String));
  if (Array.isArray(claims.authorities)) out.push(...claims.authorities.map(String));
  const scope = (claims as any).scope;
  if (typeof scope === "string") out.push(...scope.split(/\s+/));
  return out;
}
function claimsSayAdmin(claims: JwtClaims | null): boolean {
  return collectRoleStrings(claims).some((s) => /admin/i.test(s));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AccountResponse | null>(null);
  const [claims, setClaims] = useState<JwtClaims | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const tk = tokenStore.get();
    if (!tk) {
      setUser(null);
      setClaims(null);
      setIsAdmin(false);
      return;
    }
    const c = decodeJwt(tk);
    if (isExpired(c)) {
      await tokenStore.set(null);
      setUser(null);
      setClaims(null);
      setIsAdmin(false);
      return;
    }
    setClaims(c);

    // The backend JWT does NOT include a role claim. Detect admin by probing
    // /account: customers get 200, admins get 403 (Spring restricts /account
    // to ROLE_CUSTOMER). Fall back to claim-based detection if present.
    if (claimsSayAdmin(c)) {
      setIsAdmin(true);
      setUser(null);
      return;
    }
    try {
      const me = await Account.me();
      setUser(me);
      setIsAdmin(false);
    } catch (e) {
      if (e instanceof ApiError && e.status === 403) {
        // Forbidden on /account ⇒ user is authenticated but not a CUSTOMER ⇒ admin.
        setIsAdmin(true);
        setUser(null);
      } else {
        setUser(null);
        setIsAdmin(false);
      }
    }
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      await refresh();
      if (alive) setLoading(false);
    })();
    const off = tokenStore.onChange(() => {
      refresh();
    });
    return () => {
      alive = false;
      off();
    };
  }, [refresh]);

  const signIn = useCallback(async (token: string) => {
    await tokenStore.set(token);
    await refresh();
  }, [refresh]);

  const signOut = useCallback(async () => {
    await tokenStore.set(null);
    setUser(null);
    setClaims(null);
    setIsAdmin(false);
  }, []);

  return (
    <Ctx.Provider
      value={{
        user,
        claims,
        loading,
        isAuthenticated: !!claims,
        isAdmin,
        signIn,
        signOut,
        refresh,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth outside AuthProvider");
  return c;
}
