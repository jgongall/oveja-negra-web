import type { CustomerTier } from "@/lib/types";

/** Metas del medidor de compras (1 punto = 1 pedido entregado). Cambiar aquí ajusta la barra de /cuenta. */
export const METAS: { tier: CustomerTier; points: number }[] = [
  { tier: "habitual", points: 5 },
  { tier: "super", points: 10 },
];

/** Avance hacia la próxima meta: desde la meta anterior (o 0) hasta la siguiente. Sin próxima meta, completo. */
export function progreso(points: number) {
  const next = METAS.find((m) => points < m.points) ?? null;
  const from = next ? (METAS[METAS.indexOf(next) - 1]?.points ?? 0) : 0;
  const pct = next ? Math.round(((points - from) / (next.points - from)) * 100) : 100;
  return { next, faltan: next ? next.points - points : 0, pct };
}
