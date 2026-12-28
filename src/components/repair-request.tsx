"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { phoneBrands } from "@/data/devices";

export function RepairRequest() {
  const locale = useLocale() as "sv" | "en";
  const sv = locale === "sv";
  const [brandId, setBrandId] = useState("");
  const [model, setModel] = useState("");
  const [category, setCategory] = useState("");
  const [method, setMethod] = useState("");
  const brand = phoneBrands.find((item) => item.id === brandId);
  const categories = sv
    ? ["Skärmbyte", "Batteribyte", "Laddkontakt", "Bakkamera", "Högtalare", "Microfon", "Knappreparation", "Vattenskada", "Programvara", "Diagnostik", "Annat"]
    : ["Screen replacement", "Battery replacement", "Charging port", "Camera", "Speaker", "Microphone", "Button repair", "Water damage inspection", "Software troubleshooting", "Diagnostics", "Other"];

  return (
    <form className="mt-8 grid gap-5 rounded-2xl bg-white p-5 shadow-sm" onSubmit={(event) => event.preventDefault()}>
      <label className="font-bold">{sv ? "1. Märke" : "1. Brand"}
        <select value={brandId} onChange={(event) => { setBrandId(event.target.value); setModel(""); }} className="mt-2 h-12 w-full rounded-lg border px-3">
          <option value="">—</option>
          {phoneBrands.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <label className="font-bold">{sv ? "2. Modell" : "2. Model"}
        <select value={model} onChange={(event) => setModel(event.target.value)} disabled={!brand} className="mt-2 h-12 w-full rounded-lg border px-3 disabled:bg-zinc-100">
          <option value="">—</option>
          {brand?.models.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}
        </select>
      </label>
      <label className="font-bold">{sv ? "3. Reparationskategori" : "3. Repair category"}
        <select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-2 h-12 w-full rounded-lg border px-3">
          <option value="">—</option>
          {categories.map((item) => <option key={item}>{item}</option>)}
        </select>
      </label>
      <label className="font-bold">{sv ? "4. Beskriv problemet" : "4. Describe the problem"}<textarea required className="mt-2 min-h-28 w-full rounded-lg border p-3" /></label>
      <fieldset>
        <legend className="font-bold">{sv ? "5. Servicemetod" : "5. Service method"}</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {[sv ? "Lämna i Borlänge" : "Local drop-off in Borlänge", sv ? "Postreparation inom Sverige" : "Postal repair within Sweden"].map((item) => (
            <label key={item} className="rounded-lg border p-3"><input type="radio" name="method" value={item} checked={method === item} onChange={(event) => setMethod(event.target.value)} /> <span className="ml-2">{item}</span></label>
          ))}
        </div>
      </fieldset>
      <label className="font-bold">{sv ? "Kontaktuppgifter" : "Contact details"}<input required type="email" className="mt-2 h-12 w-full rounded-lg border px-3" /></label>
      <p className="text-sm text-zinc-500">{sv ? "Ingen tid eller pris är bekräftad. Ange inte lösenord eller upplåsningskoder." : "No time or price is confirmed. Do not enter passwords or unlock codes."}</p>
      <button type="submit" disabled={!brandId || !model || !category || !method} className="min-h-12 rounded-full bg-brand-orange px-5 font-bold text-white disabled:bg-zinc-300">{sv ? "Granska förfrågan" : "Review request"}</button>
    </form>
  );
}
