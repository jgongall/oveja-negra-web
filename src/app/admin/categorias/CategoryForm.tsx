"use client";

import { useActionState } from "react";
import { saveCategory, type AdminState } from "../actions";

export function CategoryForm() {
  const [state, action, pending] = useActionState<AdminState, FormData>(saveCategory, {});
  return (
    <form action={action} className="adm-card flex flex-wrap items-center gap-2">
      <input name="name" placeholder="Nueva categoría" required className="adm-input flex-1" />
      <input name="position" type="number" placeholder="Orden" className="adm-input w-24" />
      <button disabled={pending} className="adm-btn">Agregar</button>
      {state.error && <p role="alert" className="adm-err w-full">{state.error}</p>}
    </form>
  );
}
