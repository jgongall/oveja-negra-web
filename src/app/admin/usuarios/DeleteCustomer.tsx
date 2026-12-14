"use client";

import { useId, useRef, useState, useTransition } from "react";
import { deleteCustomer } from "../actions";

/** "Eliminar cuenta": exige escribir el correo de la cuenta (el servidor lo vuelve a comparar). */
export function DeleteCustomer({ userId, email, name }: { userId: string; email: string; name: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [typed, setTyped] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const matches = typed.trim().toLowerCase() === email.toLowerCase();

  const open = () => { setTyped(""); setError(""); ref.current?.showModal(); };
  const close = () => !pending && ref.current?.close();

  function remove(e: React.FormEvent) {
    e.preventDefault();
    if (!matches) return;
    start(async () => {
      const r = await deleteCustomer(userId, typed.trim());
      if (r.error) return setError(r.error);
      ref.current?.close(); // la fila desaparece al recargar la lista (revalidatePath)
    });
  }

  return (
    <>
      <button type="button" onClick={open} className="adm-btn-danger text-xs">Eliminar</button>
      <dialog ref={ref} aria-labelledby={`${id}-t`} onClick={(e) => e.target === ref.current && close()}
        className="confirmar m-auto w-[min(92vw,28rem)] rounded-3xl border-2 border-cafe bg-white p-0 text-left text-cafe-oscuro shadow-[0_6px_0_var(--color-cafe)] backdrop:bg-cafe-oscuro/50 backdrop:backdrop-blur-sm">
        <form onSubmit={remove} className="flex flex-col gap-4 p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-red-300 bg-red-50 text-xl" aria-hidden>⚠️</span>
            <h2 id={`${id}-t`} className="text-lg font-extrabold text-cafe">¿Eliminar la cuenta de {name || email}?</h2>
          </div>
          <ul className="list-disc pl-5 text-sm text-cafe/80">
            <li>Se borran su perfil, sus puntos y su foto. <strong>No se puede deshacer.</strong></li>
            <li>Sus pedidos se conservan en el historial, sin cuenta asociada.</li>
          </ul>
          <label className="flex flex-col gap-1.5 text-sm font-bold text-cafe">
            <span>Para confirmar, escribe su correo: <span className="font-mono font-normal break-all select-none">{email}</span></span>
            <input value={typed} onChange={(e) => { setTyped(e.target.value); setError(""); }} type="email" autoComplete="off"
              autoFocus spellCheck={false} aria-describedby={`${id}-h`} className="adm-input font-normal" />
            <span id={`${id}-h`} className={`text-xs font-normal ${typed && !matches ? "text-red-700" : "text-cafe/60"}`}>
              {typed && !matches ? "El correo no coincide." : "El botón se activa cuando el correo coincide."}
            </span>
          </label>
          {error && <p role="alert" className="adm-err">{error}</p>}
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <button type="button" onClick={close} disabled={pending} className="adm-btn-sec flex-1">Cancelar</button>
            <button disabled={!matches || pending}
              className="flex-1 rounded-full border-2 border-red-700 bg-red-600 px-5 py-2 text-sm font-bold text-white transition enabled:hover:bg-red-700 enabled:active:scale-95 disabled:cursor-not-allowed disabled:opacity-40">
              {pending ? "Eliminando…" : "Eliminar cuenta"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
