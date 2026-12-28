import { InformationPage } from "@/components/information-page";
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; const sv = locale === "sv";
  return <InformationPage locale={sv ? "sv" : "en"} title={sv ? "Leverans" : "Delivery"} paragraphs={[sv ? "Leveransalternativ och garantier ska bekräftas av företaget innan de publiceras." : "Delivery options and guarantees must be confirmed by the business before publication."]} />;
}
