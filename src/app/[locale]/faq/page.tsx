import { InformationPage } from "@/components/information-page";
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; const sv = locale === "sv";
  return <InformationPage locale={sv ? "sv" : "en"} title="FAQ" paragraphs={[sv ? "Leverans, garanti och returvillkor publiceras först när företaget har verifierat dem." : "Delivery, warranty and return terms are published only after the business has verified them.", sv ? "Tillgänglighet kan vara en utvecklingsdata och ska inte behandlas som bekräftat lager." : "Availability shown in development data is not confirmed inventory."]} />;
}
