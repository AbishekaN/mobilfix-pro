begin;

create extension if not exists pgcrypto with schema extensions;
alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke execute on functions from public, anon, authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  email text not null,
  preferred_locale text not null default 'sv' check (preferred_locale in ('sv', 'en')),
  check (char_length(first_name) <= 100),
  check (char_length(last_name) <= 100),
  check (char_length(email) <= 254),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer', 'administrator')),
  created_at timestamptz not null default now()
);

create table public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  brand_type text not null check (brand_type in ('device', 'accessory', 'part', 'unbranded')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.device_brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  is_active boolean not null default true,
  source_url text,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.device_models (
  id uuid primary key default gen_random_uuid(),
  device_brand_id uuid not null references public.device_brands(id) on delete restrict,
  name text not null,
  slug text not null,
  family text,
  model_number text,
  release_year smallint check (release_year between 1970 and 2100),
  region text,
  aliases text[] not null default '{}',
  status text not null default 'active' check (status in ('active', 'discontinued')),
  source_url text,
  verified_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (device_brand_id, slug, region)
);

create unique index device_models_brand_slug_region_idx
  on public.device_models(device_brand_id, slug, coalesce(region, ''));

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.categories(id) on delete set null,
  slug text not null unique,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.category_translations (
  category_id uuid not null references public.categories(id) on delete cascade,
  locale text not null check (locale in ('sv', 'en')),
  name text not null,
  description text,
  primary key (category_id, locale)
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  sku text not null unique,
  brand_id uuid references public.brands(id) on delete set null,
  category_id uuid not null references public.categories(id) on delete restrict,
  manufacturer text,
  manufacturer_part_number text,
  ean_gtin text unique,
  price_ore bigint not null check (price_ore >= 0),
  currency char(3) not null default 'SEK' check (currency = 'SEK'),
  is_published boolean not null default false,
  published_at timestamptz,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_translations (
  product_id uuid not null references public.products(id) on delete cascade,
  locale text not null check (locale in ('sv', 'en')),
  name text not null,
  description text,
  primary key (product_id, locale)
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  sku text not null unique,
  name text,
  attributes jsonb not null default '{}',
  price_ore bigint check (price_ore is null or price_ore >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null,
  alt_text text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.product_compatibility (
  product_id uuid not null references public.products(id) on delete cascade,
  device_model_id uuid not null references public.device_models(id) on delete restrict,
  verification_status text not null default 'unverified' check (verification_status in ('verified', 'not_compatible', 'unverified')),
  source_url text,
  verified_at timestamptz,
  primary key (product_id, device_model_id)
);

create table public.inventory (
  variant_id uuid primary key references public.product_variants(id) on delete cascade,
  local_stock integer not null default 0 check (local_stock >= 0),
  supplier_stock integer not null default 0 check (supplier_stock >= 0),
  reserved_stock integer not null default 0 check (reserved_stock >= 0),
  supplier_availability text not null default 'unverified' check (supplier_availability in ('available', 'unavailable', 'preorder', 'unverified')),
  estimated_delivery_min_days smallint check (estimated_delivery_min_days is null or estimated_delivery_min_days >= 0),
  estimated_delivery_max_days smallint check (estimated_delivery_max_days is null or estimated_delivery_max_days >= estimated_delivery_min_days),
  pre_order_eligible boolean not null default false,
  last_inventory_update timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (reserved_stock <= local_stock + supplier_stock)
);

create table public.supplier_inventory_private (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants(id) on delete cascade,
  supplier_reference text,
  supplier_sku text,
  dispatch_country char(2),
  purchase_cost_ore bigint check (purchase_cost_ore is null or purchase_cost_ore >= 0),
  supplier_shipping_cost_ore bigint check (supplier_shipping_cost_ore is null or supplier_shipping_cost_ore >= 0),
  source text,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants(id) on delete restrict,
  quantity_delta integer not null check (quantity_delta <> 0),
  reason text not null,
  actor_user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.customer_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default '',
  recipient_name text not null,
  address_line1 text not null,
  address_line2 text,
  postal_code text not null,
  city text not null,
  country_code char(2) not null default 'SE',
  phone text,
  is_default boolean not null default false,
  check (char_length(label) <= 80),
  check (char_length(recipient_name) <= 100),
  check (char_length(address_line1) <= 180),
  check (address_line2 is null or char_length(address_line2) <= 180),
  check (char_length(postal_code) <= 20),
  check (char_length(city) <= 100),
  check (phone is null or char_length(phone) <= 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index customer_addresses_one_default_per_user
  on public.customer_addresses(user_id) where is_default;

create or replace function public.set_default_customer_address(address_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  update public.customer_addresses
  set is_default = false
  where user_id = (select auth.uid())
    and is_default
    and id <> address_id;

  update public.customer_addresses
  set is_default = true
  where id = address_id
    and user_id = (select auth.uid());

  if not found then
    raise exception 'Address not found for current user';
  end if;
end;
$$;

revoke all on function public.set_default_customer_address(uuid) from public, anon;
grant execute on function public.set_default_customer_address(uuid) to authenticated;

create table public.saved_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  device_model_id uuid not null references public.device_models(id) on delete restrict,
  nickname text,
  created_at timestamptz not null default now(),
  unique (user_id, device_model_id)
);

create table public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (cart_id, variant_id),
  check (quantity <= 99)
);

create table public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.wishlist_items (
  wishlist_id uuid not null references public.wishlists(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (wishlist_id, product_id)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  order_number text not null unique,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
  subtotal_ore bigint not null check (subtotal_ore >= 0),
  shipping_ore bigint not null default 0 check (shipping_ore >= 0),
  tax_ore bigint not null default 0 check (tax_ore >= 0),
  total_ore bigint not null check (total_ore >= 0),
  currency char(3) not null default 'SEK' check (currency = 'SEK'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (total_ore = subtotal_ore + shipping_ore + tax_ore)
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  variant_id uuid references public.product_variants(id) on delete set null,
  sku_snapshot text not null,
  name_snapshot text not null,
  quantity integer not null check (quantity > 0),
  unit_price_ore bigint not null check (unit_price_ore >= 0),
  line_total_ore bigint not null check (line_total_ore = quantity * unit_price_ore)
);

create table public.order_addresses (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  address_type text not null check (address_type in ('billing', 'shipping')),
  recipient_name text not null,
  address_line1 text not null,
  address_line2 text,
  postal_code text not null,
  city text not null,
  country_code char(2) not null,
  phone text,
  unique (order_id, address_type)
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  provider text,
  provider_reference text,
  status text not null default 'pending' check (status in ('pending', 'authorized', 'paid', 'failed', 'refunded')),
  amount_ore bigint not null check (amount_ore >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  carrier text,
  tracking_number text,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.repair_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.repair_category_translations (
  category_id uuid not null references public.repair_categories(id) on delete cascade,
  locale text not null check (locale in ('sv', 'en')),
  name text not null,
  primary key (category_id, locale)
);

create table public.repair_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  device_model_id uuid references public.device_models(id) on delete set null,
  category_id uuid references public.repair_categories(id) on delete set null,
  status text not null default 'submitted' check (status in ('submitted', 'reviewing', 'quoted', 'approved', 'in_progress', 'completed', 'cancelled')),
  description text not null,
  preferred_method text not null check (preferred_method in ('drop_off_borlange', 'postal_sweden')),
  customer_email text not null,
  check (char_length(description) between 1 and 5000),
  check (char_length(customer_email) <= 254),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.repair_quotes (
  id uuid primary key default gen_random_uuid(),
  repair_request_id uuid not null references public.repair_requests(id) on delete cascade,
  amount_ore bigint not null check (amount_ore >= 0),
  currency char(3) not null default 'SEK' check (currency = 'SEK'),
  status text not null default 'draft' check (status in ('draft', 'sent', 'accepted', 'declined', 'expired')),
  valid_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.repair_status_history (
  id uuid primary key default gen_random_uuid(),
  repair_request_id uuid not null references public.repair_requests(id) on delete cascade,
  status text not null,
  note text,
  actor_user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.product_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  email text not null,
  details jsonb not null,
  status text not null default 'submitted' check (status in ('submitted', 'reviewing', 'fulfilled', 'closed')),
  created_at timestamptz not null default now(),
  check (char_length(email) <= 254),
  check (jsonb_typeof(details) = 'object')
);

create table public.preorders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  product_id uuid references public.products(id) on delete set null,
  email text not null,
  quantity integer not null check (quantity > 0),
  status text not null default 'requested' check (status in ('requested', 'accepted', 'cancelled', 'fulfilled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (quantity <= 99),
  check (char_length(email) <= 254)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  body text,
  is_approved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, user_id),
  check (body is null or char_length(body) <= 4000)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid not null references auth.users(id) on delete restrict,
  action text not null,
  resource_type text not null,
  resource_id uuid,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index device_models_brand_idx on public.device_models(device_brand_id, name);
create index products_category_published_idx on public.products(category_id, published_at desc) where is_published and archived_at is null;
create index products_brand_idx on public.products(brand_id);
create index product_variants_product_idx on public.product_variants(product_id);
create index product_compatibility_device_idx on public.product_compatibility(device_model_id);
create index inventory_movements_variant_created_idx on public.inventory_movements(variant_id, created_at desc);
create index customer_addresses_user_idx on public.customer_addresses(user_id);
create index orders_user_created_idx on public.orders(user_id, created_at desc);
create index repair_requests_user_created_idx on public.repair_requests(user_id, created_at desc);
create index product_requests_created_idx on public.product_requests(created_at desc);
create index notifications_user_created_idx on public.notifications(user_id, created_at desc);
create index admin_audit_logs_actor_created_idx on public.admin_audit_logs(actor_user_id, created_at desc);

create or replace function public.is_administrator()
returns boolean
language sql
stable
security definer
set search_path = ''
set row_security = off
as $$
  select exists (
    select 1
    from public.user_roles as role_row
    where role_row.user_id = (select auth.uid())
      and role_row.role = 'administrator'
  );
$$;

revoke all on function public.is_administrator() from public, anon;
grant execute on function public.is_administrator() to authenticated;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, first_name, last_name, email, preferred_locale)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'first_name', ''), 100),
    left(coalesce(new.raw_user_meta_data ->> 'last_name', ''), 100),
    coalesce(new.email, ''),
    case
      when new.raw_user_meta_data ->> 'preferred_locale' in ('sv', 'en')
        then new.raw_user_meta_data ->> 'preferred_locale'
      else 'sv'
    end
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'customer')
  on conflict (user_id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_auth_user() from public, anon, authenticated;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'profiles', 'brands', 'device_brands', 'device_models', 'categories',
    'category_translations', 'products', 'product_translations', 'product_variants',
    'product_images', 'product_compatibility', 'inventory', 'supplier_inventory_private',
    'inventory_movements', 'user_roles', 'customer_addresses', 'saved_devices',
    'carts', 'cart_items', 'wishlists', 'wishlist_items', 'orders', 'order_items',
    'order_addresses', 'payments', 'shipments', 'repair_categories',
    'repair_category_translations', 'repair_requests', 'repair_quotes',
    'repair_status_history', 'product_requests', 'preorders', 'reviews',
    'notifications', 'admin_audit_logs'
  ] loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('revoke all on table public.%I from anon, authenticated', table_name);
  end loop;
end;
$$;

grant usage on schema public to anon, authenticated;
grant select on public.brands, public.device_brands, public.device_models,
  public.categories, public.category_translations, public.products,
  public.product_translations, public.product_variants, public.product_images,
  public.product_compatibility, public.repair_categories,
  public.repair_category_translations, public.reviews to anon, authenticated;
grant select on public.profiles to authenticated;
grant update (first_name, last_name, preferred_locale) on public.profiles to authenticated;
grant select, insert, update, delete on public.customer_addresses,
  public.saved_devices, public.carts, public.cart_items, public.wishlists,
  public.wishlist_items to authenticated;
grant select on public.orders, public.order_items, public.order_addresses,
  public.payments, public.shipments, public.repair_requests,
  public.repair_quotes, public.repair_status_history, public.preorders,
  public.notifications, public.user_roles to authenticated;
grant insert (user_id, device_model_id, category_id, description, preferred_method, customer_email)
  on public.repair_requests to authenticated;
grant insert (user_id, product_id, email, quantity) on public.preorders to authenticated;
grant insert (product_id, user_id, rating, body) on public.reviews to authenticated;
grant insert (user_id, email, details) on public.product_requests to authenticated;
grant update (read_at) on public.notifications to authenticated;
grant insert (user_id, email, details) on public.product_requests to anon;
grant select, insert, update, delete on public.brands, public.device_brands,
  public.device_models, public.categories, public.category_translations,
  public.products, public.product_translations, public.product_variants,
  public.product_images, public.product_compatibility, public.inventory,
  public.supplier_inventory_private, public.inventory_movements,
  public.repair_categories, public.repair_category_translations,
  public.repair_quotes, public.repair_status_history, public.product_requests,
  public.preorders, public.reviews, public.shipments, public.payments,
  public.orders, public.order_items, public.order_addresses to authenticated;
grant select on public.profiles, public.user_roles to authenticated;
grant select, insert on public.admin_audit_logs to authenticated;
grant insert on public.inventory_movements, public.admin_audit_logs to authenticated;

create policy "public active brands" on public.brands for select to anon, authenticated using (is_active);
create policy "public active device brands" on public.device_brands for select to anon, authenticated using (is_active);
create policy "public active device models" on public.device_models for select to anon, authenticated using (is_active);
create policy "public active categories" on public.categories for select to anon, authenticated using (is_active);
create policy "public active category translations" on public.category_translations for select to anon, authenticated
  using (exists (select 1 from public.categories c where c.id = category_id and c.is_active));
create policy "public published products" on public.products for select to anon, authenticated
  using (is_published and archived_at is null);
create policy "public published product translations" on public.product_translations for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.is_published and p.archived_at is null));
create policy "public published variants" on public.product_variants for select to anon, authenticated
  using (is_active and exists (select 1 from public.products p where p.id = product_id and p.is_published and p.archived_at is null));
create policy "public published images" on public.product_images for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.is_published and p.archived_at is null));
create policy "public published compatibility" on public.product_compatibility for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.is_published and p.archived_at is null));
create policy "public active repair categories" on public.repair_categories for select to anon, authenticated using (is_active);
create policy "public active repair translations" on public.repair_category_translations for select to anon, authenticated
  using (exists (select 1 from public.repair_categories c where c.id = category_id and c.is_active));
create policy "public approved reviews" on public.reviews for select to anon, authenticated using (is_approved);

create policy "user reads own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "admins read profiles at aal2" on public.profiles for select to authenticated
  using (public.is_administrator() and (auth.jwt() ->> 'aal') = 'aal2');
create policy "user updates own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "user reads own role" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));
create policy "user manages own addresses" on public.customer_addresses for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "user manages own saved devices" on public.saved_devices for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "user manages own carts" on public.carts for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "user manages own cart items" on public.cart_items for all to authenticated
  using (
    exists (select 1 from public.carts c where c.id = cart_id and c.user_id = (select auth.uid()))
    and exists (select 1 from public.product_variants v join public.products p on p.id = v.product_id
      where v.id = variant_id and v.is_active and p.is_published and p.archived_at is null)
  )
  with check (
    exists (select 1 from public.carts c where c.id = cart_id and c.user_id = (select auth.uid()))
    and exists (select 1 from public.product_variants v join public.products p on p.id = v.product_id
      where v.id = variant_id and v.is_active and p.is_published and p.archived_at is null)
  );
create policy "user manages own wishlists" on public.wishlists for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "user manages own wishlist items" on public.wishlist_items for all to authenticated
  using (
    exists (select 1 from public.wishlists w where w.id = wishlist_id and w.user_id = (select auth.uid()))
    and exists (select 1 from public.products p where p.id = product_id and p.is_published and p.archived_at is null)
  )
  with check (
    exists (select 1 from public.wishlists w where w.id = wishlist_id and w.user_id = (select auth.uid()))
    and exists (select 1 from public.products p where p.id = product_id and p.is_published and p.archived_at is null)
  );
create policy "user reads own orders" on public.orders for select to authenticated using (user_id = (select auth.uid()));
create policy "user reads own order items" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())));
create policy "user reads own order addresses" on public.order_addresses for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())));
create policy "user reads own payments" on public.payments for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())));
create policy "user reads own shipments" on public.shipments for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())));
create policy "user reads own repair requests" on public.repair_requests for select to authenticated using (user_id = (select auth.uid()));
create policy "user creates own repair requests" on public.repair_requests for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'submitted');
create policy "user reads own repair quotes" on public.repair_quotes for select to authenticated
  using (exists (select 1 from public.repair_requests r where r.id = repair_request_id and r.user_id = (select auth.uid())));
