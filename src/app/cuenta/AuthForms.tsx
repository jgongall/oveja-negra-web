"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import { Icon } from "@/components/Icon";
import { requestPasswordReset, signIn, signUp, type FormState } from "./actions";
import { Field, inputClass, PasswordInput, ProfileFields } from "./ProfileFields";

type Mode = "in" | "up" | "reset";

const PERKS = [
  { icon: "envio", text: "Seguimiento de tus pedidos" },
  { icon: "corazon", text: "Tus datos listos para comprar más rápido" },
  { icon: "estrella", text: "Beneficios según tu rango de cliente" },
] as const;

export function AuthForms({ next, notice, signup }: { next: string; notice?: { kind: "ok" | "error"; text: string }; signup?: boolean }) {
  const [mode, setMode] = useState<Mode>(signup ? "up" : "in");
  return (
    <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-3xl border-2 border-cafe bg-white shadow-[0_5px_0_var(--color-cafe)] lg:grid-cols-[2fr_3fr]">
      {/* Panel de marca */}
      <aside className="patron-huellas-oliva flex flex-col gap-6 border-b-2 border-cafe p-8 text-white lg:border-r-2 lg:border-b-0">
        <Image src="/marca/logo.jpg" alt="" width={72} height={72} className="menea h-18 w-18 rounded-full border-2 border-white bg-white object-cover" />
        <div>
          <p className="font-script text-4xl font-bold">{mode === "up" ? "¡Bienvenido a la manada!" : "¡Hola de nuevo!"}</p>
          <p className="mt-2 font-bold text-white/90">Ropa con estilo para perritos con personalidad 🖤</p>
        </div>
        <ul className="hidden flex-col gap-3 sm:flex">
          {PERKS.map((p) => (
            <li key={p.text} className="flex items-center gap-3 text-sm font-bold">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-cafe bg-rosa">
                <Icon name={p.icon} size={18} />
              </span>
              {p.text}
            </li>
          ))}
        </ul>
      </aside>

      <div className="flex flex-col gap-6 p-6 sm:p-10">
        {notice && <p role={notice.kind === "error" ? "alert" : "status"} className={notice.kind === "error" ? "adm-err" : "adm-ok"}>{notice.text}</p>}
        {mode === "reset" ? (
          <ResetForm onBack={() => setMode("in")} />
        ) : (
          <>
            <div role="tablist" aria-label="Ingresar o crear cuenta" className="grid grid-cols-2 rounded-full border-2 border-cafe bg-crema p-1">
              {(["in", "up"] as const).map((m) => (
                <button key={m} role="tab" type="button" aria-selected={mode === m} onClick={() => setMode(m)}
                  className={`rounded-full py-2 text-sm font-extrabold transition ${mode === m ? "bg-cafe text-white shadow" : "text-cafe hover:bg-white"}`}>
                  {m === "in" ? "Ingresar" : "Crear cuenta"}
                </button>
              ))}
            </div>
            {/* key: cambiar de pestaña reinicia el formulario */}
            <AuthForm key={mode} mode={mode} next={next} onForgot={() => setMode("reset")} onSwitch={setMode} />
          </>
        )}
      </div>
    </div>
  );
}

function AuthForm({ mode, next, onForgot, onSwitch }: {
  mode: "in" | "up"; next: string; onForgot: () => void; onSwitch: (m: Mode) => void;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(mode === "in" ? signIn : signUp, {});

  // Registro exitoso que requiere confirmar el correo.
  if (mode === "up" && state.message) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 py-6 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-cafe bg-rosa text-3xl" aria-hidden>📬</span>
        <h1 className="text-xl font-extrabold text-cafe">Revisa tu correo</h1>
        <p className="text-cafe/80">Te enviamos un enlace a <strong>{state.message}</strong> para activar tu cuenta.
          Si no llega en unos minutos, revisa la carpeta de spam.</p>
        <button type="button" onClick={() => onSwitch("in")} className="adm-btn-sec mt-2">Ya lo confirmé, ingresar</button>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <h1 className="sr-only">{mode === "in" ? "Ingresar" : "Crear cuenta"}</h1>
      <input type="hidden" name="next" value={next} />
      <Field label="Correo">
        <input name="email" type="email" inputMode="email" required autoComplete="email" autoFocus
          defaultValue={state.values?.email} placeholder="tucorreo@ejemplo.cl" className={inputClass} />
      </Field>
      <Field label="Contraseña" hint={mode === "up" ? "Mínimo 8 caracteres." : undefined}>
        <PasswordInput name="password" required minLength={mode === "up" ? 8 : undefined}
          autoComplete={mode === "in" ? "current-password" : "new-password"} />
      </Field>
      {mode === "in" && (
        <button type="button" onClick={onForgot} className="-mt-2 self-end text-sm font-bold text-cafe underline-offset-4 hover:underline">
          ¿Olvidaste tu contraseña?
        </button>
      )}
      {mode === "up" && (
        <fieldset className="flex flex-col gap-4 rounded-2xl bg-crema p-4">
          <legend className="sr-only">Tus datos</legend>
          <p className="text-sm font-extrabold text-cafe">Tus datos <span className="font-normal text-cafe/60">· puedes cambiarlos después</span></p>
          <ProfileFields values={state.values} />
        </fieldset>
      )}
      {state.error && <p role="alert" className="adm-err">{state.error}</p>}
      <button disabled={pending} className="adm-btn w-full py-3 text-base">
        {pending ? (mode === "in" ? "Ingresando…" : "Creando tu cuenta…") : (mode === "in" ? "Ingresar" : "Crear cuenta")}
      </button>
    </form>
  );
}

function ResetForm({ onBack }: { onBack: () => void }) {
  const [state, action, pending] = useActionState<FormState, FormData>(requestPasswordReset, {});
  return (
    <div className="flex flex-col gap-4">
      <button type="button" onClick={onBack} className="self-start text-sm font-bold text-cafe hover:underline">← Volver a ingresar</button>
      <h1 className="text-2xl font-extrabold text-cafe">Recuperar contraseña</h1>
      {state.message ? (
        <p role="status" className="adm-ok">
          Si existe una cuenta con <strong>{state.message}</strong>, te enviamos un enlace para crear una contraseña nueva.
        </p>
      ) : (
        <form action={action} className="flex flex-col gap-4">
          <p className="text-sm text-cafe/70">Escribe tu correo y te enviaremos un enlace para crear una contraseña nueva.</p>
          <Field label="Correo">
            <input name="email" type="email" inputMode="email" required autoComplete="email" autoFocus
              defaultValue={state.values?.email} className={inputClass} />
          </Field>
          {state.error && <p role="alert" className="adm-err">{state.error}</p>}
          <button disabled={pending} className="adm-btn w-full py-3 text-base">{pending ? "Enviando…" : "Enviar enlace"}</button>
        </form>
      )}
    </div>
  );
}
