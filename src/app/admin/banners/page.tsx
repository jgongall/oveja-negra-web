import type { Metadata } from "next";
import { Suspense } from "react";
import { bannerImageUrl } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { BANNER_BG, type Banner } from "@/lib/types";
import { deleteBanner } from "../actions";
import { ConfirmDelete } from "../ConfirmDelete";
import { BannerForm } from "./BannerForm";

export const metadata: Metadata = { title: "Banner" };

async function Banners() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("banners").select("*").order("position").order("id");
  if (error) return <p role="alert" className="adm-err">No se pudieron cargar los banners: {error.message}</p>;
  const banners = (data ?? []) as Banner[];
  if (banners.length === 0) {
    return <p className="adm-card text-center text-cafe/70">No hay banners: la portada muestra los de siempre. Agrega uno arriba.</p>;
  }

  return (
    <ul className="flex flex-col gap-4">
      {banners.map((b) => (
        <li key={b.id} className="adm-card flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={bannerImageUrl(b.image)} alt="" className={`h-20 w-20 shrink-0 rounded-xl border-2 border-cafe object-contain p-1 ${BANNER_BG[b.bg]}`} />
            <div className="min-w-0 flex-1">
              <p className="font-extrabold text-cafe">{b.title}</p>
              <p className="truncate text-sm text-cafe/70">{b.text}</p>
              <p className="mt-1 text-xs text-cafe/60">Botón «{b.cta}» → {b.href} · orden {b.position}</p>
            </div>
            <span className={`adm-badge ${b.active ? "bg-oliva-claro text-oliva-oscuro" : "bg-cafe text-white"}`}>{b.active ? "Visible" : "Oculto"}</span>
          </div>
          <details className="group rounded-xl bg-crema">
            <summary className="adm-btn-sec w-full cursor-pointer list-none">
              <span className="group-open:hidden">Editar</span><span className="hidden group-open:inline">Cerrar edición</span>
            </summary>
            <div className="p-4"><BannerForm banner={b} /></div>
          </details>
          <ConfirmDelete action={deleteBanner.bind(null, b.id)} label="Eliminar banner" title={`¿Eliminar «${b.title}»?`}
            detail="Dejará de mostrarse en el carrusel de la portada. Esta acción no se puede deshacer." />
        </li>
      ))}
    </ul>
  );
}

export default function AdminBannersPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="adm-h1">Banner de la portada</h1>
      <section className="adm-card flex max-w-3xl flex-col gap-3">
        <h2 className="font-extrabold text-cafe">Agregar banner</h2>
        <p className="text-sm text-cafe/70">
          Cada banner es una diapositiva del carrusel de la portada. Se muestran según el orden (menor primero) y
          cambian solas cada 6 segundos. Los ocultos no se ven en la portada.
        </p>
        <BannerForm />
      </section>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-oliva-claro" aria-label="Cargando…" />}>
        <Banners />
      </Suspense>
    </div>
  );
}
