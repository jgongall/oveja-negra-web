import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/Icon";
import { getSession } from "@/lib/auth";
import { avatarUrl, dateTime, money } from "@/lib/format";
import { progreso } from "@/lib/puntos";
import { createClient } from "@/lib/supabase/server";
import { CUSTOMER_TIERS, ORDER_STATUS, type CustomerTier, type Order, type OrderStatus } from "@/lib/types";
import { AuthForms } from "./AuthForms";
import { AvatarUpload } from "./AvatarUpload";
import { ProfileForm } from "./ProfileForm";

export const metadata: Metadata = { title: "Mi cuenta" };

type Params = { next?: string; error?: string; confirmado?: string; clave?: string; modo?: string };

const STATUS_STYLE: Record<OrderStatus, string> = {
  pendiente: "bg-dorado/25 text-cafe",
  pagado: "bg-oliva-claro text-oliva-oscuro",
  enviado: "bg-rosa text-cafe",
  entregado: "bg-oliva text-white",
  cancelado: "bg-cafe/10 text-cafe/60 line-through",
};

const TIER_STYLE: Record<CustomerTier, { icon: "huella" | "hueso" | "estrella"; text: string }> = {
  basico: { icon: "huella", text: "Tu rango sube con tus compras." },
  habitual: { icon: "hueso", text: "¡Gracias por volver! Eres cliente habitual." },
  super: { icon: "estrella", text: "¡Eres de nuestros clientes más fieles!" },
};

