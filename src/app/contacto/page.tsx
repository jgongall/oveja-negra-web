import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { INSTAGRAM_URL, INSTAGRAM_USER, SLOGAN, WHATSAPP_LABEL, whatsappUrl } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Escríbenos por WhatsApp o Instagram. Ropa hecha a mano en Chile, con envíos a regiones.",
};

export default function ContactoPage() {
  return (
    <div className="flex flex-col gap-12">
      {/* Portada: frase de marca sobre el patrón de huellas, a todo el ancho */}
      <section className="patron-huellas relative left-1/2 -mt-8 w-screen -translate-x-1/2 border-b-4 border-cafe">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 px-4 py-16 text-center sm:py-20">
          <span className="rounded-full border-2 border-cafe bg-rosa px-4 py-1 text-xs font-extrabold tracking-widest text-cafe uppercase">
            Contacto
          </span>
          <h1 className="font-script text-5xl font-bold text-cafe sm:text-6xl">¡Conversemos!</h1>
          <p className="max-w-xl text-lg font-bold text-cafe-oscuro/80">
            Ropa con estilo para perritos con personalidad 🖤
          </p>
          <p className="text-sm text-cafe-oscuro/70">¿Dudas con la talla, un pedido o un diseño especial? Te respondemos por WhatsApp o Instagram.</p>
        </div>
      </section>

      {/* Canales */}
      <section className="grid gap-5 md:grid-cols-2" aria-label="Canales de contacto">
        <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer"
          className="aparece group relative flex flex-col gap-4 overflow-hidden rounded-3xl border-2 border-cafe bg-oliva p-6 text-white shadow-[0_4px_0_var(--color-cafe)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_8px_0_var(--color-cafe)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cafe sm:p-8">
          <span className="patron-huellas-oliva absolute inset-0 opacity-30" aria-hidden />
          <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-cafe bg-rosa transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
            <Icon name="whatsapp" size={30} />
          </span>
          <span className="relative">
            <span className="block text-sm font-bold opacity-80">WhatsApp</span>
            <span className="block text-2xl font-extrabold sm:text-3xl">{WHATSAPP_LABEL}</span>
          </span>
          <span className="relative mt-auto inline-flex items-center gap-2 self-start rounded-full border-2 border-cafe bg-white px-5 py-2 text-sm font-extrabold text-cafe transition group-hover:bg-rosa-claro">
            Escríbenos <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
          </span>
        </a>

        <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"
          className="aparece group relative flex flex-col gap-4 overflow-hidden rounded-3xl border-2 border-cafe bg-rosa p-6 text-cafe shadow-[0_4px_0_var(--color-cafe)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_8px_0_var(--color-cafe)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cafe sm:p-8">
          <span className="patron-huellas absolute inset-0 opacity-25 mix-blend-multiply" aria-hidden />
          <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-cafe bg-white transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
            <Icon name="instagram" size={30} />
          </span>
          <span className="relative">
            <span className="block text-sm font-bold opacity-80">Instagram</span>
            <span className="block break-all text-2xl font-extrabold sm:text-3xl">{INSTAGRAM_USER}</span>
          </span>
          <span className="relative mt-auto inline-flex items-center gap-2 self-start rounded-full border-2 border-cafe bg-oliva-oscuro px-5 py-2 text-sm font-extrabold text-white transition group-hover:bg-oliva">
            Síguenos <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
          </span>
        </a>
      </section>

      {/* Eslogan */}
      <section className="flex flex-col items-center gap-6">
        <h2 className="font-script text-4xl font-bold text-cafe">Así trabajamos</h2>
        <ul className="grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SLOGAN.map((s) => (
            <li key={s.text}
              className="aparece flex flex-col items-center gap-3 rounded-2xl border-2 border-cafe bg-white p-5 text-center shadow-[0_3px_0_var(--color-cafe)] transition duration-200 hover:-translate-y-1">
              <span className="menea flex h-14 w-14 items-center justify-center rounded-full bg-rosa-claro text-3xl" aria-hidden>
                {s.icon ? <Icon name={s.icon} size={s.icon === "chile" ? 56 : 32} /> : s.emoji}
              </span>
              <span className="font-extrabold text-cafe">{s.text}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
