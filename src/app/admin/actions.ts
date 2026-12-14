"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { parseCsv } from "@/lib/csv";
import { imageKind } from "@/lib/image-signature";
import { verifyStoredImage } from "@/lib/stored-image";
import { createClient } from "@/lib/supabase/server";
import { instagramCode, ORDER_STATUS, SIZES, type OrderStatus } from "@/lib/types";

// Todas las acciones usan el cliente del admin: RLS (is_admin) vuelve a verificar el rol en la base.

export type AdminState = { error?: string; message?: string };

const slugify = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

// ------------------------------------------------------------------ pedidos

export async function setOrderStatus(orderId: string, status: OrderStatus) {
  await requireAdmin();
  if (!(status in ORDER_STATUS)) throw new Error("estado inválido");
  const supabase = await createClient();
  const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
}

// ------------------------------------------------------------------ categorías

export async function saveCategory(_: AdminState, form: FormData): Promise<AdminState> {
  await requireAdmin();
  const name = String(form.get("name") ?? "").trim();
  if (!name) return { error: "Falta el nombre." };
  const supabase = await createClient();
  const { error } = await supabase.from("categories").insert({
    name, slug: slugify(name), position: Number(form.get("position") ?? 0) || 0,
  });
  if (error) return { error: error.code === "23505" ? "Ya existe una categoría con ese nombre." : error.message };
  revalidatePath("/admin/categorias");
  return { message: "Categoría creada." };
}

export async function deleteCategory(id: number) {
  await requireAdmin();
  const supabase = await createClient();
  await supabase.from("categories").delete().eq("id", id); // los productos quedan sin categoría
  revalidatePath("/admin/categorias");
}

// ------------------------------------------------------------------ productos

const ProductInput = z.object({
  name: z.string().trim().min(1).max(120),
  slug: z.string().trim().max(80),
  description: z.string().max(5000),
  category_id: z.coerce.number().int().positive().nullable(),
  pet: z.enum(["perro", "gato", "ambos"]),
  price: z.coerce.number().int("el precio va en pesos, sin decimales").min(0),
  active: z.boolean(),
  featured: z.boolean(),
  is_new: z.boolean(),
  variants: z.array(z.object({
    id: z.number().int().positive().optional(),
    size: z.enum(SIZES),
    color: z.string().trim().max(40),
    sku: z.string().trim().max(60),
    stock: z.coerce.number().int().min(0),
    price_override: z.coerce.number().int("el precio va en pesos, sin decimales").min(0).nullable(),
  })).max(100),
});

export type ProductInputT = z.input<typeof ProductInput>;

/** Crea o actualiza un producto con sus variantes. Las variantes que no vienen se borran. */
export async function saveProduct(id: number | null, raw: ProductInputT): Promise<AdminState & { id?: number }> {
  await requireAdmin();
  const parsed = ProductInput.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  const { variants, ...p } = parsed.data;
  const keys = variants.map((v) => `${v.size}|${v.color.toLowerCase()}`);
  if (new Set(keys).size !== keys.length) return { error: "Hay tallas/colores repetidos." };

  const supabase = await createClient();
  const row = { ...p, slug: slugify(p.slug || p.name), updated_at: new Date().toISOString() };
  const { data: saved, error } = id
    ? await supabase.from("products").update(row).eq("id", id).select("id").single()
    : await supabase.from("products").insert(row).select("id").single();
  if (error || !saved) {
    return { error: error?.code === "23505" ? "Ya existe un producto con esa URL (slug)." : error?.message ?? "Error" };
  }

  const keep = variants.filter((v) => v.id).map((v) => v.id!);
  let del = supabase.from("product_variants").delete().eq("product_id", saved.id);
  if (keep.length) del = del.not("id", "in", `(${keep.join(",")})`);
  const { error: delError } = await del;
  if (delError) return { error: "No se pudieron actualizar las tallas." };

  for (const v of variants) {
    const data = { product_id: saved.id, size: v.size, color: v.color, sku: v.sku || null, stock: v.stock,
      price_override: v.price_override };
    const { error: vError } = v.id
      ? await supabase.from("product_variants").update(data).eq("id", v.id).eq("product_id", saved.id)
      : await supabase.from("product_variants").insert(data);
    if (vError) return { error: vError.code === "23505" ? "SKU repetido." : vError.message, id: saved.id };
  }
  revalidatePath("/admin/productos");
  return { message: "Producto guardado.", id: saved.id };
}

