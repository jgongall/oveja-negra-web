"use client";

import { useActionState } from "react";
import { uploadImage, type AdminState } from "../../actions";

export function UploadImage({ productId }: { productId: number }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(
    (_, form) => uploadImage(productId, form), {});
  return (
    <form action={action} className="flex flex-wrap items-center gap-2 rounded-xl bg-crema p-3">
      <input className="adm-file" name="file" type="file" accept="image/jpeg,image/png,image/webp" required />
      <input name="alt" placeholder="Descripción (accesibilidad)" className="adm-input py-1.5" />
      <button disabled={pending} className="adm-btn-sec">{pending ? "Subiendo…" : "Subir foto"}</button>
      {state.error && <p role="alert" className="adm-err w-full">{state.error}</p>}
    </form>
  );
}
