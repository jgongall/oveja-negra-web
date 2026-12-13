import { Suspense } from "react";
import { getCategories } from "@/lib/catalog";
import { deleteCategory } from "../actions";
import { CategoryForm } from "./CategoryForm";

async function Categories() {
  const categories = await getCategories();
  return (
    <ul className="adm-card divide-y divide-cafe/15 p-0 sm:p-0">
      {categories.map((c) => (
        <li key={c.id} className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-rosa-claro/60">
          <span className="font-bold text-cafe">{c.name} <span className="ml-1 text-xs font-normal text-cafe/70">/{c.slug} · orden {c.position}</span></span>
          <form action={deleteCategory.bind(null, c.id)}>
            <button className="adm-btn-danger">Borrar</button>
          </form>
        </li>
      ))}
    </ul>
  );
}

export default function CategoriasPage() {
  return (
    <div className="flex max-w-xl flex-col gap-4">
      <h1 className="adm-h1">Categorías</h1>
      <CategoryForm />
      <Suspense fallback={<div className="h-32 animate-pulse rounded-2xl bg-oliva-claro" aria-label="Cargando…" />}><Categories /></Suspense>
      <p className="text-xs text-cafe/70">Al borrar una categoría, sus productos quedan sin categoría.</p>
    </div>
  );
}
