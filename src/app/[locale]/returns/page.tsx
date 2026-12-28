import { InformationPage } from "@/components/information-page";
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; const sv = locale === "sv";
  return <InformationPage locale={sv ? "sv" : "en"} title={sv ? "Retur och reklamation" : "Returns and complaints"} paragraphs={[sv ? "Retur- och reklamationsprocessen har inte verifierats och bör inte presenteras som fastställd kundpolicy." : "The returns and complaints process has not been verified and should not be presented as established customer policy."]} />;
}
