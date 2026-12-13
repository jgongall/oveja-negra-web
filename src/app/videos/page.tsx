import type { Metadata } from "next";
import { Suspense } from "react";
import { Icon } from "@/components/Icon";
import { VideoPlayer } from "@/components/VideoPlayer";
import { INSTAGRAM_URL, INSTAGRAM_USER } from "@/lib/contact";
import { createClient } from "@/lib/supabase/server";
import type { Video } from "@/lib/types";

export const metadata: Metadata = {
  title: "Videos",
  description: "Nuestros perritos luciendo la ropa de OvejaNegraDogyStyle, hecha a mano en Chile.",
};

async function VideoGrid() {
  const supabase = await createClient();
  const { data } = await supabase.from("videos").select("id, title, instagram_code, video_path")
    .eq("active", true).order("position").order("created_at", { ascending: false });
  const videos = (data ?? []) as Pick<Video, "id" | "title" | "instagram_code" | "video_path">[];

  if (videos.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border-2 border-dashed border-cafe/40 p-10 text-center">
        <Icon name="huella" size={48} />
        <p className="font-bold text-cafe">Pronto subiremos nuestros videos.</p>
        <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="adm-btn">Míralos en Instagram</a>
      </div>
    );
  }
  return (
    <ul className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3">
      {videos.map((v, i) => (
        <li key={v.id} className="aparece flex flex-col overflow-hidden rounded-3xl border-2 border-cafe bg-white shadow-[0_4px_0_var(--color-cafe)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_8px_0_var(--color-cafe)]">
          <VideoPlayer video={v} eager={i < 3} />
          {v.title && <p className="border-t-2 border-cafe px-4 py-3 font-extrabold text-cafe">{v.title}</p>}
        </li>
      ))}
    </ul>
  );
}

export default function VideosPage() {
  return (
    <div className="flex flex-col gap-10">
      <section className="patron-huellas relative left-1/2 -mt-8 w-screen -translate-x-1/2 border-b-4 border-cafe">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 px-4 py-14 text-center">
          <span className="rounded-full border-2 border-cafe bg-rosa px-4 py-1 text-xs font-extrabold tracking-widest text-cafe uppercase">Videos</span>
          <h1 className="font-script text-5xl font-bold text-cafe sm:text-6xl">Perritos con estilo</h1>
          <p className="font-bold text-cafe-oscuro/80">Así lucen nuestras prendas hechas a mano con amor 💕</p>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"
            className="menea mt-2 inline-flex items-center gap-2 rounded-full border-2 border-cafe bg-white px-5 py-2 text-sm font-extrabold text-cafe shadow-[0_3px_0_var(--color-cafe)] transition hover:bg-rosa-claro">
            <Icon name="instagram" size={18} /> {INSTAGRAM_USER}
          </a>
        </div>
      </section>
      <Suspense fallback={
        <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3" aria-label="Cargando videos…">
          {[0, 1, 2].map((n) => <div key={n} className="aspect-[9/16] animate-pulse rounded-3xl bg-oliva-claro" />)}
        </div>
      }>
        <VideoGrid />
      </Suspense>
    </div>
  );
}
