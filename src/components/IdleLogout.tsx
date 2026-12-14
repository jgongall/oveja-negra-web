"use client";

import { useEffect } from "react";
import { signOut } from "@/app/cuenta/actions";

const IDLE_MS = 5 * 60 * 1000;
const KEY = "ultima-actividad"; // compartida entre pestañas: usar una pestaña mantiene viva la sesión en todas
const EVENTS = ["pointerdown", "pointermove", "keydown", "scroll", "touchstart"] as const;

/** Cierra la sesión y lleva al inicio tras 5 minutos sin actividad. Se monta sólo con sesión iniciada. */
export function IdleLogout() {
  useEffect(() => {
    let last = 0;
    const touch = () => {
      const now = Date.now();
      if (now - last > 5000) { last = now; localStorage.setItem(KEY, String(now)); } // sin escribir en cada movimiento
    };
    touch();
    EVENTS.forEach((e) => window.addEventListener(e, touch, { passive: true }));
    // El intervalo también detecta el regreso tras suspender el equipo (el tiempo real sigue corriendo).
    const id = setInterval(() => {
      if (Date.now() - Number(localStorage.getItem(KEY) ?? 0) > IDLE_MS) {
        clearInterval(id);
        localStorage.removeItem(KEY);
        void signOut(); // redirige a "/"
      }
    }, 15_000);
    return () => { clearInterval(id); EVENTS.forEach((e) => window.removeEventListener(e, touch)); };
  }, []);
  return null;
}
