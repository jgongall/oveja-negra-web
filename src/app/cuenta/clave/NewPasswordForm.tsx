"use client";

import { useActionState } from "react";
import { updatePassword, type FormState } from "../actions";
import { Field, PasswordInput } from "../ProfileFields";

export function NewPasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(updatePassword, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <Field label="Contraseña nueva" hint="Mínimo 8 caracteres.">
        <PasswordInput name="password" required minLength={8} autoComplete="new-password" autoFocus />
      </Field>
      {state.error && <p role="alert" className="adm-err">{state.error}</p>}
      <button disabled={pending} className="adm-btn w-full py-3 text-base">{pending ? "Guardando…" : "Guardar contraseña"}</button>
    </form>
  );
}
