# Supabase authentication

## Local setup

1. Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_SITE_URL` in an untracked `.env.local`.
2. Apply `supabase/migrations/202612290001_initial_schema_and_rls.sql` to a local/test project before registering users. A database trigger creates each profile and assigns the `customer` role; signup metadata cannot assign an administrator role.
3. In **Authentication → URL Configuration**, set Site URL to `http://localhost:3000` for local development.
4. Add these Redirect URLs:
   - `http://localhost:3000/sv/auth/callback`
   - `http://localhost:3000/en/auth/callback`
5. Add the deployed Swedish and English callback URLs to Redirect URLs after the owner chooses a production origin. Do not use an invented production hostname.
6. In **Authentication → Providers → Email**, enable email/password sign-in and email confirmations. Configure the email confirmation template to include the Supabase confirmation URL and keep the callback URL allowlist restricted to the app's origins.
7. Configure custom SMTP before public registration. Verify the sender domain and SPF/DKIM/DMARC records with the mail provider; do not test by sending messages to third parties.
8. Configure password policy, confirmation expiry and Auth rate limits in the dashboard. Use CAPTCHA/anti-abuse controls for public signup and recovery as traffic requires.
9. Enable TOTP MFA in **Authentication → Multi-Factor Authentication**. Admin data policies are denied until the session reaches AAL2.

The SSR implementation uses the `@supabase/ssr` browser/server clients and the existing Next.js 16 `proxy.ts` alongside next-intl. The proxy verifies/refreshed claims and carries refreshed cookies/cache headers across the locale response. Server authorization uses verified `getClaims()` output plus the database role function; it does not trust `getSession()` alone.

## Routes

- `/sv/register`, `/en/register`
- `/sv/login`, `/en/login`
- `/sv/forgot-password`, `/en/forgot-password`
- `/sv/reset-password`, `/en/reset-password`
- `/{locale}/auth/callback`
- `/sv/account`, `/en/account`
- `/sv/admin`, `/en/admin`

Email redirects use `NEXT_PUBLIC_SITE_URL`; production must set it to the owner-selected HTTPS origin. Internal post-login destinations are limited to the current locale and cannot be external URLs.

## Security notes

- Passwords are sent directly to Supabase Auth and never stored by this app.
- Auth callback cookies are handled server-side. Do not log tokens, passwords or personal data.
- Registration and recovery responses avoid confirming whether an email is registered.
- Customer browsing remains available without signing in.
- Cart and wishlist remain in the existing anonymous local store; merging into an account is not implemented.
- Next.js Server Actions perform input validation and identity checks. Database RLS remains authoritative for direct Data API requests.
