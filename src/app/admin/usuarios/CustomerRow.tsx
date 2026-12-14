"use client";

import { useActionState } from "react";
import { CUSTOMER_TIERS, type CustomerTier } from "@/lib/types";
import { saveCustomer, type AdminState } from "../actions";

/** Rango y puntos editables de un usuario, dentro de su fila de la tabla. */
export function CustomerEdit({ userId, tier, points }: { userId: string; tier: CustomerTier; points: number }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(saveCustomer, {});
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="tierBefore" value={tier} />
      <select name="tier" defaultValue={tier} aria-label="Rango" className="adm-input py-1 text-sm font-bold">
        {Object.entries(CUSTOMER_TIERS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
      </select>
      <input name="points" type="number" min={0} step={1} defaultValue={points} aria-label="Puntos" required
        className="adm-input w-20 py-1 text-center text-sm font-extrabold" />
      <button disabled={pending} className="adm-btn-sec py-1 text-xs">{pending ? "…" : "Guardar"}</button>
      <span aria-live="polite" className="text-xs font-bold">
        {state.error ? <span className="text-red-700">{state.error}</span> : state.message && !pending ? <span className="text-oliva-oscuro">✓ {state.message}</span> : null}
      </span>
    </form>
  );
}
