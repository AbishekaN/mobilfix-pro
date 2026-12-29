"use client";

import { Suspense, useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { AuthActionState } from "@/features/authentication/actions";
import {
  forgotPasswordAction,
  loginAction,
  registerAction,
  updatePasswordAction,
} from "@/features/authentication/actions";
import { BrandLogo } from "@/components/brand-logo";
import { LanguageSwitcher } from "@/components/language-switcher";

type Mode = "register" | "login" | "forgot" | "reset";

export function AuthForm({ mode, next = "", authError = false }: { mode: Mode; next?: string; authError?: boolean }) {
  const locale = useLocale() as "sv" | "en";
  const t = useTranslations("auth");
  const action = mode === "register" ? registerAction
    : mode === "login" ? loginAction
      : mode === "forgot" ? forgotPasswordAction
        : updatePasswordAction;
  const [state, formAction, pending] = useActionState<AuthActionState, FormData>(action, {});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const copy = {
    register: t("register"),
    login: t("login"),
    forgot: t("forgot"),
    reset: t("reset"),
  };
  const errorText = state.error === "invalid" ? t("validationError")
    : state.error === "passwordMismatch" ? t("passwordMismatch")
      : state.error === "credentials" ? t("credentialsError")
        : state.error ? t("genericError")
          : authError ? t("expiredLink")
            : "";
  const successText = state.message === "confirmationSent" ? t("confirmationSent")
    : state.message === "recoverySent" ? t("recoverySent")
      : state.message === "passwordUpdated" ? t("passwordUpdated")
        : "";

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg items-center px-4 py-10">
      <section className="w-full rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center justify-between gap-4"><BrandLogo /><Suspense fallback={null}><LanguageSwitcher /></Suspense></div>
        <h1 className="font-heading text-3xl font-extrabold">{copy[mode]}</h1>
        {mode === "register" && <p className="mt-2 text-sm text-zinc-600">{t("registerDescription")}</p>}
        {mode === "forgot" && <p className="mt-2 text-sm text-zinc-600">{t("forgotDescription")}</p>}
        <form action={formAction} className="mt-6 grid gap-4">
          <input type="hidden" name="locale" value={locale} />
          {mode === "login" && <input type="hidden" name="next" value={next} />}
          {(mode === "register") && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("firstName")} name="firstName" autoComplete="given-name" required />
              <Field label={t("lastName")} name="lastName" autoComplete="family-name" required />
            </div>
          )}
          {mode !== "reset" && (
            <Field label={t("email")} name="email" type="email" autoComplete="email" required />
          )}
          {(mode === "login" || mode === "register" || mode === "reset") && (
            <PasswordField
              label={t("password")}
              name="password"
              autoComplete={mode === "login" ? "current-password" : mode === "register" ? "new-password" : "new-password"}
              minLength={mode === "register" || mode === "reset" ? 12 : 1}
              visible={showPassword}
              onToggle={() => setShowPassword((value) => !value)}
              required
            />
          )}
          {(mode === "register" || mode === "reset") && (
            <PasswordField
              label={t("confirmPassword")}
              name="confirmPassword"
              autoComplete="new-password"
              minLength={12}
              visible={showConfirm}
              onToggle={() => setShowConfirm((value) => !value)}
              required
            />
          )}
          {(mode === "register" || mode === "reset") && <p className="-mt-2 text-xs text-zinc-500">{t("passwordHint")}</p>}
          {errorText && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{errorText}</p>}
          {successText && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{successText}</p>}
          <button type="submit" disabled={pending} className="min-h-12 rounded-lg bg-brand-orange px-5 font-bold text-brand-black hover:brightness-95 disabled:opacity-60">
            {pending ? t("pleaseWait") : copy[mode]}
          </button>
        </form>
        <nav className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-brand-orange">
          {mode === "login" && <a href={`/${locale}/forgot-password`}>{t("forgotLink")}</a>}
          {mode !== "register" && <a href={`/${locale}/register`}>{t("createAccount")}</a>}
          {mode !== "login" && <a href={`/${locale}/login`}>{t("backToLogin")}</a>}
        </nav>
      </section>
    </main>
  );
}

function Field({ label, name, type = "text", autoComplete, required }: {
  label: string; name: string; type?: string; autoComplete: string; required?: boolean;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-semibold">
      {label}
      <input name={name} type={type} autoComplete={autoComplete} required={required} maxLength={254} className="min-h-12 rounded-lg border border-zinc-300 px-3 outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/30" />
    </label>
  );
}

function PasswordField({ label, name, autoComplete, visible, onToggle, required, minLength }: {
  label: string; name: string; autoComplete: string; visible: boolean; onToggle: () => void; required?: boolean; minLength: number;
}) {
  const t = useTranslations("auth");
  return (
    <label className="grid gap-1.5 text-sm font-semibold">
      {label}
      <span className="relative">
        <input name={name} type={visible ? "text" : "password"} autoComplete={autoComplete} required={required} minLength={minLength} maxLength={128} className="min-h-12 w-full rounded-lg border border-zinc-300 px-3 pr-12 outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/30" />
        <button type="button" onClick={onToggle} aria-label={visible ? t("hidePassword") : t("showPassword")} className="absolute right-1 top-1 grid h-10 w-10 place-items-center rounded-md hover:bg-zinc-100">
          {visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </span>
    </label>
  );
}
