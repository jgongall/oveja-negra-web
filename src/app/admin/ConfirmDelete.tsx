"use client";

import { useId, useRef, useTransition } from "react";

/** Botón "Eliminar" que pide confirmación en una ventana modal antes de ejecutar `action`. */
export function ConfirmDelete({ action, label, title, detail }: {
  action: () => Promise<void>; label: string; title: string; detail?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [pending, start] = useTransition();
  const titleId = useId();
  const close = () => ref.current?.close();

  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} className="adm-btn-danger">{label}</button>
      <dialog ref={ref} aria-labelledby={titleId}
        onClick={(e) => e.target === ref.current && !pending && close()} // clic fuera de la tarjeta = cancelar
        className="confirmar m-auto w-[min(92vw,26rem)] rounded-3xl border-2 border-cafe bg-white p-0 text-cafe-oscuro shadow-[0_6px_0_var(--color-cafe)] backdrop:bg-cafe-oscuro/50 backdrop:backdrop-blur-sm">
        <div className="flex flex-col items-center gap-3 p-6 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-red-300 bg-red-50 text-2xl" aria-hidden>🗑️</span>
          <h2 id={titleId} className="text-lg font-extrabold text-cafe">{title}</h2>
          {detail && <p className="text-sm text-cafe/70">{detail}</p>}
          <div className="mt-2 flex w-full flex-col-reverse gap-2 sm:flex-row">
            <button type="button" autoFocus onClick={close} disabled={pending} className="adm-btn-sec flex-1">Cancelar</button>
            <button type="button" disabled={pending}
              onClick={() => start(async () => { await action(); close(); })}
              className="flex-1 rounded-full border-2 border-red-700 bg-red-600 px-5 py-2 text-sm font-bold text-white transition hover:bg-red-700 active:scale-95 disabled:cursor-wait disabled:opacity-60">
              {pending ? "Eliminando…" : "Sí, eliminar"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
