import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "./server";

export type VerifiedIdentity = {
  userId: string;
  email: string | null;
};

export async function getVerifiedIdentity(): Promise<VerifiedIdentity | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error) throw new Error(`Unable to verify Supabase identity: ${error.message}`);

  const claims = data?.claims;
  if (!claims || typeof claims.sub !== "string") return null;
  const email = typeof claims.email === "string" ? claims.email : null;
  return { userId: claims.sub, email };
}

export async function getAdministratorStatus() {
  const supabase = await createClient();
  const [{ data: claimsData, error: claimsError }, { data: admin, error: adminError }] = await Promise.all([
    supabase.auth.getClaims(),
    supabase.rpc("is_administrator"),
  ]);
  if (claimsError) throw new Error(`Unable to verify authentication assurance: ${claimsError.message}`);
  const claims = claimsData?.claims;
  if (!claims || typeof claims.sub !== "string") return { identity: null, isAdministrator: false, hasAal2: false };
  if (adminError) throw new Error(`Unable to verify administrator role: ${adminError.message}`);
  return {
    identity: {
      userId: claims.sub,
      email: typeof claims.email === "string" ? claims.email : null,
    },
    isAdministrator: admin === true,
    hasAal2: claims.aal === "aal2",
  };
}

export async function requireIdentity(locale: "sv" | "en", nextPath?: string) {
  const identity = await getVerifiedIdentity();
  if (!identity) {
    const destination = nextPath && nextPath.startsWith(`/${locale}/`) && !nextPath.startsWith("//")
      ? nextPath
      : `/${locale}/account`;
    redirect(`/${locale}/login?next=${encodeURIComponent(destination)}`);
  }
  return identity;
}

export async function requireAdministrator(locale: "sv" | "en") {
  const status = await getAdministratorStatus();
  if (!status.identity) redirect(`/${locale}/login?next=${encodeURIComponent(`/${locale}/admin`)}`);
  if (!status.isAdministrator) redirect(`/${locale}/account?error=forbidden`);
  return status;
}
