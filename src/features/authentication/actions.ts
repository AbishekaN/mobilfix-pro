"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/supabase/site-url";
import { getAdministratorStatus, requireIdentity } from "@/lib/supabase/auth";

export type AuthActionState = {
  error?: "invalid" | "credentials" | "generic" | "passwordMismatch";
  message?: "confirmationSent" | "recoverySent" | "passwordUpdated" | "profileUpdated" | "addressUpdated";
};

const localeSchema = z.enum(["sv", "en"]);
const emailSchema = z.string().trim().email().max(254);
const passwordSchema = z.string().min(12).max(128);
const nameSchema = z.string().trim().min(1).max(100);

function readString(data: FormData, key: string) {
  const value = data.get(key);
  return typeof value === "string" ? value : "";
}

function safeDestination(value: string, locale: "sv" | "en") {
  return value.startsWith(`/${locale}/`) && !value.startsWith("//") && !value.includes("\\")
    ? value
    : `/${locale}/account`;
}

function localeFrom(value: string) {
  const result = localeSchema.safeParse(value);
  return result.success ? result.data : "sv";
}

export async function registerAction(_state: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const locale = localeFrom(readString(formData, "locale"));
  const parsed = z.object({
    firstName: nameSchema,
    lastName: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().max(128),
  }).safeParse({
    firstName: readString(formData, "firstName"),
    lastName: readString(formData, "lastName"),
    email: readString(formData, "email"),
    password: readString(formData, "password"),
    confirmPassword: readString(formData, "confirmPassword"),
  });
  if (!parsed.success) return { error: "invalid" };
  if (parsed.data.password !== parsed.data.confirmPassword) return { error: "passwordMismatch" };

  const supabase = await createClient();
  const emailRedirectTo = `${getSiteUrl()}/${locale}/auth/callback?next=${encodeURIComponent(`/${locale}/account`)}`;
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo,
      data: { first_name: parsed.data.firstName, last_name: parsed.data.lastName, preferred_locale: locale },
    },
  });
  if (error) return { error: "generic" };
  return { message: "confirmationSent" };
}

export async function loginAction(_state: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const locale = localeFrom(readString(formData, "locale"));
  const parsed = z.object({ email: emailSchema, password: z.string().min(1).max(128) }).safeParse({
    email: readString(formData, "email"),
    password: readString(formData, "password"),
  });
  if (!parsed.success) return { error: "invalid" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "credentials" };

  const adminStatus = await getAdministratorStatus();
  if (adminStatus.isAdministrator) redirect(`/${locale}/admin`);
  redirect(safeDestination(readString(formData, "next"), locale));
}

export async function forgotPasswordAction(_state: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const locale = localeFrom(readString(formData, "locale"));
  const parsed = emailSchema.safeParse(readString(formData, "email"));
  if (!parsed.success) return { error: "invalid" };

  const supabase = await createClient();
  const emailRedirectTo = `${getSiteUrl()}/${locale}/auth/callback?next=${encodeURIComponent(`/${locale}/reset-password`)}`;
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, { redirectTo: emailRedirectTo });
  if (error) return { error: "generic" };
  return { message: "recoverySent" };
}

export async function updatePasswordAction(_state: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const locale = localeFrom(readString(formData, "locale"));
  const parsed = z.object({ password: passwordSchema, confirmPassword: z.string().max(128) }).safeParse({
    password: readString(formData, "password"),
    confirmPassword: readString(formData, "confirmPassword"),
  });
  if (!parsed.success) return { error: "invalid" };
  if (parsed.data.password !== parsed.data.confirmPassword) return { error: "passwordMismatch" };
  await requireIdentity(locale);
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: "generic" };
  return { message: "passwordUpdated" };
}

export async function updateProfileAction(formData: FormData): Promise<void> {
  const locale = localeFrom(readString(formData, "locale"));
  const parsed = z.object({ firstName: nameSchema, lastName: nameSchema }).safeParse({
    firstName: readString(formData, "firstName"),
    lastName: readString(formData, "lastName"),
  });
  if (!parsed.success) throw new Error("Profile fields are invalid.");
  const identity = await requireIdentity(locale);
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({
    first_name: parsed.data.firstName,
    last_name: parsed.data.lastName,
    preferred_locale: locale,
  }).eq("id", identity.userId);
  if (error) throw new Error(`Unable to update profile: ${error.message}`);
  if (!error) revalidatePath(`/${locale}/account`);
}

