import { InformationPage } from "@/components/information-page";
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; const sv = locale === "sv";
  return <InformationPage locale={sv ? "sv" : "en"} title={sv ? "Kontakta oss" : "Contact us"} paragraphs={[sv ? "Verifierade kontaktuppgifter har inte publicerats ännu." : "Verified contact details have not been published yet.", sv ? "Använd produkt- eller reparationsförfrågan tills en säker kontaktkanal är konfigurerad." : "Use the product or repair request flows until a secure contact channel is configured."]} />;
}
