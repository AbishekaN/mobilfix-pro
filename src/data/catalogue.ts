import type { LocaleText, Product } from "@/types/product";

export const categories: { slug: string; name: LocaleText; image: string }[] = [
  { slug: "phone-cases", name: { sv: "Mobilskal", en: "Phone Cases" }, image: "/images/categories/phone-cases.webp" },
  { slug: "screen-protectors", name: { sv: "Skärmskydd", en: "Screen Protectors" }, image: "/images/categories/screen-protectors.webp" },
  { slug: "chargers", name: { sv: "Laddare", en: "Chargers" }, image: "/images/categories/chargers.webp" },
  { slug: "cables", name: { sv: "Kablar", en: "USB-C Cables" }, image: "/images/categories/cables.webp" },
  { slug: "batteries", name: { sv: "Batterier", en: "Replacement Batteries" }, image: "/images/categories/batteries.webp" },
  { slug: "displays", name: { sv: "Skärmar", en: "Replacement Displays" }, image: "/images/categories/displays.webp" },
  { slug: "power-banks", name: { sv: "Powerbanks", en: "Power Banks" }, image: "/images/categories/power-banks.webp" },
  { slug: "audio", name: { sv: "Trådlösa hörlurar", en: "Wireless Earbuds" }, image: "/images/categories/earbuds.webp" },
];

const text = (sv: string, en: string): LocaleText => ({ sv, en });
const categoryImages: Record<string, string> = {
  "phone-cases": "/images/categories/phone-cases.webp",
  "screen-protectors": "/images/categories/screen-protectors.webp",
  chargers: "/images/categories/chargers.webp",
  cables: "/images/categories/cables.webp",
  batteries: "/images/categories/batteries.webp",
  displays: "/images/categories/displays.webp",
  "power-banks": "/images/categories/power-banks.webp",
  audio: "/images/categories/earbuds.webp",
  "wireless-charging": "/images/categories/wireless.svg",
  "spare-parts": "/images/categories/spare.svg",
  "repair-tools": "/images/categories/tools.svg",
  "car-accessories": "/images/categories/car.svg",
};
const imageFor = (category: string) => categoryImages[category] ?? "/images/categories/protection.svg";

