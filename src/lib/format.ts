export function formatCurrency(value: number, locale: "sv" | "en") {
  return new Intl.NumberFormat(locale === "sv" ? "sv-SE" : "en-SE", {
    style: "currency",
    currency: "SEK",
  }).format(value);
}

export function formatDate(value: Date, locale: "sv" | "en") {
  return new Intl.DateTimeFormat(locale === "sv" ? "sv-SE" : "en-SE", {
    dateStyle: "medium",
  }).format(value);
}

export function formatNumber(value: number, locale: "sv" | "en") {
  return new Intl.NumberFormat(locale === "sv" ? "sv-SE" : "en-SE").format(value);
}
