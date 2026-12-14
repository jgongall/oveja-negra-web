"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Field, inputClass, REGIONES } from "@/app/cuenta/ProfileFields";
import { Icon } from "@/components/Icon";
import { cart, cartTotal, useCart } from "@/lib/cart";
import { money } from "@/lib/format";
import { sizeLabel, type Profile } from "@/lib/types";
import { placeOrder } from "./actions";

const MESSAGE_MAX = 300;

/**
 * Los datos de envío vienen del perfil; se pueden cambiar sólo para este pedido.
 * Si es regalo, los datos de envío son los de quien recibe (se vacían para no enviarlo al comprador por error).
 */
export function CheckoutForm({ profile }: { profile: Profile | null }) {
  const lines = useCart();
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const [gift, setGift] = useState(false);
  const [message, setMessage] = useState("");

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-cafe/40 p-10 text-center">
        <Icon name="carrito" size={40} />
        <p className="font-bold text-cafe">Tu carrito está vacío.</p>
        <Link href="/tienda" className="adm-btn">Ir a la tienda</Link>
      </div>
    );
  }

  function submit(form: FormData) {
    setError("");
    const get = (k: string) => String(form.get(k) ?? "");
    start(async () => {
      const result = await placeOrder({
        lines: lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })),
        ...Object.fromEntries(["full_name", "phone", "street", "city", "region", "postal_code", "notes"].map((k) => [k, get(k)])),
        gift: gift ? { from: get("gift_from"), message: get("gift_message") } : null,
      });
      if ("error" in result) return setError(result.error);
      cart.clear();
      if (result.payUrl) window.location.href = result.payUrl;
      else router.push(`/pedido/${result.orderId}`);
    });
  }

  // Precarga con el perfil sólo si el pedido es para uno mismo.
  const own = (v: string | undefined) => (gift ? "" : v ?? "");

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <form action={submit} className="flex flex-col gap-6">
        {/* Regalo */}
        <label className={`flex cursor-pointer items-center gap-4 rounded-3xl border-2 p-4 transition sm:p-5 ${gift ? "border-cafe bg-rosa-claro shadow-[0_3px_0_var(--color-cafe)]" : "border-cafe/30 bg-white hover:border-cafe/60"}`}>
          <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-cafe transition ${gift ? "bg-rosa" : "bg-crema"}`}>
            <Icon name="regalo" size={24} />
          </span>
          <span className="flex-1">
            <span className="block font-extrabold text-cafe">¿Es para regalo?</span>
            <span className="block text-sm text-cafe/70">Lo enviamos a quien tú indiques, con un mensaje tuyo.</span>
          </span>
          <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} className="h-6 w-6 accent-oliva" />
        </label>

        {gift && (
          <fieldset className="flex flex-col gap-4 rounded-3xl border-2 border-dashed border-rosa bg-white p-5">
            <legend className="px-2 font-script text-2xl font-bold text-cafe">Tarjeta de regalo</legend>
            <Field label="De parte de" hint="Así firmaremos la tarjeta.">
              <input name="gift_from" defaultValue={profile?.full_name} maxLength={80} placeholder="Ej. Tu amiga Camila" className={inputClass} />
            </Field>
            <Field label="Mensaje para la tarjeta" optional hint={`${message.length}/${MESSAGE_MAX} caracteres`}>
              <textarea name="gift_message" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={MESSAGE_MAX}
                rows={3} placeholder="¡Feliz cumpleaños, Luna! 🐾" className={inputClass} />
            </Field>
          </fieldset>
        )}

        {/* Envío: `key` remonta los campos al cambiar de modo para aplicar los valores iniciales correctos. */}
        <fieldset key={gift ? "regalo" : "propio"} className="flex flex-col gap-4">
          <legend className="mb-4 text-xl font-extrabold text-cafe">{gift ? "¿A quién se lo enviamos?" : "Datos de envío"}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={gift ? "Nombre de quien recibe" : "Nombre completo"}>
              <input name="full_name" defaultValue={own(profile?.full_name)} required maxLength={120} autoComplete={gift ? "off" : "name"} className={inputClass} />
            </Field>
            <Field label={gift ? "Teléfono de quien recibe" : "Teléfono"} hint="Para coordinar la entrega.">
              <input name="phone" type="tel" inputMode="tel" defaultValue={own(profile?.phone)} required minLength={6} maxLength={40}
                autoComplete={gift ? "off" : "tel"} placeholder="+56 9 1234 5678" className={inputClass} />
            </Field>
            <Field label="Dirección" className="sm:col-span-2">
              <input name="street" defaultValue={own(profile?.address)} required minLength={3} maxLength={200}
                autoComplete={gift ? "off" : "street-address"} placeholder="Calle, número y depto." className={inputClass} />
            </Field>
            <Field label="Comuna o ciudad">
              <input name="city" defaultValue={own(profile?.city)} required minLength={2} maxLength={80} className={inputClass} />
            </Field>
            <Field label="Región">
              <select name="region" defaultValue={own(profile?.region)} className={inputClass}>
                <option value="">Elige la región</option>
                {!gift && profile?.region && !REGIONES.includes(profile.region) && <option>{profile.region}</option>}
                {REGIONES.map((r) => <option key={r}>{r}</option>)}
              </select>
            </Field>
            <Field label="Código postal" optional>
              <input name="postal_code" inputMode="numeric" maxLength={20} className={inputClass} />
            </Field>
            <Field label="Notas para la entrega" optional className="sm:col-span-2">
              <textarea name="notes" defaultValue={own(profile?.delivery_notes)} maxLength={500} rows={2}
                placeholder={gift ? "Ej. Es sorpresa: no llamar antes de las 18:00" : "Ej. Dejar en conserjería"} className={inputClass} />
            </Field>
          </div>
        </fieldset>

        {error && <p role="alert" className="adm-err">{error}</p>}
        <button disabled={pending} className="adm-btn w-full py-3 text-base sm:w-auto sm:self-start sm:px-10">
          {pending ? "Procesando…" : "Ir a pagar"}
        </button>
      </form>

      {/* Resumen */}
      <aside className="flex h-fit flex-col gap-3 rounded-3xl border-2 border-cafe bg-white p-5 shadow-[0_4px_0_var(--color-cafe)] lg:sticky lg:top-24">
        <h2 className="text-lg font-extrabold text-cafe">Resumen</h2>
        {lines.map((l) => (
          <div key={l.variantId} className="flex justify-between gap-3 text-sm">
            <span>{l.quantity} × {l.name} <span className="text-cafe/60">({sizeLabel(l.size)})</span></span>
            <span className="font-bold">{money(l.price * l.quantity)}</span>
          </div>
        ))}
        {gift && <div className="flex items-center gap-2 rounded-xl bg-rosa-claro px-3 py-2 text-sm font-bold text-cafe"><Icon name="regalo" size={16} /> Envío como regalo</div>}
        <div className="mt-1 flex justify-between border-t-2 border-dashed border-cafe/20 pt-3 text-lg font-extrabold text-cafe">
          <span>Total</span><span>{money(cartTotal(lines))}</span>
        </div>
        <p className="text-xs text-cafe/60">El total final se confirma con los precios vigentes. Pagas de forma segura con Mercado Pago.</p>
      </aside>
    </div>
  );
}
