import { videoUrl } from "@/lib/format";
import type { Video } from "@/lib/types";

/** Video subido (vertical 9:16) o reel de Instagram embebido y recortado al video (4:5). */
export function VideoPlayer({ video, eager }: { video: Pick<Video, "title" | "instagram_code" | "video_path">; eager?: boolean }) {
  const title = video.title || "Video de OvejaNegraDogyStyle";
  if (video.video_path) {
    return (
      <div className="relative aspect-[9/16] w-full overflow-hidden bg-cafe-oscuro">
        <video src={videoUrl(video.video_path)} controls playsInline preload={eager ? "metadata" : "none"}
          className="absolute inset-0 h-full w-full object-cover" aria-label={title} />
      </div>
    );
  }
  // Instagram no permite ocultar su interfaz: se recorta el iframe para dejar visible sólo el video (4:5).
  // shortcut: depende del alto del encabezado del embed de Instagram (~54 px); si cambia su diseño, ajustar el top.
  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden bg-cafe-oscuro">
      {/* El código ya está validado (sólo letras, números, _ y -), así que la URL no se puede manipular. */}
      <iframe src={`https://www.instagram.com/reel/${video.instagram_code}/embed/`} title={title}
        loading="lazy" scrolling="no" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen
        className="absolute inset-x-0 -top-[55px] h-[calc(100%+400px)] w-full border-0" />
    </div>
  );
}
