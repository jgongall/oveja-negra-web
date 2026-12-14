import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { dateTime } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { CustomerTier } from "@/lib/types";
import { CustomerEdit } from "./CustomerRow";
import { DeleteCustomer } from "./DeleteCustomer";

export const metadata: Metadata = { title: "Usuarios" };

type Row = {
  id: string; email: string; full_name: string; phone: string; city: string; region: string;
  customer_tier: CustomerTier; points: number; role: "cliente" | "admin"; orders: number; created_at: string;
};

async function Users({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim().toLowerCase();
  const supabase = await createClient();
  // admin_list_users() verifica is_admin() y une el correo (auth.users) con el perfil.
  const { data, error } = await supabase.rpc("admin_list_users");
  if (error) return <p role="alert" className="adm-err">No se pudieron cargar los usuarios: {error.message}</p>;
  const all = (data ?? []) as Row[];
  const users = q ? all.filter((u) => `${u.full_name} ${u.email} ${u.phone} ${u.city}`.toLowerCase().includes(q)) : all;

  return (
    <>
      <form className="flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Buscar por nombre, correo, fono o ciudad" aria-label="Buscar usuarios"
          className="adm-input min-w-0 flex-1" />
        <button className="adm-btn">Buscar</button>
        {q && <Link href="/admin/usuarios" className="adm-btn-sec">Limpiar</Link>}
      </form>
      <p className="text-sm text-cafe/70">{users.length} de {all.length} usuarios</p>
      <div className="adm-table-wrap">
        <table className="adm-table min-w-[960px]">
          <thead>
            <tr><th>Usuario</th><th>Contacto</th><th>Ubicación</th><th className="text-center">Pedidos</th><th>Rango y puntos</th><th><span className="sr-only">Acciones</span></th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>
                  <p className="font-extrabold text-cafe">{u.full_name || <span className="text-cafe/50">Sin nombre</span>}
                    {u.role === "admin" && <span className="adm-badge ml-2 bg-cafe text-white">Admin</span>}</p>
                  <p className="text-xs text-cafe/60">Desde {dateTime(u.created_at)}</p>
                </td>
                <td><p className="break-all">{u.email}</p><p className="text-xs text-cafe/60">{u.phone || "—"}</p></td>
                <td>{[u.city, u.region].filter(Boolean).join(", ") || "—"}</td>
                <td className="text-center font-bold">{u.orders}</td>
                <td><CustomerEdit userId={u.id} tier={u.customer_tier} points={u.points} /></td>
                {/* Los administradores no se pueden eliminar desde aquí (también lo impide admin_delete_user). */}
                <td>{u.role !== "admin" && <DeleteCustomer userId={u.id} email={u.email} name={u.full_name} />}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && <p className="p-6 text-center text-cafe/70">No hay usuarios{q ? " que coincidan con la búsqueda" : ""}.</p>}
      </div>
    </>
  );
}

export default function AdminUsersPage(props: PageProps<"/admin/usuarios">) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="adm-h1">Usuarios</h1>
      <p className="text-sm text-cafe/70">
        Cada pedido que marcas como <strong>Entregado</strong> suma 1 punto a su cliente (y lo resta si cambias ese estado).
        Aquí puedes corregir los puntos y asignar el rango a mano.
      </p>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-oliva-claro" aria-label="Cargando…" />}>
        <Users searchParams={props.searchParams as Promise<{ q?: string }>} />
      </Suspense>
    </div>
  );
}
