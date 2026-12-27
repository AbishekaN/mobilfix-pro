# Architecture

## Decisions

- Next.js App Router is used with Server Components as the default.
- Locale routes are under `src/app/[locale]`; next-intl middleware handles `/` and locale routing.
- Feature modules remain isolated under `src/features`; shared UI is under `src/components/ui`.
- Browser-safe public configuration belongs in `src/config`; server-only secrets must never be imported into Client Components or `NEXT_PUBLIC_*` variables.
- Tailwind CSS 4 theme tokens are declared in `globals.css`.

## Boundaries

### Database

The foundation contains no database integration. A future server-side data layer should live in `src/services` or a dedicated server package, with Zod validation at trust boundaries.

### Payments

Checkout and payment code are out of scope. Provider credentials must remain server-side and payment flows should use provider-hosted components or secure redirects.

### Chatbot

Chatbot code is out of scope. Provider and conversation data boundaries should be documented before implementation, with no sensitive customer data sent without explicit policy.

### Authentication and authorization

No authentication is implemented. Future identity and session controls require server-side authorization checks, secure session handling and CSRF considerations.
