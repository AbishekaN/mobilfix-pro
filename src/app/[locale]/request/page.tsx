import { StoreHeader } from "@/components/store-header";

export default async function RequestPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const sv = locale === "sv";
  return (
    <div className="min-h-screen bg-zinc-50">
      <StoreHeader />
      <main className="mx-auto max-w-2xl px-4 py-12">
        <h1 className="font-heading text-4xl font-extrabold">{sv ? "Hittar du inte det du söker?" : "Can't find what you're looking for?"}</h1>
        <p className="mt-3 text-zinc-600">{sv ? "Förbered en produktförfrågan. Ingen förfrågan skickas innan en backend är ansluten." : "Prepare a product request. Nothing is submitted until a backend is connected."}</p>
        <form className="mt-8 grid gap-4 rounded-2xl bg-white p-5 shadow-sm">
          <label className="font-bold">{sv ? "Kategorikategori" : "Category"}<input className="mt-2 h-11 w-full rounded-lg border px-3" /></label>
          <label className="font-bold">{sv ? "Telefonmärke" : "Phone brand"}<input className="mt-2 h-11 w-full rounded-lg border px-3" /></label>
          <label className="font-bold">{sv ? "Telefonmodell" : "Phone model"}<input className="mt-2 h-11 w-full rounded-lg border px-3" /></label>
          <label className="font-bold">{sv ? "Önskad vara" : "Requested item"}<input className="mt-2 h-11 w-full rounded-lg border px-3" /></label>
          <label className="font-bold">{sv ? "Mer information" : "Additional information"}<textarea className="mt-2 min-h-28 w-full rounded-lg border p-3" /></label>
          <button type="button" className="min-h-11 rounded-full bg-brand-orange font-bold text-white">{sv ? "Förbered förfrågan" : "Prepare request"}</button>
        </form>
      </main>
    </div>
  );
}
