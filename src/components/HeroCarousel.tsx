"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { bannerImageUrl } from "@/lib/format";
import { BANNER_BG, type Banner } from "@/lib/types";

export type Slide = Pick<Banner, "badge" | "title" | "text" | "image" | "alt" | "href" | "cta" | "bg">;

/** Respaldo si la base no responde o no hay banners activos (mismo contenido que la migración de banners). */
export const DEFAULT_SLIDES: Slide[] = [
  { badge: "Ropa para perritos y gatitos", title: "Que tu regalón luzca su personalidad", text: "Impermeables, camisas, polars y disfraces en tallas XS a GOLDEN.",
    image: "/marca/productos/impermeable.svg", alt: "Perrito con impermeable", href: "/tienda", cta: "Ir a la tienda", bg: "rosa" },
  { badge: "", title: "Envíos a todas las regiones", text: "Pide hoy y nos encargamos que lleguen a su destino.",
    image: "/marca/carrusel/paquete-envio.svg", alt: "Caja de envío con moño rosa", href: "/tienda", cta: "Elegir su prenda", bg: "rosa" },
  { badge: "Nueva colección", title: "Abrigaditos y regalones", text: "Polars y camisas para los días fríos.",
    image: "/marca/carrusel/gato-sueter.svg", alt: "Gato negro con suéter rosa", href: "/tienda?categoria=polars", cta: "Ver polars", bg: "oliva" },
];

const arrow = "flex h-8 w-8 items-center justify-center rounded-full border-2 border-cafe bg-rosa font-bold text-cafe";

/**
 * Una diapositiva. La usan el carrusel y la vista previa del admin, así que se ven idénticas.
 * `src` permite mostrar una imagen local aún sin subir (vista previa); `preview` no navega al hacer clic.
 * `signup`: muestra "Crear cuenta" (la portada lo oculta con sesión iniciada; la vista previa del admin siempre lo muestra).
 */
export function SlideCard({ slide: s, src, preview, signup = true }: { slide: Slide; src?: string; preview?: boolean; signup?: boolean }) {
  const url = src ?? (s.image ? bannerImageUrl(s.image) : "");
  // Las ilustraciones de la marca (/marca/…) tienen fondo transparente; las fotos subidas van en un marco.
  const photo = !s.image.startsWith("/") || !!src;
  const Btn = preview ? "span" : Link;
  const Title = preview ? "h2" : "h1";
  return (
    <div className={`mx-auto flex max-w-5xl flex-col-reverse items-center gap-6 rounded-3xl border-2 border-cafe p-6 shadow-[0_4px_0_var(--color-cafe)] sm:flex-row sm:p-12 ${BANNER_BG[s.bg]}`}>
      <div className="w-full min-w-0 flex-1">
        {s.badge && <span className="mb-4 inline-block rounded-full bg-oliva-oscuro px-3 py-1 text-xs font-extrabold tracking-wide text-white uppercase">{s.badge}</span>}
        <Title className="text-3xl leading-tight font-extrabold break-words text-oliva-oscuro sm:text-5xl">{s.title || "Título del banner"}</Title>
        {s.text && <p className="mt-3 text-cafe">{s.text}</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          <Btn href={s.href} className="rounded-full border-2 border-cafe bg-oliva-oscuro px-6 py-2.5 font-bold text-white shadow-[0_3px_0_var(--color-cafe)] transition hover:-translate-y-0.5 hover:bg-oliva">
            {s.cta || "Botón"} →
          </Btn>
          {signup && (
            <Btn href="/cuenta?modo=registro" className="rounded-full border-2 border-cafe bg-white px-6 py-2.5 font-bold text-cafe transition hover:-translate-y-0.5 hover:bg-rosa">
              Crear cuenta
            </Btn>
          )}
        </div>
      </div>
      {!url ? (
        <span className="flex h-44 w-44 shrink-0 items-center justify-center rounded-3xl border-2 border-dashed border-cafe/40 text-sm font-bold text-cafe/60 sm:h-64 sm:w-64">Sin imagen</span>
      ) : photo ? (
        // Marco tipo polaroid: recorta cualquier proporción a un cuadrado sin deformar la diapositiva.
        <span className="block shrink-0 rotate-2 rounded-3xl border-2 border-cafe bg-white p-2.5 shadow-[0_5px_0_var(--color-cafe)] transition duration-300 hover:rotate-0 sm:p-3">
          <Image src={url} alt={s.alt} width={280} height={280} unoptimized priority={!preview}
            className="aspect-square h-40 w-40 rounded-2xl object-cover sm:h-60 sm:w-60" />
        </span>
      ) : (
        <Image src={url} alt={s.alt} width={280} height={280} priority={!preview} className="h-44 w-44 shrink-0 object-contain sm:h-64 sm:w-64" />
      )}
    </div>
  );
}

/** Carrusel de la portada: flechas, puntos y avance automático cada 6 s. */
export function HeroCarousel({ slides = DEFAULT_SLIDES, signup = true }: { slides?: Slide[]; signup?: boolean }) {
  const [i, setI] = useState(0);
  const go = (d: number) => setI((n) => (n + d + slides.length) % slides.length);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [i, slides.length]);
  const s = slides[i % slides.length];

  return (
    <section className="patron-huellas-oliva border-b-4 border-cafe px-4 py-8">
      {/* key: cada cambio de diapositiva vuelve a animar la entrada. */}
      <div key={i % slides.length} className="diapositiva"><SlideCard slide={s} signup={signup} /></div>
      {slides.length > 1 && <div className="mt-5 flex items-center justify-center gap-3">
        <button onClick={() => go(-1)} aria-label="Anterior" className={arrow}>‹</button>
        {slides.map((_, n) => (
          <button key={n} onClick={() => setI(n)} aria-label={`Ir a ${n + 1}`} aria-current={n === i % slides.length}
            className={`h-2.5 rounded-full border border-cafe transition-all ${n === i % slides.length ? "w-8 bg-rosa" : "w-2.5 bg-white"}`} />
        ))}
        <button onClick={() => go(1)} aria-label="Siguiente" className={arrow}>›</button>
      </div>}
    </section>
  );
}
