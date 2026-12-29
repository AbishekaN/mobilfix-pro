# Supabase database setup

The storefront remains backed by its existing development catalogue until the Supabase schema has been applied and real catalogue/inventory data has been entered. The migration contains schema and policies only; it adds no products, suppliers, customers, stock, orders, or repair history.

## Environment

Copy `.env.example` to `.env.local`, then set:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_<project-publishable-key>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Use the project URL and publishable key shown in **Supabase Dashboard → Project Settings → API Keys**. The publishable key is intended for client-side use; never use a secret/service-role key in either `NEXT_PUBLIC_*` variable. The application rejects a service-role JWT in the publishable-key field. Keep `.env.local` untracked.

## Apply the migration manually

1. Create or select the intended Supabase project.
2. Open **SQL Editor → New query**.
3. Review and paste `supabase/migrations/202612290001_initial_schema_and_rls.sql`.
4. Run it once and confirm the transaction completes.
5. Run `supabase/tests/security_invariants.sql` in the SQL Editor as a read-only security check.
6. Do not insert catalogue, inventory or customer fixtures into production. Use verified operational data only.

The app intentionally does not execute hosted migrations. Migration order: `202612290001_initial_schema_and_rls.sql` (initial schema, triggers, grants, RLS, and helper functions).

## Relationship overview

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : has
  AUTH_USERS ||--|| USER_ROLES : receives
  DEVICE_BRANDS ||--o{ DEVICE_MODELS : contains
  CATEGORIES ||--o{ PRODUCTS : categorizes
  BRANDS ||--o{ PRODUCTS : labels
  PRODUCTS ||--o{ PRODUCT_TRANSLATIONS : translated
  PRODUCTS ||--o{ PRODUCT_VARIANTS : offers
  PRODUCTS ||--o{ PRODUCT_IMAGES : pictured
  PRODUCTS ||--o{ PRODUCT_COMPATIBILITY : fits
  DEVICE_MODELS ||--o{ PRODUCT_COMPATIBILITY : device
  PRODUCT_VARIANTS ||--|| INVENTORY : stock
  PRODUCT_VARIANTS ||--o{ SUPPLIER_INVENTORY_PRIVATE : sourced
  AUTH_USERS ||--o{ CUSTOMER_ADDRESSES : owns
  AUTH_USERS ||--o{ SAVED_DEVICES : saves
  AUTH_USERS ||--o| CARTS : has
  CARTS ||--o{ CART_ITEMS : contains
  AUTH_USERS ||--o| WISHLISTS : has
  WISHLISTS ||--o{ WISHLIST_ITEMS : contains
  AUTH_USERS ||--o{ ORDERS : places
  ORDERS ||--o{ ORDER_ITEMS : contains
  ORDERS ||--o{ PAYMENTS : paid_by
  ORDERS ||--o{ SHIPMENTS : ships
  AUTH_USERS ||--o{ REPAIR_REQUESTS : requests
  REPAIR_REQUESTS ||--o{ REPAIR_QUOTES : quoted
  REPAIR_REQUESTS ||--o{ REPAIR_STATUS_HISTORY : tracks
  AUTH_USERS ||--o{ PRODUCT_REQUESTS : submits
  AUTH_USERS ||--o{ PREORDERS : requests
  PRODUCTS ||--o{ REVIEWS : reviewed
  AUTH_USERS ||--o{ NOTIFICATIONS : receives
  AUTH_USERS ||--o{ ADMIN_AUDIT_LOGS : acts
```

## RLS and access summary

- RLS is enabled on all application tables in `public`. Existing table privileges are revoked first; explicit grants and policies are then applied, including default table/function privilege revocation for future objects created by `postgres`.
- Anonymous access is limited to active public catalogue/device/category information, published product content and approved reviews. Anonymous product requests can only be submitted, not read.
- Customer records are scoped by `auth.uid()`. Customer profile updates are restricted to first/last name and preferred locale; email remains managed by Supabase Auth.
- Customers cannot modify role assignments, order totals, payment status, inventory, private supplier cost data, or administrative audit records.
- Administrator write policies require both `public.is_administrator()` and JWT assurance level `aal2`. Role assignment is deliberately not exposed through the application.
- `supplier_inventory_private` separates supplier references and purchase/shipping costs from public product records.
- Order/payment rows are designed for a future trusted checkout server; customer APIs have read-only access.

The migration should be reviewed against the specific project's API grant defaults before production use. Test the SQL using a disposable local/test database before applying it to a live project.
