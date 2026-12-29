"use client";

import { useEffect, useState } from "react";
import { UserRound } from "lucide-react";
import { useLocale } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/client";

type AccountState = "loading" | "signed-out" | "customer" | "administrator" | "unavailable";

export function AccountMenu() {
  const locale = useLocale() as "sv" | "en";
  const sv = locale === "sv";
  const router = useRouter();
  const [state, setState] = useState<AccountState>("loading");
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    let subscription: { unsubscribe: () => void } | undefined;
    let initTimer: number | undefined;

    async function refreshStatus() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.auth.getClaims();
        if (error) {
          if (active) setState("unavailable");
          return;
        }
        if (!data?.claims?.sub) {
          if (active) setState("signed-out");
          return;
        }
        const { data: isAdmin, error: roleError } = await supabase.rpc("is_administrator");
        if (!active) return;
        if (roleError) {
          setState("unavailable");
          return;
        }
        setState(isAdmin ? "administrator" : "customer");
      } catch {
        if (active) setState("unavailable");
      }
    }

    try {
      const supabase = createClient();
      const { data } = supabase.auth.onAuthStateChange(() => {
        window.setTimeout(() => { void refreshStatus(); }, 0);
      });
      subscription = data.subscription;
      void refreshStatus();
    } catch {
      initTimer = window.setTimeout(() => {
        if (active) setState("unavailable");
      }, 0);
    }

    return () => {
      active = false;
      if (initTimer !== undefined) window.clearTimeout(initTimer);
      subscription?.unsubscribe();
    };
  }, []);

  async function signOut() {
    setMessage("");
    try {
      const { error } = await createClient().auth.signOut();
      if (error) {
        setMessage(sv ? "Utloggningen misslyckades. Försök igen." : "Sign out failed. Please try again.");
        return;
      }
      setState("signed-out");
      setOpen(false);
      router.refresh();
    } catch {
      setMessage(sv ? "Autentisering är inte tillgänglig just nu." : "Authentication is currently unavailable.");
    }
  }

  const accountHref = `/${locale}/${state === "administrator" ? "admin" : "account"}`;
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={sv ? "Konto" : "Account"} className="grid h-11 w-11 place-items-center rounded-full hover:bg-zinc-100">
        <UserRound />
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-50 w-56 rounded-xl border border-zinc-200 bg-white p-2 shadow-xl">
          {state === "loading" && <p className="p-3 text-sm text-zinc-500">{sv ? "Laddar..." : "Loading..."}</p>}
          {(state === "signed-out" || state === "unavailable") && <>
            {state === "unavailable" && <p role="status" className="p-2 text-xs text-zinc-500">{sv ? "Inloggning är inte tillgänglig." : "Sign-in is unavailable."}</p>}
            <a href={`/${locale}/login`} className="block rounded-lg p-3 font-semibold hover:bg-zinc-100">{sv ? "Logga in" : "Sign in"}</a>
            <a href={`/${locale}/register`} className="block rounded-lg p-3 font-semibold hover:bg-zinc-100">{sv ? "Skapa konto" : "Create account"}</a>
          </>}
          {(state === "customer" || state === "administrator") && <>
            {state === "administrator" && <a href={`/${locale}/admin`} className="block rounded-lg p-3 font-semibold hover:bg-zinc-100">{sv ? "Adminpanel" : "Admin dashboard"}</a>}
            <a href={accountHref} className="block rounded-lg p-3 font-semibold hover:bg-zinc-100">{sv ? "Mitt konto" : "My account"}</a>
            <a href={`/${locale}/wishlist`} className="block rounded-lg p-3 font-semibold hover:bg-zinc-100">{sv ? "Önskelista" : "Wishlist"}</a>
            <button type="button" onClick={() => void signOut()} className="block w-full rounded-lg p-3 text-left font-semibold hover:bg-zinc-100">{sv ? "Logga ut" : "Sign out"}</button>
          </>}
          {message && <p role="alert" className="p-2 text-xs text-red-700">{message}</p>}
        </div>
      )}
    </div>
  );
}
