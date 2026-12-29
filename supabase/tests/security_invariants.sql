-- Read-only security invariants. Run only after applying the migration in a local/test project.
do $$
declare
  expected_tables text[] := array[
    'profiles', 'user_roles', 'brands', 'device_brands', 'device_models',
    'categories', 'category_translations', 'products', 'product_translations',
    'product_variants', 'product_images', 'product_compatibility', 'inventory',
    'supplier_inventory_private', 'inventory_movements', 'customer_addresses',
    'saved_devices', 'carts', 'cart_items', 'wishlists', 'wishlist_items',
    'orders', 'order_items', 'order_addresses', 'payments', 'shipments',
    'repair_categories', 'repair_category_translations', 'repair_requests',
    'repair_quotes', 'repair_status_history', 'product_requests', 'preorders',
    'reviews', 'notifications', 'admin_audit_logs'
  ];
  table_name text;
  customer_tables text[] := array[
    'profiles', 'user_roles', 'customer_addresses', 'saved_devices', 'carts',
    'cart_items', 'wishlists', 'wishlist_items', 'orders', 'order_items',
    'order_addresses', 'payments', 'shipments', 'repair_requests',
    'repair_quotes', 'repair_status_history', 'product_requests', 'preorders',
    'reviews', 'notifications'
  ];
begin
  foreach table_name in array expected_tables loop
    if not exists (
      select 1
      from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public'
        and c.relname = table_name
        and c.relrowsecurity
    ) then
      raise exception 'RLS missing or table not found: public.%', table_name;
    end if;
  end loop;

  if not has_table_privilege('anon', 'public.products', 'select') then
    raise exception 'Anonymous visitors must be able to query published product rows';
  end if;
  if has_table_privilege('anon', 'public.profiles', 'select')
     or has_table_privilege('anon', 'public.customer_addresses', 'select')
     or has_table_privilege('anon', 'public.supplier_inventory_private', 'select') then
    raise exception 'Anonymous role has access to a private table';
  end if;
  if has_table_privilege('authenticated', 'public.user_roles', 'insert')
     or has_table_privilege('authenticated', 'public.user_roles', 'update')
     or has_table_privilege('authenticated', 'public.user_roles', 'delete') then
    raise exception 'Authenticated users must not change role assignments';
  end if;
  if has_column_privilege('authenticated', 'public.profiles', 'email', 'update') then
    raise exception 'Customers must not update their profile email directly';
  end if;
  if has_column_privilege('authenticated', 'public.notifications', 'title', 'update') then
    raise exception 'Customers must not update notification content';
  end if;
  if has_function_privilege('anon', 'public.is_administrator()', 'execute') then
    raise exception 'Anonymous role must not execute the role-check function';
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'products'
      and policyname = 'public published products'
      and qual like '%is_published%'
  ) then
    raise exception 'Public product policy must exclude unpublished products';
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'customer_addresses'
      and qual like '%auth.uid()%'
  ) then
    raise exception 'Customer address ownership policy is missing';
  end if;
  if exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and qual like '%is_administrator()%'
      and qual not like '%aal2%'
  ) then
    raise exception 'Administrator policies must require AAL2';
  end if;

  foreach table_name in array customer_tables loop
    if not exists (
      select 1 from pg_policies
      where schemaname = 'public'
        and tablename = table_name
        and (coalesce(qual, '') || ' ' || coalesce(with_check, '')) like '%auth.uid()%'
    ) then
      raise exception 'Customer ownership/isolation policy missing: public.%', table_name;
    end if;
  end loop;

  if not exists (
    select 1
    from pg_trigger t
    join pg_proc p on p.oid = t.tgfoid
    join pg_class c on c.oid = t.tgrelid
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'auth'
      and c.relname = 'users'
      and t.tgname = 'on_auth_user_created'
      and pg_get_functiondef(p.oid) like '%customer%'
      and pg_get_functiondef(p.oid) not like '%administrator%'
  ) then
    raise exception 'New Auth users must be assigned customer role only';
  end if;
end;
$$;
