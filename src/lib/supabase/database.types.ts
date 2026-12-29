export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Table<Row, Insert = Partial<Row>, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<{
        id: string;
        first_name: string;
        last_name: string;
        email: string;
        preferred_locale: "sv" | "en";
        created_at: string;
        updated_at: string;
      }>;
      user_roles: Table<{
        user_id: string;
        role: "customer" | "administrator";
        created_at: string;
      }>;
      brands: Table<{ id: string; name: string; slug: string; brand_type: string; is_active: boolean }>;
      device_brands: Table<{ id: string; name: string; slug: string; is_active: boolean }>;
      device_models: Table<{ id: string; device_brand_id: string; name: string; slug: string; family: string | null; is_active: boolean }>;
      categories: Table<{ id: string; slug: string; is_active: boolean }>;
      products: Table<{ id: string; slug: string; sku: string; brand_id: string | null; category_id: string; price_ore: number; is_published: boolean; created_at: string; updated_at: string }>;
      product_translations: Table<{ product_id: string; locale: string; name: string; description: string | null }>;
      product_variants: Table<{ id: string; product_id: string; sku: string; price_ore: number | null; is_active: boolean }>;
      product_images: Table<{ id: string; product_id: string; url: string; alt_text: string | null; sort_order: number }>;
      product_compatibility: Table<{ product_id: string; device_model_id: string; verification_status: string }>;
      inventory: Table<{ variant_id: string; local_stock: number; supplier_stock: number; reserved_stock: number; updated_at: string }>;
      inventory_movements: Table<{ id: string; variant_id: string; quantity_delta: number; reason: string; created_at: string }>;
      customer_addresses: Table<{
        id: string; user_id: string; label: string; recipient_name: string;
        address_line1: string; address_line2: string | null; postal_code: string;
        city: string; country_code: string; phone: string | null; is_default: boolean;
        created_at: string; updated_at: string;
      }>;
      saved_devices: Table<{ id: string; user_id: string; device_model_id: string; nickname: string | null; created_at: string }>;
      carts: Table<{ id: string; user_id: string; created_at: string; updated_at: string }>;
      cart_items: Table<{ id: string; cart_id: string; variant_id: string; quantity: number; created_at: string; updated_at: string }>;
      wishlists: Table<{ id: string; user_id: string; created_at: string }>;
      wishlist_items: Table<{ wishlist_id: string; product_id: string; created_at: string }>;
      orders: Table<{ id: string; user_id: string; order_number: string; status: string; total_ore: number; currency: string; created_at: string; updated_at: string }>;
      order_items: Table<{ id: string; order_id: string; variant_id: string | null; sku_snapshot: string; name_snapshot: string; quantity: number; unit_price_ore: number; line_total_ore: number }>;
      order_addresses: Table<{ id: string; order_id: string; address_type: string; recipient_name: string; address_line1: string; postal_code: string; city: string; country_code: string }>;
      payments: Table<{ id: string; order_id: string; status: string; amount_ore: number; provider: string | null; created_at: string }>;
      shipments: Table<{ id: string; order_id: string; status: string; carrier: string | null; tracking_number: string | null; created_at: string }>;
      repair_categories: Table<{ id: string; slug: string; is_active: boolean }>;
      repair_requests: Table<{ id: string; user_id: string; device_model_id: string | null; category_id: string | null; status: string; description: string; preferred_method: string; created_at: string; updated_at: string }>;
      repair_quotes: Table<{ id: string; repair_request_id: string; amount_ore: number; currency: string; status: string; created_at: string }>;
      repair_status_history: Table<{ id: string; repair_request_id: string; status: string; created_at: string }>;
      product_requests: Table<{ id: string; user_id: string | null; email: string; details: Json; status: string; created_at: string }>;
      preorders: Table<{ id: string; user_id: string; product_id: string | null; email: string; quantity: number; status: string; created_at: string }>;
      reviews: Table<{ id: string; product_id: string; user_id: string; rating: number; body: string | null; is_approved: boolean; created_at: string }>;
      notifications: Table<{ id: string; user_id: string; title: string; body: string | null; read_at: string | null; created_at: string }>;
      admin_audit_logs: Table<{ id: string; actor_user_id: string; action: string; resource_type: string; resource_id: string | null; details: Json; created_at: string }>;
    };
    Views: Record<string, never>;
    Functions: {
      is_administrator: { Args: Record<PropertyKey, never>; Returns: boolean };
      set_default_customer_address: { Args: { address_id: string }; Returns: undefined };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
