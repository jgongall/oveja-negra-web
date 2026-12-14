"use client";

import { useActionState } from "react";
import { cleanImage } from "@/lib/clean-image";
import { uploadImage, type AdminState } from "../../actions";

export function UploadImage({ productId }: { productId: number }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(async (_, form) => {
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) return { error: "Elige una foto." };
    // Verifica la firma y redibuja la foto (máx. 1600 px): descarta EXIF/GPS y contenido oculto, y queda bajo 5 MB.
    // El servidor vuelve a revisar la firma: esta limpieza es para la calidad, no la única defensa.
    const img = await cleanImage(file, 1600).catch((e: Error) => e);
    if (img instanceof Error) return { error: img.message };
    form.set("file", new File([img.blob], `foto.${img.ext}`, { type: img.type }));
    return uploadImage(productId, form);
  }, {});
  return (
    <form action={action} className="flex flex-wrap items-center gap-2 rounded-xl bg-crema p-3">
      <input className="adm-file" name="file" type="file" accept="image/jpeg,image/png,image/webp" required />
      <input name="alt" placeholder="Descripción (accesibilidad)" className="adm-input py-1.5" />
      <button disabled={pending} className="adm-btn-sec">{pending ? "Subiendo…" : "Subir foto"}</button>
      {state.error && <p role="alert" className="adm-err w-full">{state.error}</p>}
    </form>
  );
}
