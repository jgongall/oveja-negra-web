"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Icon } from "./Icon";

const KEY = "bienvenida-cerrada";
const REPEAT_MS = 7 * 24 * 60 * 60 * 1000; // si la cierran, no se vuelve a mostrar en 7 días
const PERKS = ["Sigue tus pedidos", "Compra más rápido con tu dirección guardada", "Sube de rango: básico, habitual y súper"];

/** Ventana de bienvenida que invita a crear cuenta. Se monta sólo si no hay sesión (ver JoinBanner en la portada). */
export function WelcomePopup() {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (Date.now() - Number(localStorage.getItem(KEY) ?? 0) < REPEAT_MS) return;
    const t = setTimeout(() => ref.current?.showModal(), 1500);
    return () => clearTimeout(t);
  }, []);

  // Cualquier cierre (botón, ✕, Esc o clic fuera) dispara "close" y queda recordado.
  const remember = () => localStorage.setItem(KEY, String(Date.now()));
  const close = () => ref.current?.close();

  return (
    <dialog ref={ref} aria-labelledby="bienvenida-titulo" onClose={remember}
      onClick={(e) => e.target === ref.current && close()}
      className="confirmar m-auto w-[min(92vw,30rem)] overflow-hidden rounded-3xl border-2 border-cafe bg-white p-0 text-white shadow-[0_6px_0_var(--color-cafe)] backdrop:bg-cafe-oscuro/50 backdrop:backdrop-blur-sm">
      <div className="patron-huellas-oliva relative flex flex-col gap-5 p-7 sm:p-8">
        <button type="button" onClick={close} aria-label="Cerrar"
          className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border-2 border-cafe bg-white text-lg font-extrabold text-cafe transition hover:bg-rosa-claro">
          ✕
        </button>
        <div>
          <p className="font-script text-4xl font-bold">¡Únete a la manada!</p>
          <h2 id="bienvenida-titulo" className="mt-1 text-2xl font-extrabold">Crea tu cuenta gratis</h2>
        </div>
        <ul className="flex flex-col gap-2 text-sm font-bold">
          {PERKS.map((t) => (
            <li key={t} className="flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-cafe bg-rosa"><Icon name="huella" size={14} /></span>
              {t}
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-3">
          <Link href="/cuenta?modo=registro" onClick={close}
            className="rounded-full border-2 border-cafe bg-rosa px-8 py-3 text-center font-extrabold text-cafe shadow-[0_4px_0_var(--color-cafe)] transition hover:-translate-y-0.5">
            Crear mi cuenta
          </Link>
          <div className="flex items-center justify-between gap-3 text-sm font-bold">
            <Link href="/cuenta" onClick={close} className="underline underline-offset-4">Ya tengo cuenta: ingresar</Link>
            <button type="button" onClick={close} autoFocus className="rounded-full px-3 py-1 text-white/90 transition hover:bg-white/15">
              Ahora no
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
