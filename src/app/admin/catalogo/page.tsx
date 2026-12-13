import type { Metadata } from "next";
import { SIZES } from "@/lib/types";
import { ImportForm } from "./ImportForm";

export const metadata: Metadata = { title: "Subir catálogo" };

export default function CatalogImportPage() {
  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <h1 className="adm-h1">Subir catálogo</h1>
      <p className="text-sm text-cafe/70">
        Sube un archivo CSV (desde Excel: <em>Guardar como → CSV UTF-8</em>) con una fila por talla/color.
        Las filas con el mismo nombre forman un producto. Si el producto o la talla ya existen se actualizan
        (precio, stock, etc.); lo que no venga en el archivo no se toca. Las fotos se suben después en cada producto.
      </p>
      <a href="/plantilla-catalogo.csv" download className="adm-btn-sec self-start">⬇ Descargar plantilla de ejemplo</a>
      <div className="adm-table-wrap"><table className="adm-table">
        <thead><tr><th>Columna</th><th>Valor</th></tr></thead>
        <tbody>
          <tr><td className="font-mono font-bold text-cafe">nombre</td><td>Obligatorio</td></tr>
          <tr><td className="font-mono font-bold text-cafe">descripcion</td><td>Opcional</td></tr>
          <tr><td className="font-mono font-bold text-cafe">categoria</td><td>Una categoría existente (Impermeables, Camisas, Polars, Disfraces)</td></tr>
          <tr><td className="font-mono font-bold text-cafe">mascota</td><td>perro, gato o ambos (vacío = ambos)</td></tr>
          <tr><td className="font-mono font-bold text-cafe">precio</td><td>En pesos, sin decimales (ej. 14990)</td></tr>
          <tr><td className="font-mono font-bold text-cafe">talla</td><td>{SIZES.join(", ")} (también acepta XXXL = GOLDEN)</td></tr>
          <tr><td className="font-mono font-bold text-cafe">color</td><td>Opcional</td></tr>
          <tr><td className="font-mono font-bold text-cafe">sku</td><td>Opcional, único</td></tr>
          <tr><td className="font-mono font-bold text-cafe">stock</td><td>Número entero (vacío = 0)</td></tr>
          <tr><td className="font-mono font-bold text-cafe">activo</td><td>si / no (vacío = si)</td></tr>
        </tbody>
      </table></div>
      <ImportForm />
    </div>
  );
}
