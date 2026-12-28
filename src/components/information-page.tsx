export function InformationPage({ locale, title, paragraphs }: { locale: "sv" | "en"; title: string; paragraphs: string[] }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-heading text-4xl font-extrabold">{title}</h1>
      <div className="mt-6 grid gap-4 leading-7 text-zinc-700">
        {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
      {locale === "sv" && <p className="mt-8 text-sm text-zinc-500">Mer detaljerad affärsinformation kräver bekräftelse av företagsägaren.</p>}
      {locale === "en" && <p className="mt-8 text-sm text-zinc-500">More detailed business information requires confirmation from the business owner.</p>}
    </main>
  );
}
