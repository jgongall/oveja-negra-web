/** Tabla de medidas de OvejaNegraDogyStyle (cm), según la guía de la marca (public/marca/tallas). */
export const MEDIDAS = [
  { talla: "XS", cuello: 26, pecho: 38, espalda: 34 },
  { talla: "S", cuello: 30, pecho: 44, espalda: 39 },
  { talla: "M", cuello: 34, pecho: 50, espalda: 44 },
  { talla: "L", cuello: 38, pecho: 56, espalda: 49 },
  { talla: "XL", cuello: 42, pecho: 62, espalda: 54 },
  { talla: "XXL", cuello: 46, pecho: 70, espalda: 59 },
  { talla: "GOLDEN", cuello: 55, pecho: 82, espalda: 80 },
] as const;

export type Medida = (typeof MEDIDAS)[number];

/**
 * Talla recomendada: la primera cuyo pecho alcanza la medida (el pecho manda; entre dos tallas, la más grande).
 * Devuelve null si el pecho supera la talla más grande (hecho a medida).
 */
export function recomendarTalla(pecho: number): Medida | null {
  return MEDIDAS.find((m) => pecho <= m.pecho) ?? null;
}