const fixtures: Array<{
  slug: string; name: LocaleText; description: LocaleText; brand: string; category: string;
  priceMinor: number; compatibleDevices: string[]; featured?: boolean;
}> = [
  { slug: "usb-c-wall-charger-30w", name: text("USB-C-laddare 30 W", "30 W USB-C charger"), description: text("Utvecklingsmodell av en USB-C-väggladdare.", "Development fixture for a USB-C wall charger."), brand: "MobilFix", category: "chargers", priceMinor: 29900, compatibleDevices: ["Apple iPhone 15", "Samsung Galaxy S24", "Google Pixel 8"], featured: true },
  { slug: "braided-usb-c-cable", name: text("Flätad USB-C-kabel", "Braided USB-C cable"), description: text("Utvecklingsmodell av en flätad laddkabel.", "Development fixture for a braided charging cable."), brand: "MobilFix", category: "cables", priceMinor: 14900, compatibleDevices: ["Universal"], featured: true },
  { slug: "iphone-replacement-battery", name: text("Utbytesbatteri för iPhone", "iPhone replacement battery"), description: text("Utvecklingsdata; leverantörsspecifikation krävs.", "Development data; supplier specification required."), brand: "Component Sample", category: "batteries", priceMinor: 49900, compatibleDevices: ["Apple iPhone 13"], featured: true },
  { slug: "galaxy-s24-display", name: text("Skärm för Galaxy S24", "Galaxy S24 display"), description: text("Utvecklingsdata för reservdelssortiment.", "Development data for spare-part catalogue."), brand: "Component Sample", category: "displays", priceMinor: 249900, compatibleDevices: ["Samsung Galaxy S24"] },
  { slug: "clear-phone-case-s24", name: text("Genomskinligt mobilskal", "Clear phone case"), description: text("Utvecklingsmodell av ett skyddsskal.", "Development fixture for a protective case."), brand: "MobilFix", category: "phone-cases", priceMinor: 19900, compatibleDevices: ["Samsung Galaxy S24"], featured: true },
  { slug: "tempered-glass-iphone", name: text("Härdat glas för iPhone", "Tempered glass for iPhone"), description: text("Utvecklingsmodell av ett skärmskydd.", "Development fixture for a screen protector."), brand: "MobilFix", category: "screen-protectors", priceMinor: 12900, compatibleDevices: ["Apple iPhone 15"] },
  { slug: "10000mah-power-bank", name: text("Powerbank 10 000 mAh", "10,000 mAh power bank"), description: text("Utvecklingsmodell av en powerbank.", "Development fixture for a power bank."), brand: "MobilFix", category: "power-banks", priceMinor: 39900, compatibleDevices: ["Universal"] },
  { slug: "wireless-charging-pad", name: text("Trådlös laddningsplatta", "Wireless charging pad"), description: text("Utvecklingsmodell av en trådlös laddare.", "Development fixture for a wireless charger."), brand: "MobilFix", category: "wireless-charging", priceMinor: 34900, compatibleDevices: ["Qi-compatible devices"] },
  { slug: "charging-port-kit", name: text("Laddningsportsats", "Charging port kit"), description: text("Reservdelsdata kräver modellverifiering.", "Spare-part data requires model verification."), brand: "Component Sample", category: "spare-parts", priceMinor: 29900, compatibleDevices: ["Multiple models"] },
  { slug: "precision-repair-kit", name: text("Precisionsverktygssats", "Precision repair toolkit"), description: text("Utvecklingsmodell av verktygssats.", "Development fixture for a repair toolkit."), brand: "Repair Sample", category: "repair-tools", priceMinor: 44900, compatibleDevices: ["Universal"] },
  { slug: "car-usb-c-charger", name: text("USB-C-billaddare", "USB-C car charger"), description: text("Utvecklingsmodell av en billaddare.", "Development fixture for a car charger."), brand: "MobilFix", category: "car-accessories", priceMinor: 24900, compatibleDevices: ["Universal"] },
  { slug: "wired-earphones", name: text("Trådbundna hörlurar", "Wired earphones"), description: text("Utvecklingsmodell av hörlurar.", "Development fixture for wired earphones."), brand: "MobilFix", category: "audio", priceMinor: 17900, compatibleDevices: ["Devices with 3.5 mm or adapter"] },
  { slug: "pixel-8-battery", name: text("Batteri för Pixel 8", "Pixel 8 battery"), description: text("Utvecklingsdata; leverantörsspecifikation krävs.", "Development data; supplier specification required."), brand: "Component Sample", category: "batteries", priceMinor: 47900, compatibleDevices: ["Google Pixel 8"] },
  { slug: "xiaomi-13-case", name: text("Mobilskal för Xiaomi 13", "Xiaomi 13 phone case"), description: text("Utvecklingsmodell av ett skyddsskal.", "Development fixture for a protective case."), brand: "MobilFix", category: "phone-cases", priceMinor: 18900, compatibleDevices: ["Xiaomi 13"] },
  { slug: "20w-charger", name: text("Laddare 20 W", "20 W charger"), description: text("Utvecklingsmodell av en väggladdare.", "Development fixture for a wall charger."), brand: "MobilFix", category: "chargers", priceMinor: 24900, compatibleDevices: ["Universal USB-C"] },
  { slug: "oneplus-usb-c-cable", name: text("USB-C-kabel", "USB-C cable"), description: text("Utvecklingsmodell av en USB-C-kabel.", "Development fixture for a USB-C cable."), brand: "MobilFix", category: "cables", priceMinor: 12900, compatibleDevices: ["OnePlus 12", "Universal"] },
  { slug: "sony-screen-protector", name: text("Skärmskydd för Sony Xperia", "Sony Xperia screen protector"), description: text("Utvecklingsmodell av ett skärmskydd.", "Development fixture for a screen protector."), brand: "MobilFix", category: "screen-protectors", priceMinor: 14900, compatibleDevices: ["Sony Xperia 1 V"] },
  { slug: "motorola-battery", name: text("Batteri för Motorola", "Motorola battery"), description: text("Utvecklingsdata; modell ska verifieras.", "Development data; model to be verified."), brand: "Component Sample", category: "batteries", priceMinor: 39900, compatibleDevices: ["Motorola Edge"] },
  { slug: "huawei-wireless-pad", name: text("Trådlös laddplatta", "Wireless charging pad"), description: text("Utvecklingsmodell av en Qi-laddare.", "Development fixture for a Qi charger."), brand: "MobilFix", category: "wireless-charging", priceMinor: 32900, compatibleDevices: ["Qi-compatible Huawei devices"] },
  { slug: "universal-screwdriver-set", name: text("Skruvmejselsats", "Precision screwdriver set"), description: text("Utvecklingsmodell av verktyg.", "Development fixture for tools."), brand: "Repair Sample", category: "repair-tools", priceMinor: 29900, compatibleDevices: ["Universal"] },
  { slug: "camera-replacement-module", name: text("Reservkamera", "Replacement camera module"), description: text("Reservdelsdata kräver modellverifiering.", "Spare-part data requires model verification."), brand: "Component Sample", category: "spare-parts", priceMinor: 59900, compatibleDevices: ["Selected devices"] },
  { slug: "car-mount", name: text("Universal billhållare", "Universal car mount"), description: text("Utvecklingsmodell av en billhållare.", "Development fixture for a car mount."), brand: "MobilFix", category: "car-accessories", priceMinor: 21900, compatibleDevices: ["Universal"] },
  { slug: "usb-c-adapter", name: text("USB-C-adapter", "USB-C adapter"), description: text("Utvecklingsmodell av en adapter.", "Development fixture for an adapter."), brand: "MobilFix", category: "cables", priceMinor: 9900, compatibleDevices: ["USB-C devices"] },
  { slug: "premium-headphones", name: text("Trådlösa hörlurar", "Wireless headphones"), description: text("Utvecklingsmodell av hörlurar.", "Development fixture for headphones."), brand: "MobilFix", category: "audio", priceMinor: 69900, compatibleDevices: ["Bluetooth devices"], featured: true },
];

export const products: Product[] = fixtures.map((item, index) => ({
  id: `dev-${index + 1}`,
  slug: item.slug,
  sku: `DEV-${String(index + 1).padStart(3, "0")}`,
  name: item.name,
  description: item.description,
  brand: ["MobilFix", "Component Sample", "Repair Sample"].includes(item.brand) ? "" : item.brand,
  category: item.category,
  priceMinor: item.priceMinor,
  currency: "SEK",
  images: [imageFor(item.category)],
  compatibleDevices: item.compatibleDevices,
  specifications: {
    "Development status": text("Utvecklingsfixture – inte verifierat lager", "Development fixture – inventory not verified"),
  },
  availability: "unknown",
  variants: [{ id: `${item.slug}-standard`, name: text("Standard", "Standard"), sku: `DEV-${String(index + 1).padStart(3, "0")}-STD`, priceMinor: item.priceMinor }],
  featured: item.featured ?? index < 8,
  newArrival: index >= 20,
}));