create policy "user reads own repair history" on public.repair_status_history for select to authenticated
  using (exists (select 1 from public.repair_requests r where r.id = repair_request_id and r.user_id = (select auth.uid())));
create policy "user creates product requests" on public.product_requests for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'submitted');
create policy "anon creates product requests" on public.product_requests for insert to anon
  with check (user_id is null and status = 'submitted');
create policy "user reads own product requests" on public.product_requests for select to authenticated using (user_id = (select auth.uid()));
create policy "user creates own preorders" on public.preorders for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'requested'
    and (product_id is null or exists (
      select 1 from public.products p
      where p.id = product_id and p.is_published and p.archived_at is null
    ))
  );
create policy "user reads own preorders" on public.preorders for select to authenticated using (user_id = (select auth.uid()));
create policy "user creates own reviews" on public.reviews for insert to authenticated
  with check (user_id = (select auth.uid()) and not is_approved);
create policy "user reads own notifications" on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy "user marks own notifications read" on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'brands', 'device_brands', 'device_models', 'categories', 'category_translations',
    'products', 'product_translations', 'product_variants', 'product_images',
    'product_compatibility', 'inventory', 'supplier_inventory_private',
    'inventory_movements', 'customer_addresses', 'saved_devices', 'carts',
    'cart_items', 'wishlists', 'wishlist_items', 'orders', 'order_items',
    'order_addresses', 'payments', 'shipments', 'repair_categories',
    'repair_category_translations', 'repair_requests', 'repair_quotes',
    'repair_status_history', 'product_requests', 'preorders', 'reviews'
  ] loop
    execute format(
      'create policy %I on public.%I for all to authenticated using (public.is_administrator() and (auth.jwt() ->> ''aal'') = ''aal2'') with check (public.is_administrator() and (auth.jwt() ->> ''aal'') = ''aal2'')',
      'verified administrators manage ' || table_name, table_name
    );
  end loop;
end;
$$;

create policy "admins read audit logs at aal2" on public.admin_audit_logs for select to authenticated
  using (public.is_administrator() and (auth.jwt() ->> 'aal') = 'aal2');
create policy "admins write audit logs at aal2" on public.admin_audit_logs for insert to authenticated
  with check (public.is_administrator() and (auth.jwt() ->> 'aal') = 'aal2' and actor_user_id = (select auth.uid()));

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'profiles', 'brands', 'device_brands', 'categories', 'products',
    'product_variants', 'inventory', 'supplier_inventory_private',
    'customer_addresses', 'carts', 'cart_items', 'orders', 'payments',
    'shipments', 'repair_requests', 'repair_quotes', 'preorders', 'reviews'
  ] loop
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', table_name);
  end loop;
end;
$$;

revoke all on function public.set_updated_at() from public, anon, authenticated;
commit;