async function Account({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const session = await getSession();
  if (!session) {
    const notice = params.error === "confirmacion"
      ? { kind: "error" as const, text: "El enlace no es válido o ya venció. Ingresa o pide uno nuevo." }
      : params.confirmado ? { kind: "ok" as const, text: "¡Correo confirmado! Ya puedes ingresar." } : undefined;
    return <AuthForms next={params.next ?? "/cuenta"} notice={notice} signup={params.modo === "registro"} />;
  }

  const supabase = await createClient();
  const { data } = await supabase.from("orders").select("*").eq("user_id", session.user.id)
    .order("created_at", { ascending: false });
  const orders = (data ?? []) as Order[];
  const profile = session.profile;
  // Consulta aparte: si las columnas aún no existen (migraciones sin aplicar) muestra 0 y sin foto en vez de romper.
  const { data: extra } = await supabase.from("profiles").select("points, avatar_path, delivery_notes").eq("id", session.user.id).maybeSingle();
  const points = Number(extra?.points ?? 0);
  const avatar = extra?.avatar_path ? avatarUrl(extra.avatar_path) : null;
  const tierKey = profile?.customer_tier ?? "basico";
  const meta = progreso(points);
  const firstName = profile?.full_name.split(" ")[0] || "";
  const tier = TIER_STYLE[profile?.customer_tier ?? "basico"];

  return (
    <div className="flex flex-col gap-8">
      {params.clave === "ok" && <p role="status" className="adm-ok">✓ Tu contraseña fue actualizada.</p>}
      {params.confirmado && <p role="status" className="adm-ok">✓ ¡Correo confirmado! Bienvenido a OvejaNegraDogyStyle.</p>}

      {/* Saludo */}
      {/* El color del saludo y del rango depende del rango: blanco, plateado o dorado. */}
      <section className={`rango-${tierKey} flex flex-wrap items-center gap-5 rounded-3xl border-2 border-cafe p-6 shadow-[0_4px_0_var(--color-cafe)] sm:p-8`}>
        <AvatarUpload userId={session.user.id} url={avatar} initial={(firstName[0] ?? "🐾").toUpperCase()} />
        <div className="min-w-0 flex-1">
          <h1 className="font-script text-4xl font-bold text-cafe">¡Hola{firstName ? `, ${firstName}` : ""}!</h1>
          <p className="truncate text-sm text-cafe/70">{session.user.email}</p>
        </div>
        <div className={`rango-${tierKey} flex items-center gap-3 rounded-2xl border-2 border-cafe px-4 py-2 shadow-[0_3px_0_var(--color-cafe)]`}>
          <Icon name={tier.icon} size={24} />
          <div>
            <p className="text-xs font-bold text-cafe/60 uppercase">Rango</p>
            <p className="font-extrabold text-cafe" title={tier.text}>{CUSTOMER_TIERS[profile?.customer_tier ?? "basico"]}</p>
          </div>
        </div>
      </section>

      {/* Medidor de compras: 1 punto por pedido entregado */}
      <section aria-labelledby="mis-puntos" className="flex flex-col gap-4 rounded-3xl border-2 border-cafe bg-white p-6 shadow-[0_4px_0_var(--color-cafe)] sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="mis-puntos" className="text-xl font-extrabold text-cafe">Mis compras</h2>
            <p className="text-sm text-cafe/70">Sumas 1 punto 🐾 por cada pedido entregado.</p>
          </div>
          <p className="font-script text-5xl leading-none font-bold text-cafe">
            {points} <span className="font-sans text-base font-extrabold text-cafe/60">{points === 1 ? "punto" : "puntos"}</span>
          </p>
        </div>
        <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={meta.pct}
          aria-valuetext={meta.next ? `${meta.pct}% hacia el rango ${CUSTOMER_TIERS[meta.next.tier]}` : "Meta máxima alcanzada"}
          className="relative h-6 overflow-hidden rounded-full border-2 border-cafe bg-crema">
          <div className="barra-puntos patron-huellas-oliva h-full rounded-full border-r-2 border-cafe bg-oliva"
            style={{ width: `${Math.max(meta.pct, meta.pct ? 6 : 0)}%` }} />
        </div>
        <p className="text-sm font-bold text-cafe">
          {meta.next
            ? <>Te {meta.faltan === 1 ? "falta 1 compra" : `faltan ${meta.faltan} compras`} para llegar a <strong className="text-oliva-oscuro">{CUSTOMER_TIERS[meta.next.tier]}</strong> ({meta.next.points} puntos).</>
            : <>🎉 ¡Llegaste a la meta más alta! Gracias por ser parte de la manada.</>}
        </p>
      </section>

      <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
        {/* Pedidos */}
        <section aria-labelledby="mis-pedidos" className="flex flex-col gap-4">
          <h2 id="mis-pedidos" className="text-xl font-extrabold text-cafe">
            Mis pedidos {orders.length > 0 && <span className="text-sm font-bold text-cafe/50">({orders.length})</span>}
          </h2>
          {orders.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-cafe/40 p-10 text-center">
              <Icon name="carrito" size={40} />
              <p className="font-bold text-cafe">Todavía no tienes pedidos.</p>
              <p className="text-sm text-cafe/70">Cuando compres, aquí podrás ver su estado.</p>
              <Link href="/tienda" className="adm-btn mt-1">Ir a la tienda</Link>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link href={`/pedido/${o.id}`}
                    className="group flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border-2 border-cafe bg-white p-4 shadow-[0_3px_0_var(--color-cafe)] transition hover:-translate-y-0.5 hover:shadow-[0_5px_0_var(--color-cafe)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cafe">
                    <div className="min-w-0 flex-1">
                      <p className="font-extrabold text-cafe">Pedido del {dateTime(o.created_at)}</p>
                      <p className="text-xs text-cafe/60">N.º {o.id.slice(0, 8).toUpperCase()}</p>
                    </div>
                    <span className={`adm-badge ${STATUS_STYLE[o.status]}`}>{ORDER_STATUS[o.status]}</span>
                    <span className="font-extrabold text-cafe">{money(o.total)}</span>
                    <span aria-hidden className="text-cafe transition-transform group-hover:translate-x-1">→</span>
                  </Link>
                  {o.status === "pendiente" && (
                    <p className="mt-1 pl-4 text-xs text-cafe/70">Falta completar el pago: ábrelo para pagar con Mercado Pago.</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Datos */}
        <section aria-labelledby="mis-datos" className="flex flex-col gap-4">
          <h2 id="mis-datos" className="text-xl font-extrabold text-cafe">Mis datos</h2>
          <div className="rounded-3xl border-2 border-cafe bg-white p-5 shadow-[0_3px_0_var(--color-cafe)] sm:p-6">
            <p className="mb-4 text-sm text-cafe/70">Usamos estos datos para precargar el envío cuando compras.</p>
            <ProfileForm profile={profile && { ...profile, delivery_notes: extra?.delivery_notes ?? "" }} />
          </div>
        </section>
      </div>
    </div>
  );
}

export default function CuentaPage(props: PageProps<"/cuenta">) {
  return (
    <Suspense fallback={<div className="mx-auto h-96 w-full max-w-5xl animate-pulse rounded-3xl bg-oliva-claro" aria-label="Cargando…" />}>
      <Account searchParams={props.searchParams as Promise<Params>} />
    </Suspense>
  );
}
