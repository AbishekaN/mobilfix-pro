"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/client";

type TotpSetup = { factorId: string; qrCode: string; secret: string };

export function AdminDashboard({ locale, requireMfa }: { locale: "sv" | "en"; requireMfa: boolean }) {
  const sv = locale === "sv";
  const router = useRouter();
  const [factorId, setFactorId] = useState("");
  const [challengeId, setChallengeId] = useState("");
  const [setup, setSetup] = useState<TotpSetup | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadFactors() {
      const supabase = createClient();
      const { data, error: factorError } = await supabase.auth.mfa.listFactors();
      if (!active) return;
      if (factorError) {
        setError(sv ? "Tvåfaktorsautentisering kunde inte hämtas." : "Could not load multi-factor authentication.");
        setLoading(false);
        return;
      }
      const factor = data.totp.find((item) => item.status === "verified");
      if (factor) setFactorId(factor.id);
      setLoading(false);
    }
    void loadFactors();
    return () => { active = false; };
  }, [sv]);

  async function beginSetup() {
    setBusy(true);
    setError("");
    const supabase = createClient();
    const { data, error: enrollError } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "MobilFix Pro administrator",
    });
    if (enrollError) {
      setError(sv ? "Det gick inte att starta MFA-registreringen." : "Could not start MFA enrollment.");
      setBusy(false);
      return;
    }
    setFactorId(data.id);
    setSetup({ factorId: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret });
    setBusy(false);
  }

  async function beginChallenge() {
    if (!factorId) return;
    setBusy(true);
    setError("");
    const supabase = createClient();
    const { data, error: challengeError } = await supabase.auth.mfa.challenge({ factorId });
    if (challengeError) {
      setError(sv ? "Det gick inte att starta MFA-kontrollen." : "Could not start MFA verification.");
      setBusy(false);
      return;
    }
    setChallengeId(data.id);
    setBusy(false);
  }

  async function verifyCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!factorId || !challengeId || !/^\d{6,8}$/.test(code)) {
      setError(sv ? "Ange en giltig engångskod." : "Enter a valid one-time code.");
      return;
    }
    setBusy(true);
    setError("");
    const supabase = createClient();
    const { error: verifyError } = await supabase.auth.mfa.verify({ factorId, challengeId, code });
    if (verifyError) {
      setError(sv ? "Koden kunde inte verifieras. Försök igen." : "The code could not be verified. Try again.");
      setBusy(false);
      return;
    }
    const { error: refreshError } = await supabase.auth.refreshSession();
    if (refreshError) {
      setError(sv ? "Verifieringen lyckades men sessionen kunde inte uppdateras." : "Verification succeeded but the session could not be refreshed.");
      setBusy(false);
      return;
    }
    router.refresh();
    setBusy(false);
  }

  async function enrollAndChallenge() {
    await beginSetup();
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <p className="text-sm font-bold text-brand-orange">{sv ? "Administratör" : "Administrator"}</p>
      <h1 className="mt-1 font-heading text-3xl font-extrabold">{sv ? "Administratörsöversikt" : "Admin dashboard"}</h1>
      {requireMfa ? (
        <section className="mt-6 max-w-xl rounded-2xl border bg-white p-6">
          <h2 className="font-heading text-xl font-bold">{sv ? "Verifiera administratörsåtkomst med MFA" : "Verify administrator access with MFA"}</h2>
          <p className="mt-2 text-sm text-zinc-600">{sv ? "Privilegierade åtgärder kräver en verifierad autentiseringsapp och AAL2." : "Privileged actions require a verified authenticator app and AAL2."}</p>
          {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
          {loading ? <p className="mt-4">{sv ? "Laddar..." : "Loading..."}</p> : (
            <>
              {!factorId && !setup && <button type="button" disabled={busy} onClick={() => void enrollAndChallenge()} className="mt-5 min-h-11 rounded-lg bg-brand-orange px-4 font-bold">{sv ? "Konfigurera autentiseringsapp" : "Set up authenticator app"}</button>}
              {setup && (
                <div className="mt-5">
                  <p className="text-sm">{sv ? "Skanna QR-koden med din autentiseringsapp. Om det inte fungerar, ange den manuella nyckeln." : "Scan the QR code with your authenticator app. If scanning fails, enter the setup key manually."}</p>
                  <Image src={setup.qrCode} alt={sv ? "QR-kod för autentiseringsapp" : "Authenticator setup QR code"} width={192} height={192} unoptimized className="mt-3 h-48 w-48 border bg-white p-2" />
                  <code className="mt-2 block break-all rounded bg-zinc-100 p-3 text-sm">{setup.secret}</code>
                  <button type="button" disabled={busy} onClick={() => void beginChallenge()} className="mt-4 min-h-11 rounded-lg border px-4 font-bold">{sv ? "Jag har lagt till kontot" : "I have added the account"}</button>
                </div>
              )}
              {factorId && !challengeId && !setup && <button type="button" disabled={busy} onClick={() => void beginChallenge()} className="mt-5 min-h-11 rounded-lg bg-brand-orange px-4 font-bold">{sv ? "Begär verifieringskod" : "Request verification code"}</button>}
              {challengeId && (
                <form onSubmit={verifyCode} className="mt-5 grid gap-3">
                  <label className="grid gap-1 text-sm font-semibold">{sv ? "Engångskod" : "One-time code"}<input value={code} onChange={(event) => setCode(event.target.value)} inputMode="numeric" autoComplete="one-time-code" required minLength={6} maxLength={8} className="h-12 rounded-lg border px-3" /></label>
                  <button disabled={busy} className="min-h-11 rounded-lg bg-brand-orange px-4 font-bold">{sv ? "Verifiera" : "Verify"}</button>
                </form>
              )}
            </>
          )}
        </section>
      ) : (
        <section className="mt-6 rounded-2xl border bg-white p-6">
          <h2 className="font-heading text-xl font-bold">{sv ? "Administrativa moduler" : "Administration modules"}</h2>
          <p className="mt-2 text-zinc-600">{sv ? "Administratörsåtkomst verifierad med MFA." : "Administrator access verified with MFA."}</p>
          <ul className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {(sv ? ["Produkter", "Lager", "Kategorier", "Beställningar", "Reparationer", "Kunder", "Förbeställningar", "Analys", "Inställningar"] : ["Products", "Inventory", "Categories", "Orders", "Repairs", "Customers", "Pre-orders", "Analytics", "Settings"]).map((item) => <li key={item} className="rounded-lg bg-zinc-50 p-3">{item} · {sv ? "Inte aktiverad" : "Not enabled"}</li>)}
          </ul>
        </section>
      )}
    </main>
  );
}