export async function deleteProduct(id: number) {
  await requireAdmin();
  const supabase = await createClient();
  const { data: images } = await supabase.from("product_images").select("path").eq("product_id", id);
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw new Error(error.message);
  if (images?.length) await supabase.storage.from("productos").remove(images.map((i) => i.path));
  redirect("/admin/productos");
}

// ------------------------------------------------------------------ fotos

const MIME = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;

export async function uploadImage(productId: number, form: FormData): Promise<AdminState> {
  await requireAdmin();
  const file = form.get("file");
  if (!(file instanceof File)) return { error: "Sube una imagen JPG, PNG o WebP." };
  if (file.size > 5 * 1024 * 1024) return { error: "La imagen supera 5 MB." };
  // El tipo sale de la firma real del archivo, no del nombre ni de lo que declara el navegador.
  const kind = imageKind(new Uint8Array(await file.slice(0, 16).arrayBuffer()));
  if (!kind) return { error: "El archivo no es una imagen JPG, PNG o WebP válida." };
  const supabase = await createClient();
  const path = `${productId}/${crypto.randomUUID()}.${kind}`;
  const { error } = await supabase.storage.from("productos").upload(path, file, { contentType: MIME[kind] });
  if (error) return { error: error.message };
  const { count } = await supabase.from("product_images").select("*", { count: "exact", head: true }).eq("product_id", productId);
  await supabase.from("product_images").insert({ product_id: productId, path, alt: String(form.get("alt") ?? ""),
    position: count ?? 0 });
  revalidatePath(`/admin/productos/${productId}`);
  return { message: "Foto subida." };
}

export async function deleteImage(imageId: number) {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from("product_images").delete().eq("id", imageId).select("path, product_id").single();
  if (data) {
    await supabase.storage.from("productos").remove([data.path]);
    revalidatePath(`/admin/productos/${data.product_id}`);
  }
}

// ------------------------------------------------------------------ videos

// El archivo lo sube el navegador directo a Storage (los videos superan el límite de body de las acciones);
// aquí sólo se guarda la ruta, que debe tener la forma que genera VideoForm.
const VIDEO_PATH = /^[0-9a-f-]{36}\.(mp4|webm|mov)$/;

export async function saveVideo(id: number | null, form: FormData): Promise<AdminState> {
  await requireAdmin();
  const url = String(form.get("instagram_url") ?? "").trim();
  const code = url ? instagramCode(url) : null;
  if (url && !code) return { error: "El enlace debe ser de un reel o publicación de Instagram (instagram.com/reel/…)." };
  const newPath = String(form.get("video_path") ?? "");
  if (newPath && !VIDEO_PATH.test(newPath)) return { error: "Archivo de video inválido." };

  const supabase = await createClient();
  const old = id ? (await supabase.from("videos").select("video_path").eq("id", id).single()).data : null;
  const video_path = newPath || old?.video_path || null;
  if (!code && !video_path) return { error: "Agrega un enlace de Instagram o sube un archivo de video." };

  const row = { title: String(form.get("title") ?? "").trim().slice(0, 120), instagram_code: code, video_path,
    position: Number(form.get("position") ?? 0) || 0, active: form.get("active") === "on" };
  const { error } = id ? await supabase.from("videos").update(row).eq("id", id)
    : await supabase.from("videos").insert(row);
  if (error) return { error: error.message };
  if (newPath && old?.video_path && old.video_path !== newPath) await supabase.storage.from("videos").remove([old.video_path]);
  revalidatePath("/admin/videos");
  revalidatePath("/videos");
  return { message: id ? "Video actualizado." : "Video agregado." };
}

export async function deleteVideo(id: number) {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from("videos").delete().eq("id", id).select("video_path").single();
  if (data?.video_path) await supabase.storage.from("videos").remove([data.video_path]);
  revalidatePath("/admin/videos");
  revalidatePath("/videos");
}

// ------------------------------------------------------------------ usuarios (rango y puntos)

const CustomerInput = z.object({
  userId: z.uuid(),
  tier: z.enum(["basico", "habitual", "super"]),
  tierBefore: z.string(),
  points: z.coerce.number().int("Los puntos deben ser un número entero.").min(0, "Los puntos no pueden ser negativos.").max(100000),
});

