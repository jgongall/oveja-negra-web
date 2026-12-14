"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import type { Profile } from "@/lib/types";
import { updateProfile, type FormState } from "./actions";
import { ProfileFields } from "./ProfileFields";

const LABELS = {
  full_name: "Nombre completo", phone: "Teléfono", age: "Edad", address: "Dirección",
  delivery_notes: "Indicaciones de reparto", city: "Comuna o ciudad", region: "Región",
} as const;
type Key = keyof typeof LABELS;
const KEYS = Object.keys(LABELS) as Key[];

const valueOf = (p: Profile | null, k: Key) => String(p?.[k] ?? "").trim();

/**
 * "Mis datos": se muestran en modo lectura; "Editar" abre el formulario y "Guardar" pide confirmar los cambios
 * en una ventana (antes → ahora) antes de enviarlos.
 */
export function ProfileForm({ profile }: { profile: Profile | null }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [editing, setEditing] = useState(false);
  const [changes, setChanges] = useState<{ k: Key; before: string; after: string }[]>([]);
  const [result, setResult] = useState<FormState>({});
  const [values, setValues] = useState<FormState["values"]>(); // lo escrito, si el servidor rechazó el guardado
  const [pending, start] = useTransition();

  // "Guardar": el navegador ya validó los campos obligatorios; se calcula qué cambió y se pide confirmar.
  function review(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const diff = KEYS.map((k) => ({ k, before: valueOf(profile, k), after: String(fd.get(k) ?? "").trim() }))
      .filter((c) => c.before !== c.after);
    setChanges(diff);
    setResult({});
    dialog.current?.showModal();
  }

  function confirm() {
    const fd = new FormData(formRef.current!);
    start(async () => {
      const r = await updateProfile({}, fd);
      setResult(r);
      if (r.error) return setValues(r.values);
      setValues(undefined);
      setEditing(false);
      router.refresh(); // trae los datos recién guardados para el modo lectura
    });
  }

  return (
    <>
      {editing ? (
        <form ref={formRef} onSubmit={review} className="flex flex-col gap-4">
          <ProfileFields profile={profile} values={values} />
          <div className="flex flex-wrap gap-3">
            <button className="adm-btn">Guardar cambios</button>
            <button type="button" onClick={() => { setEditing(false); setValues(undefined); }} className="adm-btn-sec">Cancelar</button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col gap-4">
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {KEYS.map((k) => (
              <div key={k} className={k === "address" || k === "delivery_notes" || k === "full_name" ? "sm:col-span-2" : ""}>
                <dt className="text-xs font-bold tracking-wide text-cafe/60 uppercase">{LABELS[k]}</dt>
                <dd className="font-bold whitespace-pre-line text-cafe-oscuro">
                  {valueOf(profile, k) || <span className="font-normal text-cafe/40">Sin completar</span>}
                </dd>
              </div>
            ))}
          </dl>
          <button type="button" onClick={() => { setResult({}); setEditing(true); }} className="adm-btn self-start">✏️ Editar mis datos</button>
        </div>
      )}

      <dialog ref={dialog} aria-labelledby="confirmar-datos" onClick={(e) => e.target === dialog.current && !pending && dialog.current?.close()}
        className="confirmar m-auto w-[min(92vw,30rem)] rounded-3xl border-2 border-cafe bg-white p-0 text-cafe-oscuro shadow-[0_6px_0_var(--color-cafe)] backdrop:bg-cafe-oscuro/50 backdrop:backdrop-blur-sm">
        <div className="flex flex-col gap-4 p-6">
          {result.message ? (
            <div role="status" className="flex flex-col items-center gap-3 py-2 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-cafe bg-oliva-claro text-2xl" aria-hidden>✓</span>
              <h2 id="confirmar-datos" className="text-lg font-extrabold text-cafe">¡Cambios guardados!</h2>
              <p className="text-sm text-cafe/70">Tus datos quedaron actualizados.</p>
              <button type="button" autoFocus onClick={() => dialog.current?.close()} className="adm-btn mt-1">Listo</button>
            </div>
          ) : changes.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-2 text-center">
              <h2 id="confirmar-datos" className="text-lg font-extrabold text-cafe">No hay cambios</h2>
              <p className="text-sm text-cafe/70">No modificaste ningún dato.</p>
              <button type="button" autoFocus onClick={() => dialog.current?.close()} className="adm-btn-sec">Volver</button>
            </div>
          ) : (
            <>
              <h2 id="confirmar-datos" className="text-lg font-extrabold text-cafe">¿Confirmas estos cambios?</h2>
              <ul className="flex flex-col gap-2">
                {changes.map((c) => (
                  <li key={c.k} className="rounded-xl bg-crema px-3 py-2 text-sm">
                    <p className="font-bold text-cafe">{LABELS[c.k]}</p>
                    <p className="break-words">
                      <span className="text-cafe/50 line-through">{c.before || "vacío"}</span>
                      <span aria-hidden> → </span><span className="sr-only"> cambia a </span>
                      <strong className="text-oliva-oscuro">{c.after || "vacío"}</strong>
                    </p>
                  </li>
                ))}
              </ul>
              {result.error && <p role="alert" className="adm-err">{result.error}</p>}
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <button type="button" autoFocus onClick={() => dialog.current?.close()} disabled={pending} className="adm-btn-sec flex-1">Seguir editando</button>
                <button type="button" onClick={confirm} disabled={pending} className="adm-btn flex-1">{pending ? "Guardando…" : "Sí, guardar"}</button>
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
