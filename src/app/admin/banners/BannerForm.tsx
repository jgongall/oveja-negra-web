"use client";

import { useActionState, useId, useRef, useState } from "react";
import { cleanImage } from "@/lib/clean-image";
import { createClient } from "@/lib/supabase/client";
import { SlideCard } from "@/components/HeroCarousel";
import type { Banner } from "@/lib/types";
import { saveBanner, type AdminState } from "../actions";

const BG_LABEL = { rosa: "Rosa", oliva: "Oliva", crema: "Crema" } as const;
const PAGES = [["/tienda", "Tienda"], ["/tienda?categoria=novedades", "Novedades"], ["/tallas", "Tallas"],
  ["/videos", "Videos"], ["/contacto", "Contáctanos"], ["/cuenta?modo=registro", "Crear cuenta"]];

const empty = { badge: "", title: "", text: "", alt: "", href: "/tienda", cta: "Ir a la tienda", bg: "rosa" as Banner["bg"] };

/** Alta (sin `banner`) o edición de una diapositiva, con vista previa en vivo. La imagen va directo a Storage. */
export function BannerForm({ banner }: { banner?: Banner }) {
  const formRef = useRef<HTMLFormElement>(null);
  const listId = useId();
  const [v, setV] = useState(banner ?? { ...empty, image: "", position: 0, active: true, id: 0 });
  const [preview, setPreview] = useState<string | null>(null); // imagen elegida aún sin subir
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setV({ ...v, [k]: e.target.value });

  const [state, action, pending] = useActionState<AdminState, FormData>(async (_, form) => {
    const file = form.get("file");
    form.delete("file");
    if (file instanceof File && file.size > 0) {
      if (file.size > 15 * 1024 * 1024) return { error: "La imagen supera 15 MB." };
      // Verifica la firma y redibuja la imagen (máx. 1200 px): descarta EXIF/GPS y cualquier contenido oculto.
      const img = await cleanImage(file, 1200).catch((e: Error) => e);
      if (img instanceof Error) return { error: img.message };
      const path = `${crypto.randomUUID()}.${img.ext}`;
      const { error } = await createClient().storage.from("banners").upload(path, img.blob, { contentType: img.type });
      if (error) return { error: `No se pudo subir la imagen: ${error.message}` };
      form.set("image", path);
    }
    const result = await saveBanner(banner?.id ?? null, form);
    if (!result.error && !banner) {
      formRef.current?.reset();
      setV({ ...empty, image: "", position: 0, active: true, id: 0 });
      setPreview(null);
    }
    return result;
  }, {});

  const input = "adm-input w-full font-normal";
  const label = "flex flex-col gap-1 text-sm font-bold text-cafe";

  return (
    <div className="flex flex-col gap-5">
      {/* Vista previa: el mismo componente que usa el carrusel de la portada. */}
      <figure className="flex flex-col gap-2">
        <figcaption className="text-xs font-extrabold tracking-widest text-cafe/60 uppercase">Vista previa · así se verá en la portada</figcaption>
        <div className="patron-huellas-oliva overflow-hidden rounded-3xl border-2 border-cafe p-3 sm:p-5">
          <SlideCard slide={v} src={preview ?? undefined} preview />
        </div>
      </figure>

      <form ref={formRef} action={action} className="grid gap-3 sm:grid-cols-2">
        <label className={`${label} sm:col-span-2`}>Título
          <input name="title" value={v.title} onChange={set("title")} required maxLength={90} placeholder="Ej. Abrigaditos y regalones" className={input} />
        </label>
        <label className={`${label} sm:col-span-2`}>Texto <span className="font-normal text-cafe/50">(opcional)</span>
          <textarea name="text" value={v.text} onChange={set("text")} maxLength={200} rows={2} className={input} />
        </label>
        <label className={label}>Etiqueta <span className="font-normal text-cafe/50">(opcional, sobre el título)</span>
          <input name="badge" value={v.badge} onChange={set("badge")} maxLength={60} placeholder="Ej. Nueva colección" className={input} />
        </label>
        <label className={label}>Color de fondo
          <select name="bg" value={v.bg} onChange={set("bg")} className={input}>
            {Object.entries(BG_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </label>
        <label className={label}>Texto del botón
          <input name="cta" value={v.cta} onChange={set("cta")} required maxLength={30} className={input} />
        </label>
        <label className={label}>El botón lleva a
          <input name="href" value={v.href} onChange={set("href")} required list={listId} placeholder="/tienda" className={input} />
          <datalist id={listId}>{PAGES.map(([h, l]) => <option key={h} value={h}>{l}</option>)}</datalist>
        </label>
        <label className={`${label} sm:col-span-2`}>
          {v.image ? "Reemplazar imagen" : "Imagen"} <span className="font-normal text-cafe/50">(JPG, PNG o WebP; se optimiza al subirla)</span>
          <input name="file" type="file" accept="image/jpeg,image/png,image/webp" required={!v.image}
            onChange={(e) => { const f = e.target.files?.[0]; setPreview(f ? URL.createObjectURL(f) : null); }}
            className="adm-file font-normal" />
        </label>
        <label className={label}>Descripción de la imagen <span className="font-normal text-cafe/50">(accesibilidad)</span>
          <input name="alt" value={v.alt} onChange={set("alt")} maxLength={120} placeholder="Ej. Gato con suéter rosa" className={input} />
        </label>
        <div className="flex items-end gap-4">
          <label className={label}>Orden
            <input name="position" type="number" defaultValue={v.position} className="adm-input w-20 font-normal" />
          </label>
          <label className="flex items-center gap-2 pb-2.5 text-sm font-bold text-cafe">
            <input type="checkbox" name="active" defaultChecked={v.active} className="h-4 w-4 accent-oliva" /> Visible
          </label>
        </div>
        {state.error && <p role="alert" className="adm-err sm:col-span-2">{state.error}</p>}
        {state.message && !pending && <p role="status" className="adm-ok sm:col-span-2">{state.message}</p>}
        <button disabled={pending} className="adm-btn self-start sm:col-span-2 sm:justify-self-start">
          {pending ? "Guardando…" : banner ? "Guardar cambios" : "Agregar banner"}
        </button>
      </form>
    </div>
  );
}
