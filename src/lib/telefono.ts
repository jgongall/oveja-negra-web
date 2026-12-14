/** Teléfonos chilenos: código de país fijo +56 y 9 dígitos (celular 9 XXXX XXXX o fijo con código de área). */
export const PHONE_PREFIX = "+56";

/** Los dígitos del número sin el código de país (acepta "+56 9…", "569…", "9 1234 5678", con espacios o guiones). */
export function phoneDigits(raw: string) {
  const d = raw.replace(/\D/g, "");
  return (d.length > 9 && d.startsWith("56") ? d.slice(2) : d).slice(0, 9);
}

/** "912345678" → "9 1234 5678" (formato mientras se escribe). */
export function formatPhone(digits: string) {
  return [digits.slice(0, 1), digits.slice(1, 5), digits.slice(5, 9)].filter(Boolean).join(" ");
}

/** Forma guardada: "+56 9 1234 5678", o null si no son exactamente 9 dígitos. */
export function normalizePhone(raw: string) {
  // Exactamente 9 dígitos, o 11 si traen el 56 delante: un número de otro país más largo no se recorta "a la fuerza".
  const all = raw.replace(/\D/g, "");
  const d = all.length === 11 && all.startsWith("56") ? all.slice(2) : all;
  return d.length === 9 ? `${PHONE_PREFIX} ${formatPhone(d)}` : null;
}
