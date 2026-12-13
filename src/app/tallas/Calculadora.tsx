"use client";

import Link from "next/link";
import { useState } from "react";
import { whatsappUrl } from "@/lib/contact";
import { recomendarTalla } from "@/lib/tallas";
import { sizeLabel } from "@/lib/types";

/** "¿Cuál es mi talla?": con el contorno de pecho recomienda la talla y compara cuello y espalda. */
export function Calculadora() {
  const [pecho, setPecho] = useState("");
  const [cuello, setCuello] = useState("");
  const [espalda, setEspalda] = useState("");
  const p = Number(pecho.replace(",", "."));
  const talla = p > 0 ? recomendarTalla(p) : undefined;

  const aviso = (valor: string, ref: number, parte: string) => {
    const n = Number(valor.replace(",", "."));
    if (!n || !talla) return null;
    if (n > ref) return `El ${parte} (${n} cm) es más grande que el de la talla ${sizeLabel(talla.talla)} (${ref} cm): te conviene la talla siguiente.`;
    return null;
  };
  const avisos = talla ? [aviso(cuello, talla.cuello, "cuello"), aviso(espalda, talla.espalda, "largo de espalda")].filter(Boolean) : [];

  const input = "w-full rounded-xl border-2 border-cafe/30 bg-white px-3.5 py-2.5 text-lg font-bold text-cafe-oscuro transition focus:border-cafe focus:ring-4 focus:ring-rosa/60 focus:outline-none";
  const campo = (label: string, num: string, value: string, set: (v: string) => void, opcional?: boolean) => (
    <label className="flex flex-col gap-1.5">
      <span className="flex items-center gap-2 text-sm font-bold text-cafe">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-cafe text-xs text-white">{num}</span>
        {label} {opcional && <span className="font-normal text-cafe/50">(opcional)</span>}
      </span>
      <span className="relative">
        <input value={value} onChange={(e) => set(e.target.value)} inputMode="decimal" placeholder="0" className={`${input} pr-12`} />
        <span className="absolute inset-y-0 right-4 flex items-center text-sm font-bold text-cafe/50">cm</span>
      </span>
    </label>
  );

  return (
    <div className="grid gap-6 rounded-3xl border-2 border-cafe bg-white p-6 shadow-[0_5px_0_var(--color-cafe)] sm:p-8 md:grid-cols-2">
      <div className="flex flex-col gap-4">
        {campo("Contorno de pecho", "1", pecho, setPecho)}
        {campo("Contorno de cuello", "2", cuello, setCuello, true)}
        {campo("Largo de espalda", "3", espalda, setEspalda, true)}
      </div>

      <div aria-live="polite" className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-crema p-6 text-center">
        {talla === undefined && (
          <>
            <span className="text-5xl" aria-hidden>📏</span>
            <p className="font-bold text-cafe">Escribe el contorno de pecho de tu perrito y te decimos su talla.</p>
          </>
        )}
        {talla && (
          <>
            <p className="text-sm font-bold text-cafe/70 uppercase">Su talla es</p>
            <p key={talla.talla} className="talla-pop font-script text-7xl font-bold text-cafe">{talla.talla}</p>
            {talla.talla === "GOLDEN" && <p className="-mt-2 text-sm font-bold text-cafe/70">equivale a XXXL</p>}
            <p className="text-sm text-cafe/80">
              Pecho hasta {talla.pecho} cm · cuello {talla.cuello} cm · espalda {talla.espalda} cm
            </p>
            {avisos.map((a) => <p key={a} className="rounded-xl bg-dorado/20 px-3 py-2 text-sm font-bold text-cafe">⚠️ {a}</p>)}
            <Link href="/tienda" className="adm-btn mt-2">Ver ropa</Link>
          </>
        )}
        {talla === null && (
          <>
            <span className="text-5xl" aria-hidden>🐶</span>
            <p className="font-bold text-cafe">¡Es un perrito grandote! Su pecho supera nuestra talla más grande.</p>
            <p className="text-sm text-cafe/70">Te hacemos la prenda a su medida.</p>
            <a href={whatsappUrl(`¡Hola! Quiero una prenda a medida. Mi perrito mide ${p} cm de pecho.`)} target="_blank"
              rel="noopener noreferrer" className="adm-btn mt-2">Pedir a medida por WhatsApp</a>
          </>
        )}
      </div>
    </div>
  );
}
