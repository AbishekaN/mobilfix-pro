# MobilFix Pro

Foundation for a scalable, bilingual e-commerce and repair-service platform for a Swedish mobile accessories and repair business in Borlänge.

## Technology stack

- Next.js 16 App Router
- React 19 and TypeScript
- Tailwind CSS 4
- next-intl
- Motion
- Lucide React
- Zod

## Implemented in Phase 1

- Locale routes (`/sv` and `/en`) with Swedish default redirect
- Localised temporary landing page and not-found experience
- Shared brand design tokens and responsive components
- Basic security headers and environment-template handling
- Original responsive SVG favicon and text logo
- Foundation architecture and documentation

## Planned

Product catalogue, cart, wishlist, authentication, checkout, repairs, preorders, chatbot and administration are intentionally not implemented in this phase.

## Getting started

```text
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Commands

```text
npm run lint
npm run build
npm start
```

## Environment

Copy `.env.example` to `.env.local`. `NEXT_PUBLIC_SITE_URL` is the public, browser-safe canonical site URL. Never place secrets in `NEXT_PUBLIC_*` variables.

## Internationalisation

Translations live in `messages/sv.json` and `messages/en.json`. Routes are locale-prefixed and next-intl supplies server and client locale context. Customer-facing copy should be added to both files with matching keys.

## Security

The foundation adds common response headers and avoids public secret variables. Security configuration is not a claim of complete security; authentication, authorization, server-only secrets and production policies require threat modelling and testing.

## Roadmap

1. Foundation and design system
2. Product and repair-service catalogue
3. Cart and wishlist
4. Authentication and account areas
5. Checkout and payment integration
6. Database, administration and chatbot integrations
