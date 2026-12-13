import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/Icon";
import { ProductGrid } from "@/components/ProductCard";
import { getCategories, getProducts } from "@/lib/catalog";
import { PETS } from "@/lib/types";

export const metadata: Metadata = { title: "Tienda" };

type Params = { categoria?: string; mascota?: string; q?: string };

// "Novedades" no es una categoría de la base (cada producto tiene una sola): son los marcados "Novedad" en el admin.
const NOVEDADES = "novedades";

async function Catalog({ searchParams }: { searchParams: Promise<Params> }) {
  const { categoria, mascota, q } = await searchParams;
  const [categories, products] = await Promise.all([
    getCategories(), getProducts({ category: categoria === NOVEDADES ? undefined : categoria, onlyNew: categoria === NOVEDADES,
      pet: mascota, q: q?.trim() || undefined }),
  ]);
  const link = (change: Params) => {
    const next = new URLSearchParams(Object.entries({ categoria, mascota, q, ...change }).filter(([, v]) => v) as [string, string][]);
    return `/tienda${next.size ? `?${next}` : ""}`;
  };
  const chip = (on: boolean) => `rounded-full border-2 border-cafe px-4 py-1.5 text-sm font-bold transition active:scale-95 ${on ? "bg-cafe text-white" : "bg-white text-cafe hover:bg-rosa-claro"}`;

  return (
    <div className="flex flex-col gap-4">
      <form className="flex gap-2" action="/tienda">
        {categoria && <input type="hidden" name="categoria" value={categoria} />}
        {mascota && <input type="hidden" name="mascota" value={mascota} />}
        <input name="q" defaultValue={q} placeholder="Buscar productos" aria-label="Buscar productos" className="adm-input flex-1" />
        <button className="adm-btn">Buscar</button>
      </form>
      <div className="flex flex-wrap gap-2">
        <Link href={link({ categoria: undefined })} aria-current={!categoria ? "page" : undefined} className={chip(!categoria)}>Todas</Link>
        <Link href={link({ categoria: NOVEDADES })} aria-current={categoria === NOVEDADES ? "page" : undefined} className={chip(categoria === NOVEDADES)}>✨ Novedades</Link>
        {categories.map((c) => <Link key={c.id} href={link({ categoria: c.slug })} aria-current={categoria === c.slug ? "page" : undefined} className={chip(categoria === c.slug)}>{c.name}</Link>)}
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href={link({ mascota: undefined })} aria-current={!mascota ? "page" : undefined} className={chip(!mascota)}>Perros y gatos</Link>
        {(["perro", "gato"] as const).map((p) => (
          <Link key={p} href={link({ mascota: p })} aria-current={mascota === p ? "page" : undefined}
            className={`${chip(mascota === p)} inline-flex items-center gap-1.5`}><Icon name={p} size={16} /> {PETS[p]}s</Link>
        ))}
      </div>
      <ProductGrid products={products} />
    </div>
  );
}

export default function TiendaPage(props: PageProps<"/tienda">) {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Tienda</h1>
      <Suspense fallback={<p>Cargando…</p>}><Catalog searchParams={props.searchParams as Promise<Params>} /></Suspense>
    </>
  );
}
