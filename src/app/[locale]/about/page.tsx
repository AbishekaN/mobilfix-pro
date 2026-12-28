import { InformationPage } from "@/components/information-page";
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; const sv = locale === "sv";
  return <InformationPage locale={sv ? "sv" : "en"} title={sv ? "Om MobilFix Pro" : "About MobilFix Pro"} paragraphs={[sv ? "MobilFix Pro erbjuder mobiltillbehör, reservdelar och mobilreparation i Borlänge." : "MobilFix Pro offers mobile accessories, spare parts and phone repairs in Borlänge.", sv ? "Webbplatsen är under uppbyggnad och affärs- och kunduppgifter bör verifieras innan publicering." : "The website is under development and business and customer information should be verified before publication."]} />;
}
