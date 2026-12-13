import Link from "next/link";
import { Suspense } from "react";
import { money } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { Product, Variant } from "@/lib/types";

async function Products() {
  const supabase = await createClient();
  const { data } = await supabase.from("products").select("*, product_variants(stock), categories(name)")
    .order("created_at", { ascending: false });
  const products = (data ?? []) as (Product & { product_variants: Pick<Variant, "stock">[]; categories: { name: string } | null })[];

  return (
    <div className="adm-table-wrap"><table className="adm-table">
      <thead>
        <tr><th className="py-2">Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Estado</th></tr>
      </thead>
      <tbody>
        {products.map((p) => (
          <tr key={p.id}>
            <td><Link href={`/admin/productos/${p.id}`} className="font-bold text-cafe hover:underline">{p.name}</Link></td>
            <td>{p.categories?.name ?? "—"}</td>
            <td>{money(p.price)}</td>
            <td>{(() => { const n = p.product_variants.reduce((t, v) => t + v.stock, 0); return <span className={n === 0 ? "font-bold text-red-700" : ""}>{n === 0 ? "Agotado" : n}</span>; })()}</td>
            <td className="space-x-1">
              <span className={`adm-badge ${p.active ? "bg-oliva-claro text-oliva-oscuro" : "bg-cafe/10 text-cafe/70"}`}>{p.active ? "Visible" : "Oculto"}</span>
              {p.featured && <span className="adm-badge bg-rosa text-cafe">Destacado</span>}
              {p.is_new && <span className="adm-badge bg-dorado/30 text-cafe">✨ Novedad</span>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    {products.length === 0 && <p className="p-6 text-center text-cafe/70">Aún no hay productos. Crea uno o sube un catálogo.</p>}
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="adm-h1">Productos</h1>
        <Link href="/admin/productos/nuevo" className="adm-btn">+ Nuevo producto</Link>
      </div>
      <Suspense fallback={<div className="h-32 animate-pulse rounded-2xl bg-oliva-claro" aria-label="Cargando…" />}><Products /></Suspense>
    </div>
  );
}
