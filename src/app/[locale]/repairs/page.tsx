import { StoreHeader } from "@/components/store-header";
import { RepairRequest } from "@/components/repair-request";

export default async function RepairsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const sv = locale === "sv";
  return (
    <div className="min-h-screen bg-white">
      <StoreHeader />
      <main className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <p className="font-bold text-brand-orange">{sv ? "Mobilreparation" : "Phone repair"}</p>
        <h1 className="mt-3 font-heading text-4xl font-extrabold">{sv ? "Behöver din mobil repareras?" : "Does your phone need repairing?"}</h1>
        <p className="mt-4 max-w-2xl text-zinc-600">{sv ? "Välj en tjänst och enhetsmodell för att förbereda en framtida bokningsförfrågan." : "Choose a service and device model to prepare a future booking request."}</p>
        <RepairRequest />
        <p className="mt-8 rounded-xl bg-brand-grey p-4 text-sm">{sv ? "Backend och bokningsintegration är ännu inte ansluten." : "The backend and booking integration are not yet connected."}</p>
      </main>
    </div>
  );
}
