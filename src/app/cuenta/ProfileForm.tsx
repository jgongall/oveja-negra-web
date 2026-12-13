"use client";

import { useActionState } from "react";
import type { Profile } from "@/lib/types";
import { updateProfile, type FormState } from "./actions";
import { ProfileFields } from "./ProfileFields";

export function ProfileForm({ profile }: { profile: Profile | null }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateProfile, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <ProfileFields profile={profile} values={state.error ? state.values : undefined} />
      <div className="flex flex-wrap items-center gap-3" aria-live="polite">
        <button disabled={pending} className="adm-btn">{pending ? "Guardando…" : "Guardar cambios"}</button>
        {state.message && !pending && <span className="adm-ok py-1.5">✓ {state.message}</span>}
      </div>
      {state.error && <p role="alert" className="adm-err">{state.error}</p>}
    </form>
  );
}
