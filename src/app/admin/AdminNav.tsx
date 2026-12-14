"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/Icon";

const items: { href: string; label: string; icon: IconName }[] = [
  { href: "/admin", label: "Pedidos", icon: "envio" },
  { href: "/admin/productos", label: "Productos", icon: "tallas" },
  { href: "/admin/usuarios", label: "Usuarios", icon: "usuario" },
  { href: "/admin/catalogo", label: "Subir catálogo", icon: "regalo" },
  { href: "/admin/categorias", label: "Categorías", icon: "estrella" },
  { href: "/admin/videos", label: "Videos", icon: "corazon" },
  { href: "/admin/banners", label: "Banner", icon: "huella" },
];

/** Menú del admin: resalta la sección actual (también en subpáginas, p. ej. /admin/productos/123). */
export function AdminNav() {
  return <AdminNavList path={usePathname()} />;
}

/** Sin `path` (fallback del <Suspense> en el prerender) no resalta ninguna sección. */
export function AdminNavList({ path = "" }: { path?: string }) {
  return (
    <nav aria-label="Administración" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex w-max gap-2 rounded-full border-2 border-cafe bg-white p-1.5 shadow-[0_3px_0_var(--color-cafe)]">
        {items.map((it) => {
          const active = it.href === "/admin" ? path === "/admin" : path.startsWith(it.href);
          return (
            <li key={it.href}>
              <Link href={it.href} aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold whitespace-nowrap transition
                  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cafe
                  ${active ? "bg-oliva text-white shadow-[inset_0_-2px_0_var(--color-oliva-oscuro)]" : "text-cafe hover:bg-rosa-claro"}`}>
                <span className={`flex h-6 w-6 items-center justify-center rounded-full ${active ? "bg-rosa" : "bg-oliva-claro"}`}>
                  <Icon name={it.icon} size={14} />
                </span>
                {it.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
