export type LocaleText = { sv: string; en: string };

export type ProductVariant = {
  id: string;
  name: LocaleText;
  sku: string;
  priceMinor: number;
};

export type Product = {
  id: string;
  slug: string;
  sku: string;
  name: LocaleText;
  description: LocaleText;
  brand: string;
  category: string;
  priceMinor: number;
  currency: "SEK";
  images: string[];
  compatibleDevices: string[];
  specifications: Record<string, LocaleText>;
  availability: "in_stock" | "out_of_stock" | "unknown";
  stockQuantity?: number;
  variants: ProductVariant[];
  featured: boolean;
  newArrival: boolean;
};
