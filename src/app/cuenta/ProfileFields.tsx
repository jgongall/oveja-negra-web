"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { COMUNAS, REGIONES } from "@/lib/comunas";
import { formatPhone, PHONE_PREFIX, phoneDigits } from "@/lib/telefono";
import type { Profile } from "@/lib/types";

export const MIN_AGE = 18;
const MAX_AGE = 100; // tope del deslizador (el servidor acepta hasta 120)

// user-invalid: el borde rojo aparece recién cuando el usuario interactuó con el campo (no al abrir el formulario).
export const inputClass = "w-full rounded-xl border-2 border-cafe/30 bg-white px-3.5 py-2.5 text-cafe-oscuro transition " +
  "placeholder:text-cafe/40 hover:border-cafe/50 focus:border-cafe focus:ring-4 focus:ring-rosa/60 focus:outline-none " +
  "user-invalid:border-red-500 user-invalid:focus:ring-red-100 disabled:cursor-not-allowed disabled:bg-crema disabled:text-cafe/50";

/**
 * Campo con etiqueta visible. `required` muestra * (el lector de pantalla ya anuncia "obligatorio" por el atributo
 * required del control). `error` reemplaza a la ayuda mientras el control esté inválido tras interactuar con él.
 */
export function Field({ label, hint, optional, required, error, children, className = "" }: {
  label: string; hint?: string; optional?: boolean; required?: boolean; error?: string;
  children: React.ReactNode; className?: string;
}) {
  return (
    <label className={`group flex flex-col gap-1.5 ${className}`}>
      <span className="text-sm font-bold text-cafe">
        {label}
        {required && <span aria-hidden className="ml-0.5 text-red-600">*</span>}
        {optional && <span className="ml-1 font-normal text-cafe/50">(opcional)</span>}
      </span>
      {children}
      {hint && <span className={`text-xs text-cafe/60 ${error ? "group-has-[:user-invalid]:hidden" : ""}`}>{hint}</span>}
      {error && <span className="hidden text-xs font-bold text-red-700 group-has-[:user-invalid]:block">⚠ {error}</span>}
    </label>
  );
}

