import type { Metadata } from "next";
import { Suspense } from "react";
import { VideoPlayer } from "@/components/VideoPlayer";
import { createClient } from "@/lib/supabase/server";
import type { Video } from "@/lib/types";
import { deleteVideo } from "../actions";
import { ConfirmDelete } from "../ConfirmDelete";
import { VideoForm } from "./VideoForm";

export const metadata: Metadata = { title: "Videos" };

async function Videos() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("videos").select("*")
    .order("position").order("created_at", { ascending: false });
  if (error) return <p role="alert" className="adm-err">No se pudieron cargar los videos: {error.message}</p>;
  const videos = (data ?? []) as Video[];
  if (videos.length === 0) return <p className="adm-card text-center text-cafe/70">Aún no hay videos. Agrega el primero arriba.</p>;

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {videos.map((v) => (
        <li key={v.id} className="adm-card flex flex-col gap-3 overflow-hidden p-0 sm:p-0">
          <div className="relative">
            <VideoPlayer video={v} />
            <span className={`adm-badge absolute top-2 left-2 ${v.active ? "bg-oliva-claro text-oliva-oscuro" : "bg-cafe text-white"}`}>
              {v.active ? "Visible" : "Oculto"}
            </span>
            <span className="adm-badge absolute top-2 right-2 bg-rosa text-cafe">{v.video_path ? "Archivo" : "Instagram"}</span>
          </div>
          <div className="flex flex-col gap-2 px-4 pb-4">
            <p className="font-extrabold text-cafe">{v.title || <span className="text-cafe/50">Sin título</span>}
              <span className="ml-2 text-xs font-normal text-cafe/60">orden {v.position}</span></p>
            {/* <details> abre la edición en el lugar, sin estado ni JavaScript extra. */}
            <details className="group rounded-xl bg-crema">
              <summary className="adm-btn-sec w-full cursor-pointer list-none">
                <span className="group-open:hidden">Editar</span><span className="hidden group-open:inline">Cerrar edición</span>
              </summary>
              <div className="p-3"><VideoForm video={v} /></div>
            </details>
            <ConfirmDelete action={deleteVideo.bind(null, v.id)} label="Eliminar video"
              title={`¿Eliminar ${v.title ? `«${v.title}»` : "este video"}?`}
              detail={v.video_path ? "Se borrará también el archivo subido. Esta acción no se puede deshacer." : "Dejará de mostrarse en la página Videos. Esta acción no se puede deshacer."} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function AdminVideosPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="adm-h1">Videos</h1>
      <section className="adm-card flex max-w-2xl flex-col gap-3">
        <h2 className="font-extrabold text-cafe">Agregar video</h2>
        <p className="text-sm text-cafe/70">
          Pega el enlace de un reel (en Instagram: <em>⋯ → Copiar enlace</em>) o sube el archivo del video.
          Se muestran en la página <a href="/videos" className="font-bold underline">Videos</a> según el orden (menor primero).
        </p>
        <VideoForm />
      </section>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-oliva-claro" aria-label="Cargando…" />}>
        <Videos />
      </Suspense>
    </div>
  );
}
