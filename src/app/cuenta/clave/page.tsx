import type { Metadata } from "next";
import { NewPasswordForm } from "./NewPasswordForm";

export const metadata: Metadata = { title: "Nueva contraseña" };

// Se llega desde el enlace del correo "olvidé mi contraseña" (/auth/confirm inicia la sesión y redirige aquí).
export default function NuevaClavePage() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5 rounded-3xl border-2 border-cafe bg-white p-6 shadow-[0_5px_0_var(--color-cafe)] sm:p-8">
      <span className="flex h-14 w-14 items-center justify-center self-center rounded-full border-2 border-cafe bg-rosa text-2xl" aria-hidden>🔑</span>
      <h1 className="text-center text-2xl font-extrabold text-cafe">Crea tu contraseña nueva</h1>
      <NewPasswordForm />
    </div>
  );
}
