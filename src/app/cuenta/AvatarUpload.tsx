"use client";

import { useRef, useState, useTransition } from "react";
import { cleanImage } from "@/lib/clean-image";
import { createClient } from "@/lib/supabase/client";
import { setAvatar } from "./actions";

/** Foto de perfil con botón para cambiarla. Sin foto, muestra la inicial del nombre. */
export function AvatarUpload({ userId, url, initial }: { userId: string; url: string | null; initial: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  function pick(file: File | undefined) {
    if (!file) return;
    setMsg(null);
    start(async () => {
      try {
        // Verifica la firma y redibuja la foto (recorte cuadrado 400×400): descarta EXIF/GPS y cualquier contenido oculto.
        const img = await cleanImage(file, 400, true);
        setPreview(URL.createObjectURL(img.blob));
        const path = `${userId}/${crypto.randomUUID()}.${img.ext}`;
        const { error } = await createClient().storage.from("avatares").upload(path, img.blob, { contentType: img.type });
        if (error) throw new Error(error.message);
        const r = await setAvatar(path);
        setMsg(r.error ? { ok: false, text: r.error } : { ok: true, text: r.message ?? "" });
      } catch (e) {
        setPreview(null);
        setMsg({ ok: false, text: e instanceof Error && e.message.startsWith("Sube") ? e.message : "No pudimos usar esa imagen. Prueba con una foto JPG, PNG o WebP." });
      }
      if (input.current) input.current.value = "";
    });
  }

  const src = preview ?? url;
  return (
    <div className="flex flex-col items-center gap-1">
      <button type="button" onClick={() => input.current?.click()} disabled={pending} aria-label="Cambiar foto de perfil"
        className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-cafe bg-rosa shadow-[0_3px_0_var(--color-cafe)] transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cafe">
        {src
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={src} alt="" className="h-full w-full object-cover" />
          : <span className="flex h-full w-full items-center justify-center font-script text-4xl font-bold text-cafe" aria-hidden>{initial}</span>}
        {/* Al pasar el mouse (y siempre mientras sube) se ve la acción. */}
        <span className={`absolute inset-0 flex items-center justify-center bg-cafe-oscuro/55 text-xs font-extrabold text-white transition ${pending ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"}`}>
          {pending ? "Subiendo…" : "📷 Cambiar"}
        </span>
      </button>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => pick(e.target.files?.[0])} />
      <span aria-live="polite" className={`max-w-40 text-center text-xs font-bold ${msg?.ok ? "text-oliva-oscuro" : "text-red-700"}`}>
        {msg?.text}
      </span>
    </div>
  );
}
