import "server-only";
import type { createClient } from "@/lib/supabase/server";
import { imageKind } from "@/lib/image-signature";

/**
 * Las subidas directas del navegador a Storage se saltan el servidor: antes de guardar la ruta en la base, se revisa
 * la firma real del archivo subido. Si no es una imagen del tipo que dice su extensión, se borra y devuelve false.
 */
export async function verifyStoredImage(supabase: Awaited<ReturnType<typeof createClient>>, bucket: string, path: string) {
  const { data } = await supabase.storage.from(bucket).download(path);
  const kind = data ? imageKind(new Uint8Array(await data.slice(0, 16).arrayBuffer())) : null;
  const ext = path.split(".").pop();
  if (kind && kind === ext) return true;
  await supabase.storage.from(bucket).remove([path]);
  return false;
}
