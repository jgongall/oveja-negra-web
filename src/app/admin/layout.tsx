import { Suspense } from "react";
import { getSession } from "@/lib/auth";
import { AdminNav, AdminNavList } from "./AdminNav";

async function Guard({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (session?.profile?.role !== "admin") {
    return (
      <p className="rounded-2xl border-2 border-cafe bg-rosa-claro p-6 text-center font-bold text-cafe">
        Esta sección es sólo para administradores.
      </p>
    );
  }
  return <>{children}</>;
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <p className="font-script text-3xl font-bold text-cafe">Administración</p>
        {/* usePathname() necesita <Suspense> con cacheComponents (si no, falla el build). */}
        <Suspense fallback={<AdminNavList />}><AdminNav /></Suspense>
      </div>
      <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-oliva-claro" aria-label="Cargando…" />}><Guard>{children}</Guard></Suspense>
    </div>
  );
}
