import type { Database } from "@/lib/supabase/database.types";
import {
  deleteAddressAction,
  deleteDeviceAction,
  logoutAction,
  saveAddressAction,
  saveDeviceAction,
  updateProfileAction,
} from "@/features/authentication/actions";

type Locale = "sv" | "en";
type Profile = Pick<Database["public"]["Tables"]["profiles"]["Row"], "first_name" | "last_name" | "email"> | null;
type Address = Database["public"]["Tables"]["customer_addresses"]["Row"];
type SavedDevice = Pick<Database["public"]["Tables"]["saved_devices"]["Row"], "id" | "device_model_id" | "nickname">;
type DeviceModel = Pick<Database["public"]["Tables"]["device_models"]["Row"], "id" | "name" | "device_brand_id">;

export function AccountDashboard({ locale, profile, addresses, devices, models }: {
  locale: Locale; profile: Profile; addresses: Address[]; devices: SavedDevice[]; models: DeviceModel[];
}) {
  const sv = locale === "sv";
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-brand-orange">{sv ? "Mitt konto" : "My account"}</p>
          <h1 className="mt-1 font-heading text-3xl font-extrabold">{sv ? `Välkommen${profile?.first_name ? `, ${profile.first_name}` : ""}` : `Welcome${profile?.first_name ? `, ${profile.first_name}` : ""}`}</h1>
          <p className="mt-2 text-zinc-600">{profile?.email}</p>
        </div>
        <form action={logoutAction}><input type="hidden" name="locale" value={locale} /><button className="min-h-11 rounded-lg border px-4 font-semibold">{sv ? "Logga ut" : "Sign out"}</button></form>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border bg-white p-5">
          <h2 className="font-heading text-xl font-bold">{sv ? "Personuppgifter" : "Profile details"}</h2>
          <form action={updateProfileAction} className="mt-4 grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="locale" value={locale} />
            <label className="grid gap-1 text-sm font-semibold">{sv ? "Förnamn" : "First name"}<input name="firstName" defaultValue={profile?.first_name ?? ""} required maxLength={100} autoComplete="given-name" className="h-11 rounded-lg border px-3" /></label>
            <label className="grid gap-1 text-sm font-semibold">{sv ? "Efternamn" : "Last name"}<input name="lastName" defaultValue={profile?.last_name ?? ""} required maxLength={100} autoComplete="family-name" className="h-11 rounded-lg border px-3" /></label>
            <button className="min-h-11 rounded-lg bg-brand-orange px-4 font-bold text-brand-black sm:col-span-2">{sv ? "Spara uppgifter" : "Save profile"}</button>
          </form>
        </section>

        <section className="rounded-2xl border bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-xl font-bold">{sv ? "Sparade adresser" : "Saved addresses"}</h2>
            <details className="relative">
              <summary className="cursor-pointer rounded-lg border px-3 py-2 text-sm font-bold">{sv ? "Lägg till" : "Add address"}</summary>
              <AddressForm locale={locale} />
            </details>
          </div>
          {!addresses.length ? <p className="mt-4 text-sm text-zinc-500">{sv ? "Du har inga sparade adresser." : "You have no saved addresses."}</p> : (
            <div className="mt-4 grid gap-3">
              {addresses.map((address) => (
                <article key={address.id} className="rounded-lg border p-3">
                  <div className="flex justify-between gap-3">
                    <div><p className="font-bold">{address.label || address.recipient_name}{address.is_default ? ` · ${sv ? "Standard" : "Default"}` : ""}</p><p className="text-sm text-zinc-600">{address.address_line1}, {address.postal_code} {address.city}</p></div>
                    <form action={deleteAddressAction}><input type="hidden" name="locale" value={locale} /><input type="hidden" name="id" value={address.id} /><button className="text-sm underline">{sv ? "Ta bort" : "Delete"}</button></form>
                  </div>
                  <details className="mt-2">
                    <summary className="cursor-pointer text-sm font-semibold text-brand-orange">{sv ? "Redigera" : "Edit"}</summary>
                    <AddressForm locale={locale} address={address} />
                  </details>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border bg-white p-5">
          <h2 className="font-heading text-xl font-bold">{sv ? "Sparade mobiler" : "Saved phones"}</h2>
          {!devices.length ? <p className="mt-3 text-sm text-zinc-500">{sv ? "Inga sparade mobiler ännu." : "No saved phones yet."}</p> : (
            <ul className="mt-3 grid gap-2">
              {devices.map((device) => (
                <li key={device.id} className="flex items-center justify-between rounded-lg border p-3">
                  <span>{device.nickname || models.find((model) => model.id === device.device_model_id)?.name || (sv ? "Enhet" : "Device")}</span>
                  <form action={deleteDeviceAction}><input type="hidden" name="locale" value={locale} /><input type="hidden" name="id" value={device.id} /><button className="text-sm underline">{sv ? "Ta bort" : "Remove"}</button></form>
                </li>
              ))}
            </ul>
          )}
          {models.length > 0 && (
            <form action={saveDeviceAction} className="mt-4 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
              <input type="hidden" name="locale" value={locale} />
              <select required name="modelId" defaultValue="" className="h-11 rounded-lg border px-2"><option value="" disabled>{sv ? "Välj mobil" : "Select phone"}</option>{models.map((model) => <option key={model.id} value={model.id}>{model.name}</option>)}</select>
              <input name="nickname" maxLength={80} placeholder={sv ? "Namn (valfritt)" : "Nickname (optional)"} className="h-11 rounded-lg border px-3" />
              <button className="min-h-11 rounded-lg bg-brand-orange px-3 font-bold">{sv ? "Spara" : "Save"}</button>
            </form>
          )}
        </section>

        <section className="rounded-2xl border bg-white p-5">
          <h2 className="font-heading text-xl font-bold">{sv ? "Kontosäkerhet" : "Account security"}</h2>
          <p className="mt-3 text-sm text-zinc-600">{sv ? "Uppdatera lösenordet eller hantera inloggningsmetoder." : "Update your password or manage sign-in methods."}</p>
          <a href={`/${locale}/forgot-password`} className="mt-4 inline-block font-bold text-brand-orange underline">{sv ? "Ändra lösenord" : "Change password"}</a>
        </section>

        <section className="rounded-2xl border bg-white p-5 lg:col-span-2">
          <h2 className="font-heading text-xl font-bold">{sv ? "Kommande funktioner" : "Coming later"}</h2>
          <p className="mt-2 text-sm text-zinc-600">{sv ? "Orderhistorik, reparationer, förbeställningar och aviseringar visas när backendfunktionerna är aktiverade." : "Order history, repairs, pre-orders and notifications will appear when those backend features are enabled."}</p>
          <a href={`/${locale}/wishlist`} className="mt-3 inline-block font-bold text-brand-orange underline">{sv ? "Önskelista" : "Wishlist"}</a>
        </section>
      </div>
    </main>
  );
}

function AddressForm({ locale, address }: { locale: Locale; address?: Address }) {
  const sv = locale === "sv";
  return (
    <form action={saveAddressAction} className="mt-3 grid gap-2 sm:grid-cols-2">
      <input type="hidden" name="locale" value={locale} />
      {address && <input type="hidden" name="id" value={address.id} />}
      <input name="label" defaultValue={address?.label ?? ""} placeholder={sv ? "Etikett" : "Label"} maxLength={80} className="h-10 rounded border px-2" />
      <input name="recipientName" defaultValue={address?.recipient_name ?? ""} placeholder={sv ? "Mottagare" : "Recipient"} required maxLength={100} className="h-10 rounded border px-2" />
      <input name="addressLine1" defaultValue={address?.address_line1 ?? ""} placeholder={sv ? "Adress" : "Address"} required maxLength={180} className="h-10 rounded border px-2" />
      <input name="addressLine2" defaultValue={address?.address_line2 ?? ""} placeholder={sv ? "Adressrad 2" : "Address line 2"} maxLength={180} className="h-10 rounded border px-2" />
      <input name="postalCode" defaultValue={address?.postal_code ?? ""} placeholder={sv ? "Postnummer" : "Postal code"} required maxLength={20} className="h-10 rounded border px-2" />
      <input name="city" defaultValue={address?.city ?? ""} placeholder={sv ? "Ort" : "City"} required maxLength={100} className="h-10 rounded border px-2" />
      <input name="phone" defaultValue={address?.phone ?? ""} placeholder={sv ? "Telefon (valfritt)" : "Phone (optional)"} maxLength={40} className="h-10 rounded border px-2" />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isDefault" value="true" defaultChecked={address?.is_default ?? false} />{sv ? "Standardadress" : "Default address"}</label>
      <button className="min-h-10 rounded-lg bg-brand-orange px-3 font-bold text-brand-black sm:col-span-2">{sv ? "Spara adress" : "Save address"}</button>
    </form>
  );
}
