import { StoreHeader } from "@/components/store-header";
import { phoneBrands } from "@/data/devices";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const sv = locale === "sv";
  return (
    <div className="min-h-screen bg-zinc-50">
      <StoreHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h1 className="font-heading text-4xl font-extrabold">{sv ? "Alla märken" : "All brands"}</h1>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {[...phoneBrands].sort((a, b) => a.name.localeCompare(b.name)).map((brand) => (
            <a key={brand.id} href={`/${locale}/products?brand=${encodeURIComponent(brand.name)}`} className="rounded-xl border border-zinc-200 bg-white p-5 text-center font-bold hover:border-brand-orange">
              {brand.name}
            </a>
          ))}
        </div>
        <p className="mt-8 text-sm text-zinc-500">{sv ? "Modellkatalogen är en avgränsad, löpande arbetsversion och påstår inte fullständig världs täckning." : "The model catalogue is a limited, evolving working version and does not claim complete worldwide coverage."}</p>
      </main>
    </div>
  );
}
