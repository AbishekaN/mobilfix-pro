export type SupabaseConfig = {
  url: string;
  publishableKey: string;
};

export function isSupabaseConfigured() {
  const hasUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const hasKey = Boolean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (hasUrl !== hasKey) {
    throw new Error("Set both NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.");
  }
  return hasUrl && hasKey;
}

export function getSupabaseConfig(): SupabaseConfig {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL must be a valid URL.");
  }

  if (
    parsedUrl.protocol !== "https:" &&
    parsedUrl.hostname !== "localhost" &&
    parsedUrl.hostname !== "127.0.0.1"
  ) {
    throw new Error("Supabase URL must use HTTPS outside local development.");
  }

  if (!publishableKey.startsWith("sb_publishable_") && !publishableKey.startsWith("eyJ")) {
    throw new Error("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is not a supported publishable key.");
  }
  if (publishableKey.startsWith("eyJ")) {
    try {
      const payload = publishableKey.split(".")[1];
      const claims = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/"))) as { role?: unknown };
      if (claims.role !== "anon") {
        throw new Error("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY must not contain a privileged key.");
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes("privileged key")) throw error;
      throw new Error("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is not a valid anonymous publishable key.");
    }
  }

  return { url: parsedUrl.toString().replace(/\/$/, ""), publishableKey };
}
