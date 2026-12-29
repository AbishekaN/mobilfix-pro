import "server-only";

export function getSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  const siteUrl = configured ?? (process.env.NODE_ENV === "development" ? "http://localhost:3000" : undefined);
  if (!siteUrl) {
    throw new Error("Set NEXT_PUBLIC_SITE_URL to the deployed site origin before enabling Supabase email redirects.");
  }

  let parsed: URL;
  try {
    parsed = new URL(siteUrl);
  } catch {
    throw new Error("NEXT_PUBLIC_SITE_URL must be an absolute URL.");
  }
  if (
    parsed.username ||
    parsed.password ||
    parsed.pathname !== "/" ||
    parsed.search ||
    parsed.hash ||
    (parsed.protocol !== "https:" && parsed.hostname !== "localhost" && parsed.hostname !== "127.0.0.1")
  ) {
    throw new Error("NEXT_PUBLIC_SITE_URL must be an HTTPS origin (HTTP is allowed for localhost).");
  }
  return parsed.origin;
}
