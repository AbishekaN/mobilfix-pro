import { StoreHeader } from "@/components/store-header";

export default async function RepairsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const sv = locale === "sv";
  const categories = sv
    ? ["Skärmbyte", "Batteribyte", "Laddkontakt", "Kamerareparation", "Högtalare", "Microfon", "Diagnostik"]
    : ["Screen replacement", "Battery replacement", "Charging port repair", "Camera repair", "Speaker repair", "Microphone repair", "Diagnostics"];

  return (
    <div className="min-h-screen bg-white">
      <StoreHeader />
      <main className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <p className="font-bold text-brand-orange">{sv ? "Mobilreparation" : "Phone repair"}</p>
        <h1 className="mt-3 font-heading text-4xl font-extrabold">{sv ? "Behöver din mobil repareras?" : "Does your phone need repairing?"}</h1>
        <p className="mt-4 max-w-2xl text-zinc-600">{sv ? "Välj en tjänst och enhetsmodell för att förbereda en framtida bokningsförfrågan." : "Choose a service and device model to prepare a future booking request."}</p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <button key={category} type="button" className="min-h-20 rounded-2xl border border-zinc-200 p-5 text-left font-bold hover:border-brand-orange">
              {category}
            </button>
          ))}
        </div>
        <p className="mt-8 rounded-xl bg-brand-grey p-4 text-sm">{sv ? "Bokningsfunktion ännu inte ansluten." : "Booking integration not yet connected."}</p>
      </main>
    </div>
  );
}
