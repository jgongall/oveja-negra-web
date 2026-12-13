"use client";

import { useActionState, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Video } from "@/lib/types";
import { saveVideo, type AdminState } from "../actions";

const TYPES: Record<string, string> = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" };
const MAX_MB = 50;

/** Alta (sin `video`) o edición de un video. El archivo va directo del navegador a Storage. */
export function VideoForm({ video, onDone }: { video?: Video; onDone?: () => void }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [state, action, pending] = useActionState<AdminState, FormData>(async (_, form) => {
    const file = form.get("file");
    form.delete("file");
    if (file instanceof File && file.size > 0) {
      if (!TYPES[file.type]) return { error: "Sube un video MP4, WebM o MOV." };
      if (file.size > MAX_MB * 1024 * 1024) return { error: `El video supera ${MAX_MB} MB.` };
      setProgress("Subiendo video…");
      const path = `${crypto.randomUUID()}.${TYPES[file.type]}`;
      const { error } = await createClient().storage.from("videos").upload(path, file, { contentType: file.type });
      setProgress(null);
      if (error) return { error: `No se pudo subir el video: ${error.message}` };
      form.set("video_path", path);
    }
    const result = await saveVideo(video?.id ?? null, form);
    if (!result.error) {
      if (!video) formRef.current?.reset();
      onDone?.();
    }
    return result;
  }, {});

  const url = video?.instagram_code ? `https://www.instagram.com/reel/${video.instagram_code}/` : "";
  return (
    <form ref={formRef} action={action} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm font-bold text-cafe">
        Título
        <input name="title" defaultValue={video?.title} maxLength={120} placeholder="Ej. Polar de invierno" className="adm-input font-normal" />
      </label>
      <label className="flex flex-col gap-1 text-sm font-bold text-cafe">
        Enlace del reel de Instagram
        <input name="instagram_url" type="url" defaultValue={url} placeholder="https://www.instagram.com/reel/…"
          className="adm-input font-normal" />
      </label>
      <div className="flex items-center gap-3 text-xs font-bold tracking-widest text-cafe/50 uppercase">
        <span className="h-px flex-1 bg-cafe/20" /> o <span className="h-px flex-1 bg-cafe/20" />
      </div>
      <label className="flex flex-col gap-1 text-sm font-bold text-cafe">
        {video?.video_path ? "Reemplazar archivo de video" : "Subir archivo de video"}
        <input name="file" type="file" accept="video/mp4,video/webm,video/quicktime" className="adm-file font-normal" />
        <span className="text-xs font-normal text-cafe/60">MP4, WebM o MOV, hasta {MAX_MB} MB. Si hay archivo, se muestra en lugar del reel.</span>
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm font-bold text-cafe">
          Orden <input name="position" type="number" defaultValue={video?.position ?? 0} className="adm-input w-20 py-1.5 font-normal" />
        </label>
        <label className="flex items-center gap-2 text-sm font-bold text-cafe">
          <input type="checkbox" name="active" defaultChecked={video?.active ?? true} className="h-4 w-4 accent-oliva" /> Visible
        </label>
      </div>
      {state.error && <p role="alert" className="adm-err">{state.error}</p>}
      {state.message && !pending && <p role="status" className="adm-ok">{state.message}</p>}
      <button disabled={pending} className="adm-btn self-start">
        {progress ?? (pending ? "Guardando…" : video ? "Guardar cambios" : "Agregar video")}
      </button>
    </form>
  );
}