/** Cambia rango y puntos con las funciones SQL que verifican is_admin() (las columnas no tienen grant update). */
export async function saveCustomer(_: AdminState, form: FormData): Promise<AdminState> {
  await requireAdmin();
  const parsed = CustomerInput.safeParse({ userId: form.get("userId"), tier: form.get("tier"), tierBefore: form.get("tierBefore") ?? "", points: form.get("points") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { userId, tier, tierBefore, points } = parsed.data;
  const supabase = await createClient();
  // Primero los puntos (pueden subir el rango solo). El rango sólo se fija si el admin lo cambió: así no anula la
  // subida automática cuando sólo se editan puntos, y una decisión manual (p. ej. bajar el rango) sí gana.
  const a = await supabase.rpc("set_customer_points", { p_user_id: userId, p_points: points });
  if (a.error) return { error: a.error.message };
  if (tier !== tierBefore) {
    const b = await supabase.rpc("set_customer_tier", { p_user_id: userId, p_tier: tier });
    if (b.error) return { error: b.error.message };
  }
  revalidatePath("/admin/usuarios");
  return { message: "Guardado" };
}

/**
 * Elimina una cuenta. `email` es la confirmación que escribió el admin: admin_delete_user la compara con el correo
 * real y además impide borrar la propia cuenta o la de otro admin. Los pedidos se conservan sin cuenta asociada.
 */
export async function deleteCustomer(userId: string, email: string): Promise<AdminState> {
  await requireAdmin();
  if (!z.uuid().safeParse(userId).success) return { error: "Cuenta inválida." };
  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("avatar_path").eq("id", userId).maybeSingle();
  const { error } = await supabase.rpc("admin_delete_user", { p_user_id: userId, p_email: email });
  if (error) return { error: error.message };
  if (profile?.avatar_path) await supabase.storage.from("avatares").remove([profile.avatar_path]);
  revalidatePath("/admin/usuarios");
  return { message: "Cuenta eliminada." };
}

// ------------------------------------------------------------------ banners (carrusel de la portada)

// La imagen la sube el navegador a Storage (como los videos); aquí sólo se acepta la ruta con la forma de BannerForm.
const BANNER_IMAGE = /^[0-9a-f-]{36}\.(jpg|png|webp)$/;

const BannerInput = z.object({
  badge: z.string().trim().max(60),
  title: z.string().trim().min(1, "Falta el título.").max(90),
  text: z.string().trim().max(200),
  alt: z.string().trim().max(120),
  // Sólo enlaces internos: evita que el banner mande a otro sitio.
  href: z.string().trim().regex(/^\/(?!\/)/, "El enlace debe ser una página de la tienda, por ejemplo /tienda o /tallas."),
  cta: z.string().trim().min(1, "Falta el texto del botón.").max(30),
  bg: z.enum(["rosa", "oliva", "crema"]),
  position: z.coerce.number().int(),
});

export async function saveBanner(id: number | null, form: FormData): Promise<AdminState> {
  await requireAdmin();
  const parsed = BannerInput.safeParse(Object.fromEntries(
    ["badge", "title", "text", "alt", "href", "cta", "bg", "position"].map((k) => [k, String(form.get(k) ?? "")])));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const newImage = String(form.get("image") ?? "");
  if (newImage && !BANNER_IMAGE.test(newImage)) return { error: "Imagen inválida." };

  const supabase = await createClient();
  if (newImage && !(await verifyStoredImage(supabase, "banners", newImage))) {
    return { error: "El archivo no es una imagen JPG, PNG o WebP válida." };
  }
  const old = id ? (await supabase.from("banners").select("image").eq("id", id).single()).data : null;
  const image = newImage || old?.image;
  if (!image) return { error: "Sube una imagen para el banner." };

  const row = { ...parsed.data, image, active: form.get("active") === "on" };
  const { error } = id ? await supabase.from("banners").update(row).eq("id", id) : await supabase.from("banners").insert(row);
  if (error) return { error: error.message };
  // Borra la imagen reemplazada sólo si estaba en Storage (las de /marca son del sitio).
  if (newImage && old?.image && !old.image.startsWith("/")) await supabase.storage.from("banners").remove([old.image]);
  revalidatePath("/admin/banners");
  revalidatePath("/");
  return { message: id ? "Banner actualizado." : "Banner agregado." };
}

export async function deleteBanner(id: number) {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from("banners").delete().eq("id", id).select("image").single();
  if (data?.image && !data.image.startsWith("/")) await supabase.storage.from("banners").remove([data.image]);
  revalidatePath("/admin/banners");
  revalidatePath("/");
}

// ------------------------------------------------------------------ importar catálogo (CSV)

// Una fila por variante; las filas con el mismo nombre (slug) forman un producto.
const CatalogRow = z.object({
  nombre: z.string().min(1, "falta el nombre").max(120),
  descripcion: z.string().max(5000).default(""),
  categoria: z.string().min(1, "falta la categoría"),
  mascota: z.string().transform((s) => s.toLowerCase() || "ambos").pipe(z.enum(["perro", "gato", "ambos"], "mascota debe ser perro, gato o ambos")),
  // Pesos chilenos: "$14.990", "14990" o "14 990"; el punto es separador de miles, no decimal.
  precio: z.string().transform((s) => Number(s.replace(/[$.\s]/g, ""))).pipe(z.number("precio inválido").int("precio en pesos, sin decimales").min(0)),
  talla: z.string().transform((s) => (s.toUpperCase() === "XXXL" ? "GOLDEN" : s.toUpperCase())).pipe(z.enum(SIZES, `talla debe ser ${SIZES.join(", ")}`)),
  color: z.string().max(40).default(""),
  sku: z.string().max(60).default(""),
  stock: z.string().transform((s) => Number(s || 0)).pipe(z.number("stock inválido").int().min(0)),
  activo: z.string().transform((s) => !["no", "0", "false"].includes(s.toLowerCase())).default(true),
});

export type ImportResult = { error?: string; errors?: string[]; message?: string };

/**
 * Crea o actualiza productos (por slug) y sus variantes (por talla+color) desde el texto de un CSV.
 * Si alguna fila tiene errores no se escribe nada. No borra productos ni variantes que no vengan en el archivo.
 */
export async function importCatalog(csv: string): Promise<ImportResult> {
  await requireAdmin();
  const rows = parseCsv(csv);
  if (rows.length === 0) return { error: "El archivo está vacío o no tiene cabecera." };
  if (rows.length > 2000) return { error: "Máximo 2000 filas por archivo." };

  const supabase = await createClient();
  const { data: cats } = await supabase.from("categories").select("id, slug, name");
  const catId = new Map<string, number>();
  for (const c of cats ?? []) { catId.set(c.slug, c.id); catId.set(slugify(c.name), c.id); }

  const errors: string[] = [];
  const products = new Map<string, { row: z.output<typeof CatalogRow>; variants: z.output<typeof CatalogRow>[] }>();
  rows.forEach((raw, i) => {
    const line = i + 2; // +1 cabecera, +1 base 1
    const parsed = CatalogRow.safeParse(raw);
    if (!parsed.success) return void errors.push(`Fila ${line}: ${parsed.error.issues.map((x) => x.message).join("; ")}`);
    const r = parsed.data;
    if (!catId.has(slugify(r.categoria))) return void errors.push(`Fila ${line}: la categoría "${r.categoria}" no existe`);
    const slug = slugify(r.nombre);
    const p = products.get(slug) ?? { row: r, variants: [] };
    if (p.variants.some((v) => v.talla === r.talla && v.color.toLowerCase() === r.color.toLowerCase())) {
      return void errors.push(`Fila ${line}: talla ${r.talla} / color "${r.color}" repetida para "${r.nombre}"`);
    }
    p.variants.push(r);
    products.set(slug, p);
  });
  if (errors.length) return { error: "No se importó nada: corrige el archivo.", errors: errors.slice(0, 50) };

  // La primera fila de cada producto define nombre, descripción, categoría, mascota, precio y visibilidad.
  const { data: saved, error } = await supabase.from("products").upsert(
    [...products].map(([slug, { row: r }]) => ({
      slug, name: r.nombre, description: r.descripcion, category_id: catId.get(slugify(r.categoria))!,
      pet: r.mascota, price: r.precio, active: r.activo, updated_at: new Date().toISOString(),
    })), { onConflict: "slug" }).select("id, slug");
  if (error || !saved) return { error: error?.message ?? "No se pudieron guardar los productos." };

  const idBySlug = new Map(saved.map((p) => [p.slug, p.id]));
  const { error: vError } = await supabase.from("product_variants").upsert(
    [...products].flatMap(([slug, { variants }]) => variants.map((v) => ({
      product_id: idBySlug.get(slug)!, size: v.talla, color: v.color, sku: v.sku || null, stock: v.stock,
    }))), { onConflict: "product_id,size,color" });
  if (vError) {
    return { error: vError.code === "23505" ? "Hay un SKU repetido con otro producto." : vError.message };
  }

  revalidatePath("/admin/productos");
  const variantCount = [...products.values()].reduce((n, p) => n + p.variants.length, 0);
  return { message: `Listo: ${products.size} productos y ${variantCount} variantes importados.` };
}
