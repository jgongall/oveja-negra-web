import { env } from "@/lib/env";

/** La tienda vende sólo en pesos chilenos (sin decimales): $14.990. */
export const CURRENCY = "CLP";

export const money = (n: number) =>
  new Intl.NumberFormat("es-CL", { style: "currency", currency: CURRENCY }).format(Number(n));

export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString("es", { dateStyle: "medium", timeStyle: "short" });

/** URL pública de una foto del bucket "productos". */
export const imageUrl = (path: string) => `${env.supabaseUrl}/storage/v1/object/public/productos/${path}`;
/** Imagen de un banner: ruta del sitio ("/marca/…") o ruta dentro del bucket "banners". */
export const bannerImageUrl = (image: string) =>
  image.startsWith("/") ? image : `${env.supabaseUrl}/storage/v1/object/public/banners/${image}`;
/** URL pública de una foto de perfil (bucket "avatares"). */
export const avatarUrl = (path: string) => `${env.supabaseUrl}/storage/v1/object/public/avatares/${path}`;
/** URL pública de un video del bucket "videos". */
export const videoUrl = (path: string) => `${env.supabaseUrl}/storage/v1/object/public/videos/${path}`;

export const variantPrice = (productPrice: number, override: number | null) => Number(override ?? productPrice);
