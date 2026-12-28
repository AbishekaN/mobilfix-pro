import { InformationPage } from "@/components/information-page";
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; const sv = locale === "sv";
  return <InformationPage locale={sv ? "sv" : "en"} title={sv ? "Bildkrediter" : "Image credits"} paragraphs={[sv ? "Licens- och källinformation för befintliga kategoribilder finns i public/images/IMAGE_SOURCES.md." : "License and source information for existing category images is maintained in public/images/IMAGE_SOURCES.md.", sv ? "Produktspecifika fotografier saknas eller är ännu inte verifierade." : "Product-specific photographs are missing or have not yet been verified."]} />;
}
