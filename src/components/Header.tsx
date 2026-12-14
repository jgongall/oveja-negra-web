import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/cuenta/actions";
import { getSession } from "@/lib/auth";
import { avatarUrl } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { CartBadge } from "./CartBadge";
import { Icon } from "./Icon";
import { IdleLogout } from "./IdleLogout";
import { Logo } from "./Logo";

const links = [
  { href: "/tienda", label: "Tienda" },
  { href: "/tallas", label: "Tallas" },
  { href: "/videos", label: "Videos" },
  { href: "/contacto", label: "Contáctanos" },
];

const roundButton = "flex h-8 w-8 items-center justify-center rounded-full border-2 border-cafe bg-rosa hover:bg-rosa-claro";

async function AccountLinks() {
  const session = await getSession();
  // Consulta aparte y tolerante: sin la migración de avatar (o sin foto) se muestra el ícono genérico.
  const { data } = session
    ? await (await createClient()).from("profiles").select("avatar_path").eq("id", session.user.id).maybeSingle()
    : { data: null };
  const avatar = data?.avatar_path ? avatarUrl(data.avatar_path) : null;
  return (
    <>
      {session?.profile?.role === "admin" && <Link href="/admin" className="hover:underline">Admin</Link>}
      <Link href="/cuenta" aria-label={session ? "Mi cuenta" : "Ingresar"} data-tip={session ? "Mi cuenta" : "Ingresar"}
        className={`${roundButton} ${avatar ? "overflow-visible p-0" : ""}`}>
        {avatar
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={avatar} alt="" className="h-full w-full rounded-full object-cover" />
          : <Icon name="usuario" size={18} />}
      </Link>
      {session && (
        <form action={signOut}>
          <button className="rounded-full border-2 border-cafe bg-white px-3 py-1 text-xs font-extrabold text-cafe transition hover:bg-rosa-claro active:scale-95">
            Cerrar sesión
          </button>
          <IdleLogout />
        </form>
      )}
    </>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b-4 border-cafe bg-oliva shadow-[0_4px_12px_rgb(46_33_26/0.15)]">
      <nav className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 text-sm sm:gap-4 font-bold text-white">
        <Logo />
        <span className="flex-1" />
        <div className="hidden gap-5 sm:flex">
          {links.map((l) => <Link key={l.label} href={l.href} className="underline-offset-4 transition hover:-translate-y-0.5 hover:underline">{l.label}</Link>)}
        </div>
        <Suspense fallback={null}><AccountLinks /></Suspense>
        <CartBadge className={roundButton} />
        {/* Menú en celular: <details> se abre y cierra sin JavaScript. */}
        <details className="group sm:hidden">
          <summary aria-label="Menú" className={`${roundButton} cursor-pointer list-none text-lg leading-none text-cafe`}>☰</summary>
          <div className="absolute inset-x-0 top-full z-20 flex flex-col border-b-4 border-cafe bg-oliva px-4 pb-3">
            {links.map((l) => <Link key={l.label} href={l.href} className="border-t border-white/30 py-3">{l.label}</Link>)}
          </div>
        </details>
      </nav>
    </header>
  );
}
