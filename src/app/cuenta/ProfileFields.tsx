"use client";

import { useState } from "react";
import type { Profile } from "@/lib/types";

export const REGIONES = [
  "Arica y Parinacota", "Tarapacá", "Antofagasta", "Atacama", "Coquimbo", "Valparaíso", "Metropolitana",
  "O'Higgins", "Maule", "Ñuble", "Biobío", "La Araucanía", "Los Ríos", "Los Lagos", "Aysén", "Magallanes",
];

export const inputClass = "w-full rounded-xl border-2 border-cafe/30 bg-white px-3.5 py-2.5 text-cafe-oscuro transition " +
  "placeholder:text-cafe/40 hover:border-cafe/50 focus:border-cafe focus:ring-4 focus:ring-rosa/60 focus:outline-none";

/** Campo con etiqueta visible (no sólo placeholder) y ayuda opcional. */
export function Field({ label, hint, optional, children, className = "" }: {
  label: string; hint?: string; optional?: boolean; children: React.ReactNode; className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-sm font-bold text-cafe">
        {label} {optional && <span className="font-normal text-cafe/50">(opcional)</span>}
      </span>
      {children}
      {hint && <span className="text-xs text-cafe/60">{hint}</span>}
    </label>
  );
}

/** Contraseña con botón para mostrarla. */
export function PasswordInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative block">
      <input {...props} type={show ? "text" : "password"} className={`${inputClass} pr-20`} />
      <button type="button" onClick={() => setShow(!show)} aria-pressed={show}
        className="absolute inset-y-1.5 right-1.5 rounded-lg px-3 text-xs font-bold text-cafe transition hover:bg-rosa-claro">
        {show ? "Ocultar" : "Mostrar"}
      </button>
    </span>
  );
}

type Values = Partial<Record<"full_name" | "age" | "address" | "city" | "region" | "phone", string>>;

/** Campos del perfil, compartidos por el registro y "Mis datos". `values` repone lo escrito tras un error. */
export function ProfileFields({ profile, values }: { profile?: Profile | null; values?: Values }) {
  const v = (k: keyof Values) => values?.[k] ?? String(profile?.[k] ?? "");
  const region = v("region");
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Nombre completo" className="sm:col-span-2">
        <input name="full_name" defaultValue={v("full_name")} required maxLength={120} autoComplete="name"
          placeholder="Ej. Camila Rojas" className={inputClass} />
      </Field>
      <Field label="Teléfono" optional hint="Para coordinar el envío por WhatsApp.">
        <input name="phone" type="tel" inputMode="tel" defaultValue={v("phone")} maxLength={40} autoComplete="tel"
          placeholder="+56 9 1234 5678" className={inputClass} />
      </Field>
      <Field label="Edad" optional>
        <input name="age" type="number" inputMode="numeric" min={0} max={120} defaultValue={v("age")} className={inputClass} />
      </Field>
      <Field label="Dirección" optional hint="Calle, número y depto. La usamos para precargar tus compras." className="sm:col-span-2">
        <input name="address" defaultValue={v("address")} maxLength={200} autoComplete="street-address"
          placeholder="Ej. Av. Siempre Viva 742, depto 12" className={inputClass} />
      </Field>
      <Field label="Comuna o ciudad" optional>
        <input name="city" defaultValue={v("city")} maxLength={80} autoComplete="address-level2" className={inputClass} />
      </Field>
      <Field label="Región" optional>
        <select name="region" defaultValue={region} autoComplete="address-level1" className={inputClass}>
          <option value="">Elige tu región</option>
          {/* Conserva un valor antiguo escrito a mano que no esté en la lista. */}
          {region && !REGIONES.includes(region) && <option value={region}>{region}</option>}
          {REGIONES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </Field>
    </div>
  );
}
