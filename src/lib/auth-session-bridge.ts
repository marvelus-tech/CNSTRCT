import { isOtpExpiredAuthError } from "./auth-otp-errors";

/** Parse Supabase implicit-flow tokens from a URL hash (browser only; not sent to the server). */
export function parseSupabaseAuthHash(hash: string): {
  accessToken: string | null;
  refreshToken: string | null;
  type: string | null;
} {
  if (!hash) {
    return { accessToken: null, refreshToken: null, type: null };
  }
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  return {
    accessToken: params.get("access_token"),
    refreshToken: params.get("refresh_token"),
    type: params.get("type"),
  };
}

export function hashHasSupabaseAccessToken(hash: string): boolean {
  return Boolean(parseSupabaseAuthHash(hash).accessToken);
}

/** Open redirect guard for post-login navigation. */
export function safeAuthNext(raw: string | null, fallback = "/command-center"): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return fallback;
  return raw;
}

const IMPLICIT_AUTH_SKIP_PATHS = new Set(["/login", "/api/auth/callback"]);

/**
 * When Supabase lands on the site root (or any page) with implicit-flow tokens in the hash,
 * send the browser to the auth callback bridge. Returns null when no redirect should run.
 */
export function implicitAuthHashRedirectTarget(
  pathname: string,
  hash: string,
  search: string,
  nextOverride?: string | null,
): string | null {
  if (IMPLICIT_AUTH_SKIP_PATHS.has(pathname)) return null;
  if (isOtpExpiredAuthError(search, hash)) return null;
  if (!hashHasSupabaseAccessToken(hash)) return null;

  const nextFromQuery = nextOverride ?? new URLSearchParams(search.replace(/^\?/, "")).get("next");
  const next = safeAuthNext(nextFromQuery);
  return `/api/auth/callback?next=${encodeURIComponent(next)}${hash}`;
}

/**
 * Minimal HTML shell: reads hash tokens client-side and POSTs to `/api/auth/bridge`
 * so cnstrct_sid is set before navigation (fragments never reach a Route Handler).
 */
export function magicLinkCallbackBridgeHtml(nextPath: string): string {
  const nextJson = JSON.stringify(nextPath);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Signing you in</title>
</head>
<body>
  <p>Signing you in…</p>
  <script>
    (async function () {
      var next = ${nextJson};
      var hash = window.location.hash || "";
      if (!hash || hash.indexOf("access_token") === -1) {
        window.location.replace("/login?next=" + encodeURIComponent(next));
        return;
      }
      var params = new URLSearchParams(hash.replace(/^#/, ""));
      var accessToken = params.get("access_token");
      var refreshToken = params.get("refresh_token");
      if (!accessToken) {
        window.location.replace("/login?next=" + encodeURIComponent(next));
        return;
      }
      try {
        var res = await fetch("/api/auth/bridge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ accessToken: accessToken, refreshToken: refreshToken }),
        });
        if (!res.ok) {
          window.location.replace(
            "/login?error=" +
              encodeURIComponent("That link could not be verified.") +
              "&next=" +
              encodeURIComponent(next),
          );
          return;
        }
        window.location.replace(next);
      } catch (e) {
        window.location.replace(
          "/login?error=" +
            encodeURIComponent("That link could not be verified.") +
            "&next=" +
            encodeURIComponent(next),
        );
      }
    })();
  </script>
</body>
</html>`;
}