/** Contraseña con botón para mostrarla. */
export function PasswordInput(props: React.InputHTMLAttributes<HTMLInputElement> & { ref?: React.Ref<HTMLInputElement> }) {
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


/**
 * Contraseña nueva + repetirla. Si no coinciden, la confirmación queda inválida (setCustomValidity): el navegador no
 * deja enviar y se marca en rojo. El servidor vuelve a comparar ambas.
 */
export function NewPasswordFields({ label = "Contraseña", autoFocus }: { label?: string; autoFocus?: boolean }) {
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const confirmRef = useRef<HTMLInputElement>(null);
  const mismatch = confirm.length > 0 && pw !== confirm;
  useEffect(() => { confirmRef.current?.setCustomValidity(mismatch ? "Las contraseñas no coinciden." : ""); }, [mismatch]);

  return (
    <>
      <Field label={label} required hint="Mínimo 8 caracteres." error="Debe tener al menos 8 caracteres.">
        <PasswordInput name="password" required minLength={8} autoComplete="new-password" autoFocus={autoFocus}
          value={pw} onChange={(e) => setPw(e.target.value)} />
      </Field>
      <label className="group flex flex-col gap-1.5">
        <span className="text-sm font-bold text-cafe">Repite la contraseña<span aria-hidden className="ml-0.5 text-red-600">*</span></span>
        <PasswordInput ref={confirmRef} name="password_confirm" required autoComplete="new-password"
          value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-describedby="clave-coincide" />
        <span id="clave-coincide" aria-live="polite" className={`text-xs font-bold ${mismatch ? "text-red-700" : "text-oliva-oscuro"}`}>
          {mismatch ? "⚠ Las contraseñas no coinciden." : confirm && pw.length >= 8 ? "✓ Las contraseñas coinciden." : ""}
        </span>
      </label>
    </>
  );
}

/**
 * Teléfono: código de país fijo 🇨🇱 +56 (los envíos son sólo en Chile) y el número de 9 dígitos, formateado mientras
 * se escribe. Envía "phone" completo ("+56 9 1234 5678") en un campo oculto; el visible valida con pattern.
 */
export function PhoneInput({ initial, autoComplete = "tel-national" }: { initial: string; autoComplete?: string }) {
  const [digits, setDigits] = useState(phoneDigits(initial));
  return (
    <div className="flex">
      <span title="Código de país: Chile (fijo)" aria-label="Código de país Chile, más 56"
        className="flex shrink-0 items-center gap-1.5 rounded-l-xl border-2 border-r-0 border-cafe/30 bg-crema px-3 font-bold text-cafe select-none">
        <Icon name="chile" size={18} /> {PHONE_PREFIX}
      </span>
      <input type="tel" inputMode="numeric" autoComplete={autoComplete} required value={formatPhone(digits)}
        onChange={(e) => setDigits(phoneDigits(e.target.value))} pattern="[0-9] [0-9]{4} [0-9]{4}"
        placeholder="9 1234 5678" aria-label="Número de teléfono (9 dígitos)"
        className={`${inputClass} rounded-l-none tracking-wide`} />
      <input type="hidden" name="phone" value={digits.length === 9 ? `${PHONE_PREFIX} ${formatPhone(digits)}` : ""} />
    </div>
  );
}

/** Edad con un deslizador (18–100) y el número grande; las flechas del teclado mueven de a un año. */
function AgeInput({ initial }: { initial: string }) {
  const [age, setAge] = useState(Math.min(MAX_AGE, Math.max(MIN_AGE, Number(initial) || MIN_AGE)));
  const pct = ((age - MIN_AGE) / (MAX_AGE - MIN_AGE)) * 100;
  return (
    // Misma altura que los demás campos (h-12) para que la fila Teléfono / Edad quede pareja.
    <div className="flex h-12 items-center gap-3 rounded-xl border-2 border-cafe/30 bg-white pr-4 pl-3 transition focus-within:border-cafe focus-within:ring-4 focus-within:ring-rosa/60">
      <p aria-hidden className="flex w-16 shrink-0 items-baseline gap-1">
        <span className="font-script text-3xl leading-none font-bold text-cafe tabular-nums">{age}</span>
        <span className="text-xs font-bold text-cafe/60">años</span>
      </p>
      {/* --pct pinta la parte recorrida de la barra (ver .rango-edad en globals.css). */}
      <input name="age" type="range" min={MIN_AGE} max={MAX_AGE} step={1} value={age} required
        onChange={(e) => setAge(Number(e.target.value))} aria-valuetext={`${age} años`}
        style={{ "--pct": `${pct}%` } as React.CSSProperties} className="rango-edad min-w-0 flex-1" />
    </div>
  );
}

/** Región y comuna encadenadas: la comuna se habilita al elegir la región y se reinicia si la región cambia. */
export function RegionComuna({ region: r0, city: c0 }: { region: string; city: string }) {
  // Listas NO controladas (defaultValue): cuando una acción falla, React reinicia el formulario, y una lista controlada
  // volvía a la primera opción ("Arica y Parinacota"). Con defaultValue el reinicio vuelve a lo que se había enviado.
  const r = REGIONES.includes(r0) ? r0 : "";
  const [region, setRegion] = useState(r);
  const city = region === r && COMUNAS[r]?.includes(c0) ? c0 : "";
  return (
    <>
      <Field label="Región" required error="Elige tu región.">
        <select name="region" defaultValue={r} required autoComplete="address-level1" className={`${inputClass} select-marca`}
          onChange={(e) => setRegion(e.target.value)}>
          <option value="" disabled>Selecciona tu región</option>
          {REGIONES.map((x) => <option key={x} value={x}>{x}</option>)}
        </select>
      </Field>
      <Field label="Comuna" required error="Elige tu comuna." hint={region ? undefined : "Primero elige la región."}>
        {/* key: al cambiar de región se crea de nuevo, vacía y con las comunas de la región nueva. */}
        <select key={region} name="city" defaultValue={city} required disabled={!region} autoComplete="address-level2"
          className={`${inputClass} select-marca`}>
          <option value="" disabled>{region ? "Selecciona tu comuna" : "—"}</option>
          {(COMUNAS[region] ?? []).map((x) => <option key={x} value={x}>{x}</option>)}
        </select>
      </Field>
    </>
  );
}

type Values = Partial<Record<"full_name" | "age" | "address" | "delivery_notes" | "city" | "region" | "phone", string>>;

/** Campos del perfil, compartidos por el registro y "Mis datos". `values` repone lo escrito tras un error. */
export function ProfileFields({ profile, values }: { profile?: Profile | null; values?: Values }) {
  const v = (k: keyof Values) => values?.[k] ?? String(profile?.[k] ?? "");
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <p className="text-xs text-cafe/70 sm:col-span-2">
        Los campos con <span className="font-bold text-red-600">*</span> son obligatorios.
      </p>
      <Field label="Nombre completo" required error="Escribe tu nombre completo." className="sm:col-span-2">
        <input name="full_name" defaultValue={v("full_name")} required maxLength={120} autoComplete="name"
          placeholder="Ej. Camila Rojas" className={inputClass} />
      </Field>
      <Field label="Teléfono" required hint="Para coordinar el envío por WhatsApp." error="Escribe los 9 dígitos, por ejemplo 9 1234 5678.">
        <PhoneInput initial={v("phone")} />
      </Field>
      <Field label="Edad" required error={`Debe estar entre ${MIN_AGE} y ${MAX_AGE} años.`}>
        <AgeInput initial={v("age")} />
      </Field>
      {/* key: al reponer valores tras un error, región y comuna parten de lo escrito. */}
      <RegionComuna key={`${v("region")}|${v("city")}`} region={v("region")} city={v("city")} />
      <Field label="Dirección" required hint="Calle, número y depto. La usamos para precargar tus compras."
        error="Escribe tu dirección (calle y número)." className="sm:col-span-2">
        <input name="address" defaultValue={v("address")} required minLength={3} maxLength={200} autoComplete="street-address"
          placeholder="Ej. Av. Siempre Viva 742, depto 12" className={inputClass} />
      </Field>
      <Field label="Indicaciones de reparto" optional hint="Ayudan al repartidor a encontrarte." className="sm:col-span-2">
        <textarea name="delivery_notes" defaultValue={v("delivery_notes")} maxLength={200} rows={2}
          placeholder="Ej. Casa con reja verde, tocar el timbre 2 veces · Dejar en conserjería" className={inputClass} />
      </Field>
    </div>
  );
}
