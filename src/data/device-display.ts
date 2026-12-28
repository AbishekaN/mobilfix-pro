export type CompatibilityState = "compatible" | "not_compatible" | "not_verified";

export function compatibilityLabel(state: CompatibilityState, locale: "sv" | "en") {
  const labels = {
    sv: { compatible: "Kompatibel", not_compatible: "Inte kompatibel", not_verified: "Kompatibilitet ej verifierad" },
    en: { compatible: "Compatible", not_compatible: "Not compatible", not_verified: "Compatibility not verified" },
  };
  return labels[locale][state];
}
