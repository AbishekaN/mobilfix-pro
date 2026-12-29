# First administrator and administrator security

## Manually assign the first administrator

Do this only after applying the schema migration, verifying the person through the organization's identity process, and confirming the exact Supabase Auth user UUID in **Authentication → Users**. Do not promote the first signup automatically.

In SQL Editor, replace the UUID with the verified user's Auth UUID and review the returned row:

```sql
begin;

update public.user_roles
set role = 'administrator'
where user_id = '00000000-0000-0000-0000-000000000000'::uuid
  and role = 'customer'
returning user_id, role;

commit;
```

If no row is returned, stop and verify the UUID and that the account has completed registration. Do not create a hardcoded administrator or change an Auth user's editable metadata to grant privileges. Role changes are intentionally not exposed through browser/server actions.

## MFA and privileged access

1. Enable TOTP factors under **Authentication → Multi-Factor Authentication**.
2. Sign in using the administrator account and open `/{locale}/admin`.
3. Enrol an authenticator factor if necessary, scan the Supabase-provided QR code, and verify a current one-time code.
4. Administrator SQL policies require a verified administrator role and JWT `aal2`; UI visibility is not the security boundary.
5. Test with a non-admin user and verify both the application route and direct Data API access are denied.
6. Secure recovery codes according to the organization's account recovery procedure. Supabase dashboard controls factor verification and Auth rate limits.

The admin route is only an authenticated landing page. Product, inventory, order, repair and customer management modules are placeholders and are not active.

## Production checklist

- Require MFA for administrator accounts and restrict who can edit `user_roles`.
- Use a separate, verified owner-controlled Supabase project for production.
- Configure custom SMTP and verified sending domains before enabling public registration.
- Set the actual HTTPS `NEXT_PUBLIC_SITE_URL` and exact callback allowlist.
- Review RLS/grants with `supabase/tests/security_invariants.sql` and test row isolation in a disposable project.
- Keep service-role/secret keys out of client bundles and this app's public environment variables.
- Establish backup, audit-log retention, incident response and administrator offboarding procedures.
- Review privacy, data retention and customer deletion requirements before storing live customer data.