const addressSchema = z.object({
  id: z.string().uuid().optional(),
  label: z.string().trim().max(80).default(""),
  recipientName: nameSchema,
  addressLine1: z.string().trim().min(1).max(180),
  addressLine2: z.string().trim().max(180).default(""),
  postalCode: z.string().trim().min(2).max(20),
  city: z.string().trim().min(1).max(100),
  phone: z.string().trim().max(40).default(""),
  isDefault: z.enum(["true", "false"]).default("false"),
});

export async function saveAddressAction(formData: FormData): Promise<void> {
  const locale = localeFrom(readString(formData, "locale"));
  const parsed = addressSchema.safeParse({
    id: readString(formData, "id") || undefined,
    label: readString(formData, "label"),
    recipientName: readString(formData, "recipientName"),
    addressLine1: readString(formData, "addressLine1"),
    addressLine2: readString(formData, "addressLine2"),
    postalCode: readString(formData, "postalCode"),
    city: readString(formData, "city"),
    phone: readString(formData, "phone"),
    isDefault: readString(formData, "isDefault") || "false",
  });
  if (!parsed.success) throw new Error("Address fields are invalid.");
  const identity = await requireIdentity(locale);
  const supabase = await createClient();
  const value = {
    user_id: identity.userId,
    label: parsed.data.label,
    recipient_name: parsed.data.recipientName,
    address_line1: parsed.data.addressLine1,
    address_line2: parsed.data.addressLine2 || null,
    postal_code: parsed.data.postalCode,
    city: parsed.data.city,
    country_code: "SE",
    phone: parsed.data.phone || null,
  };
  let addressId = parsed.data.id;
  if (addressId) {
    const { error } = await supabase.from("customer_addresses").update(value).eq("id", addressId).eq("user_id", identity.userId);
    if (error) throw new Error(`Unable to update address: ${error.message}`);
  } else {
    const { data, error } = await supabase.from("customer_addresses").insert({ ...value, is_default: false }).select("id").single();
    if (error) throw new Error(`Unable to save address: ${error.message}`);
    addressId = data.id;
  }
  if (parsed.data.isDefault === "true") {
    const { error } = await supabase.rpc("set_default_customer_address", { address_id: addressId });
    if (error) throw new Error(`Unable to set the default address: ${error.message}`);
  }
  revalidatePath(`/${locale}/account`);
}

export async function deleteAddressAction(formData: FormData): Promise<void> {
  const locale = localeFrom(readString(formData, "locale"));
  const id = z.string().uuid().safeParse(readString(formData, "id"));
  if (!id.success) throw new Error("Address identifier is invalid.");
  const identity = await requireIdentity(locale);
  const supabase = await createClient();
  const { error } = await supabase.from("customer_addresses").delete().eq("id", id.data).eq("user_id", identity.userId);
  if (error) throw new Error(`Unable to delete address: ${error.message}`);
  if (!error) revalidatePath(`/${locale}/account`);
}

export async function saveDeviceAction(formData: FormData): Promise<void> {
  const locale = localeFrom(readString(formData, "locale"));
  const parsed = z.object({
    modelId: z.string().uuid(),
    nickname: z.string().trim().max(80).default(""),
  }).safeParse({
    modelId: readString(formData, "modelId"),
    nickname: readString(formData, "nickname"),
  });
  if (!parsed.success) throw new Error("Saved device fields are invalid.");
  const identity = await requireIdentity(locale);
  const supabase = await createClient();
  const { error } = await supabase.from("saved_devices").upsert({
    user_id: identity.userId,
    device_model_id: parsed.data.modelId,
    nickname: parsed.data.nickname || null,
  }, { onConflict: "user_id,device_model_id" });
  if (error) throw new Error(`Unable to save device: ${error.message}`);
  if (!error) revalidatePath(`/${locale}/account`);
}

export async function deleteDeviceAction(formData: FormData): Promise<void> {
  const locale = localeFrom(readString(formData, "locale"));
  const id = z.string().uuid().safeParse(readString(formData, "id"));
  if (!id.success) throw new Error("Saved device identifier is invalid.");
  const identity = await requireIdentity(locale);
  const supabase = await createClient();
  const { error } = await supabase.from("saved_devices").delete().eq("id", id.data).eq("user_id", identity.userId);
  if (error) throw new Error(`Unable to delete saved device: ${error.message}`);
  if (!error) revalidatePath(`/${locale}/account`);
}

export async function logoutAction(formData: FormData) {
  const locale = localeFrom(readString(formData, "locale"));
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(`Supabase sign out failed: ${error.message}`);
  redirect(`/${locale}/login`);
}
