"use client";

import { useEffect, useState } from "react";

/** Botón flotante "Volver arriba": aparece al bajar más de una pantalla (sólo pasa en páginas largas). */
export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <button type="button" onClick={toTop} aria-label="Volver arriba" tabIndex={show ? 0 : -1} aria-hidden={!show}
      className={`group fixed right-4 bottom-4 z-40 flex h-12 w-12 items-center justify-center rounded-full border-2 border-cafe bg-rosa text-xl font-extrabold text-cafe shadow-[0_3px_0_var(--color-cafe)] transition duration-300 hover:-translate-y-1 hover:bg-rosa-claro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cafe sm:right-6 sm:bottom-6 ${show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"}`}>
      <span aria-hidden>↑</span>
      {/* Tooltip: al pasar el mouse o enfocar con teclado. */}
      <span role="tooltip"
        className="pointer-events-none absolute right-full mr-3 rounded-full bg-cafe-oscuro px-3 py-1 text-xs font-bold whitespace-nowrap text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
        Volver arriba
      </span>
    </button>
  );
}
