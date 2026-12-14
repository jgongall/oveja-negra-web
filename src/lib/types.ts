// Tipos de las tablas (a mano; se pueden generar con `npx supabase gen types typescript`).

// GOLDEN = la más grande (referencia: un golden retriever); medidas en lib/tallas.ts.
export const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "GOLDEN"] as const;
export type Size = (typeof SIZES)[number];
/** Nombre visible de una talla: GOLDEN se guarda así y se muestra con su equivalente XXXL. */
export const sizeLabel = (s: string) => (s === "GOLDEN" ? "GOLDEN (XXXL)" : s);
export const PETS = { perro: "Perro", gato: "Gato", ambos: "Perro y gato" } as const;
export type Pet = keyof typeof PETS;
export const CUSTOMER_TIERS = { basico: "Básico", habitual: "Habitual", super: "Súper" } as const;
export type CustomerTier = keyof typeof CUSTOMER_TIERS;
export const ORDER_STATUS = {
  pendiente: "Pendiente de pago", pagado: "Pagado", enviado: "Enviado", entregado: "Entregado", cancelado: "Cancelado",
} as const;
export type OrderStatus = keyof typeof ORDER_STATUS;

export type Category = { id: number; slug: string; name: string; position: number };

export type Variant = {
  id: number; product_id: number; size: Size; color: string; sku: string | null; stock: number;
  price_override: number | null;
};

export type ProductImage = { id: number; product_id: number; path: string; alt: string; position: number };

export type Product = {
  id: number; slug: string; name: string; description: string; category_id: number | null; pet: Pet;
  price: number; active: boolean; featured: boolean; is_new: boolean; created_at: string; updated_at: string;
};

export type ProductWithDetails = Product & {
  product_variants: Variant[]; product_images: ProductImage[]; categories: Pick<Category, "slug" | "name"> | null;
};

/** Pedido de regalo: se envía a otra persona (nombre/fono/dirección del pedido son los de quien recibe). */
export type Gift = { from: string; message: string };
export type ShippingAddress = { street: string; city: string; region: string; postal_code: string; notes: string; gift?: Gift };

export type Order = {
  id: string; user_id: string | null; status: OrderStatus; email: string; full_name: string; phone: string;
  shipping_address: ShippingAddress; total: number; mp_preference_id: string | null; mp_payment_id: string | null;
  created_at: string; paid_at: string | null;
};

export type OrderItem = {
  id: number; order_id: string; variant_id: number | null; product_name: string; size: string; color: string;
  unit_price: number; quantity: number;
};

export type Profile = {
  id: string; full_name: string; age: number | null; customer_tier: CustomerTier; address: string; city: string;
  region: string; phone: string; role: "cliente" | "admin";
  delivery_notes?: string; // se lee aparte (no está en getSession)
};

export type Video = {
  id: number; title: string; instagram_code: string | null; video_path: string | null;
  position: number; active: boolean; created_at: string;
};

/** Código de un reel/post a partir de su enlace (instagram.com/reel/<código>/, /reels/, /p/); null si no es válido. */
export const instagramCode = (url: string) =>
  url.trim().match(/^https?:\/\/(?:www\.)?instagram\.com\/(?:[\w.]+\/)?(?:reels?|p|tv)\/([A-Za-z0-9_-]{5,40})/)?.[1] ?? null;

export const BANNER_BG = { rosa: "bg-rosa-claro", oliva: "bg-oliva-claro", crema: "bg-crema" } as const;
export type Banner = {
  id: number; badge: string; title: string; text: string; image: string; alt: string; href: string; cta: string;
  bg: keyof typeof BANNER_BG; position: number; active: boolean;
};
