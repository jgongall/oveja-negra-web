import type { IconName } from "@/components/Icon";

/** Datos de contacto y eslogan de la marca (página /contacto y pie de página). */
export const INSTAGRAM_URL = "https://www.instagram.com/oveja.negra_dogstyle/";
export const INSTAGRAM_USER = "@oveja.negra_dogstyle";
export const WHATSAPP = "56986209754"; // código de país + número, sólo dígitos (formato de wa.me)
export const WHATSAPP_LABEL = "+56 9 8620 9754";
export const whatsappUrl = (text = "¡Hola! Quiero consultar por ropa para mi mascota 🐾") =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

export const SLOGAN: { emoji: string; icon?: IconName; text: string }[] = [
  { emoji: "🖤", text: "Ropa con estilo para perritos con personalidad" },
  { emoji: "💕", text: "100% hechos a mano con amor" },
  { emoji: "🇨🇱", icon: "chile", text: "Confección nacional" }, // SVG: Windows no dibuja emojis de banderas
  { emoji: "🚚", icon: "envio", text: "Envíos a regiones" }, // camión de marca (public/marca/iconos/envio.svg)
];
