"use client";

import { useActionState } from "react";
import { updatePassword, type FormState } from "../actions";
import { NewPasswordFields } from "../ProfileFields";

export function NewPasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(updatePassword, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <NewPasswordFields label="Contraseña nueva" autoFocus />
      {state.error && <p role="alert" className="adm-err">{state.error}</p>}
      <button disabled={pending} className="adm-btn w-full py-3 text-base">{pending ? "Guardando…" : "Guardar contraseña"}</button>
    </form>
  );
}
