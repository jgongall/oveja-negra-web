"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { comunaValida, REGIONES } from "@/lib/comunas";
import { env } from "@/lib/env";
import { normalizePhone } from "@/lib/telefono";
import { verifyStoredImage } from "@/lib/stored-image";
import { createClient } from "@/lib/supabase/server";

/** `values`: lo que escribió el usuario (sin contraseña), para no borrarlo si hay un error. */
export type FormState = { error?: string; message?: string; values?: Record<string, string> };

const PROFILE_KEYS = ["full_name", "age", "address", "delivery_notes", "city", "region", "phone"];
const keep = (form: FormData, keys: string[]) => Object.fromEntries(keys.map((k) => [k, String(form.get(k) ?? "")]));

/** Sólo rutas internas (evita redirecciones abiertas). */
const safeNext = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "");
  return s.startsWith("/") && !s.startsWith("//") ? s : "/cuenta";
};

// Datos del perfil que el cliente completa (al registrarse y en "Mis datos"). El rango lo asigna el admin.
const profileSchema = z.object({
  full_name: z.string().trim().min(1, "Falta el nombre completo.").max(120),
  // Todos obligatorios (decisión del usuario, 14-12-2026); la edad se mantiene nullable en la base.
  age: z.string().trim().min(1, "Falta la edad.").transform(Number).pipe(z.number("La edad debe ser un número.").int().min(18, "Debes tener al menos 18 años.").max(120, "Revisa la edad.")),
  address: z.string().trim().min(3, "Falta la dirección.").max(200),
  city: z.string().trim().min(1, "Elige tu comuna.").max(80),
  region: z.string().trim().refine((r) => REGIONES.includes(r), "Elige tu región."),
  phone: z.string().transform((p, ctx) => normalizePhone(p) ?? (ctx.addIssue({ code: "custom", message: "Escribe un teléfono chileno de 9 dígitos." }), z.NEVER)),
  delivery_notes: z.string().trim().max(200, "Las indicaciones de reparto pueden tener hasta 200 caracteres."),
}).refine((p) => comunaValida(p.region, p.city), { message: "Elige una comuna de la región seleccionada." });

function parseProfile(form: FormData) {
  const result = profileSchema.safeParse(
    keep(form, PROFILE_KEYS));
  return result.success ? { data: result.data } : { error: result.error.issues[0].message };
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(form.get("email")), password: String(form.get("password")),
  });
  if (error) {
    return { values: keep(form, ["email"]), error: error.code === "email_not_confirmed"
      ? "Aún no confirmas tu correo: revisa tu bandeja (y spam) y abre el enlace que te enviamos."
      : "Correo o contraseña incorrectos." };
  }
  redirect(safeNext(form.get("next")));
}

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const values = keep(form, ["email", ...PROFILE_KEYS]);
  const password = String(form.get("password"));
  if (password.length < 8) return { values, error: "La contraseña debe tener al menos 8 caracteres." };
  if (password !== String(form.get("password_confirm"))) return { values, error: "Las contraseñas no coinciden." };
  const profile = parseProfile(form);
  if ("error" in profile) return { values, error: profile.error };
  const supabase = await createClient();
  // El trigger handle_new_user copia esta metadata a profiles.
  const { data, error } = await supabase.auth.signUp({
    email: String(form.get("email")), password,
    options: {
      data: profile.data,
      emailRedirectTo: `${env.siteUrl}/auth/confirm`,
    },
  });
  if (error) {
    if (error.code === "user_already_exists") return { values, error: "Ya existe una cuenta con ese correo. Ingresa o recupera tu contraseña." };
    // Falla del servidor de correo (SMTP) de Supabase: el detalle técnico queda en Supabase → Logs → Auth.
    if (/sending .*email/i.test(error.message)) {
      return { values, error: "No pudimos enviarte el correo de confirmación. Intenta de nuevo en unos minutos; si sigue pasando, escríbenos por WhatsApp." };
    }
    return { values, error: error.message };
  }
  if (!data.session) return { message: String(form.get("email")) }; // la pantalla pide confirmar el correo
  redirect(safeNext(form.get("next")));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

/** Envía el correo para crear una contraseña nueva. Siempre responde igual, para no revelar qué correos existen. */
export async function requestPasswordReset(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim();
  if (!z.email().safeParse(email).success) return { values: { email }, error: "Escribe un correo válido." };
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${env.siteUrl}/auth/confirm?next=/cuenta/clave` });
  return { message: email };
}

export async function updatePassword(_: FormState, form: FormData): Promise<FormState> {
  const password = String(form.get("password"));
  if (password.length < 8) return { error: "La contraseña debe tener al menos 8 caracteres." };
  if (password !== String(form.get("password_confirm"))) return { error: "Las contraseñas no coinciden." };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return { error: error.code === "same_password" ? "La contraseña nueva debe ser distinta a la anterior."
      : "El enlace venció. Pide uno nuevo desde «¿Olvidaste tu contraseña?»." };
  }
  redirect("/cuenta?clave=ok");
}

export async function updateProfile(_: FormState, form: FormData): Promise<FormState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sesión vencida." };
  const profile = parseProfile(form);
  if ("error" in profile) return { error: profile.error };
  const { error } = await supabase.from("profiles").update(profile.data).eq("id", user.id);
  if (error) return { error: error.message, values: keep(form, PROFILE_KEYS) };
  // Sin esto la página conserva los datos viejos y el formulario "pierde" lo guardado al reiniciarse.
  revalidatePath("/cuenta");
  return { message: "¡Datos guardados!" };
}

/** Guarda la foto de perfil ya subida por el navegador a avatares/<user_id>/<uuid>.(jpg|webp) y borra la anterior. */
export async function setAvatar(path: string): Promise<FormState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sesión vencida." };
  if (!new RegExp(`^${user.id}/[0-9a-f-]{36}\\.(jpg|webp)$`).test(path)) return { error: "Foto inválida." };
  if (!(await verifyStoredImage(supabase, "avatares", path))) return { error: "El archivo no es una imagen válida." };
  const { data: old } = await supabase.from("profiles").select("avatar_path").eq("id", user.id).single();
  const { error } = await supabase.from("profiles").update({ avatar_path: path }).eq("id", user.id);
  if (error) return { error: error.message };
  if (old?.avatar_path && old.avatar_path !== path) await supabase.storage.from("avatares").remove([old.avatar_path]);
  revalidatePath("/cuenta");
  return { message: "¡Foto actualizada!" };
}
