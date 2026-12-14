import { imageKind } from "@/lib/image-signature";

export type CleanImage = { blob: Blob; ext: "jpg" | "webp"; type: "image/jpeg" | "image/webp" };

/**
 * Sólo navegador. Verifica la firma real (JPEG, PNG o WebP) y vuelve a dibujar la imagen en un canvas: el archivo
 * nuevo contiene sólo píxeles, así que se descartan EXIF/GPS, datos ocultos o pegados al final y archivos "políglotas".
 * JPEG sale como JPEG; PNG y WebP salen como WebP (conserva la transparencia). `square` recorta al centro.
 */
export async function cleanImage(file: File, maxSide: number, square = false): Promise<CleanImage> {
  const kind = imageKind(new Uint8Array(await file.slice(0, 16).arrayBuffer()));
  if (!kind) throw new Error("Sube una imagen JPG, PNG o WebP.");
  // imageOrientation: respeta la rotación de las fotos de celular antes de descartar el EXIF.
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new Error("La imagen está dañada o no se puede leer.");
  });
  const sw = square ? Math.min(bmp.width, bmp.height) : bmp.width;
  const sh = square ? sw : bmp.height;
  const scale = Math.min(1, maxSide / Math.max(sw, sh));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(sw * scale);
  canvas.height = Math.round(sh * scale);
  canvas.getContext("2d")!.drawImage(bmp, (bmp.width - sw) / 2, (bmp.height - sh) / 2, sw, sh, 0, 0, canvas.width, canvas.height);
  bmp.close();
  const out = kind === "jpg" ? { ext: "jpg" as const, type: "image/jpeg" as const } : { ext: "webp" as const, type: "image/webp" as const };
  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, out.type, 0.88));
  if (!blob) throw new Error("No se pudo procesar la imagen.");
  return { blob, ...out };
}
