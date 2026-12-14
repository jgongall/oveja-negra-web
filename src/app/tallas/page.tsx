import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { whatsappUrl } from "@/lib/contact";
import { MEDIDAS } from "@/lib/tallas";
import { sizeLabel } from "@/lib/types";
import { Calculadora } from "./Calculadora";

export const metadata: Metadata = {
  title: "Tallas",
  description: "Cómo medir a tu perro paso a paso, tabla de medidas y calculadora de talla de OvejaNegraDogyStyle.",
};

const PASOS = [
  { n: 1, titulo: "Pecho", color: "bg-[#c8643c]", texto: "Mide el contorno del pecho en la parte más ancha, justo detrás de las patas delanteras.",
    tip: "Es la medida más importante: con ella elegimos la talla." },
  { n: 2, titulo: "Cuello", color: "bg-oliva", texto: "Mide el contorno del cuello donde va puesto normalmente el collar.",
    tip: "Deja espacio para que pasen dos dedos entre la huincha y el cuello." },
  { n: 3, titulo: "Espalda", color: "bg-oliva-oscuro", texto: "Mide desde la base del cuello (donde comienza el arnés) hasta la base de la cola.",
    tip: "Con tu perrito de pie y la cabeza derecha, no sentado." },
  { n: 4, titulo: "Pata delantera", color: "bg-[#c8643c]", texto: "Mide desde el hombro (la parte más alta) hasta el inicio de la pata.",
    tip: "Sólo para polerones de manga larga: los hacemos a la medida de cada perrito." },
];

const TIPS = [
  { icon: "🧵", titulo: "Usa una huincha suave", texto: "De costura, no metálica. Si no tienes, usa una pita y luego mídela con una regla." },
  { icon: "🤏", titulo: "No aprietes", texto: "La huincha debe quedar ajustada pero cómoda, como un abrazo." },
  { icon: "⬆️", titulo: "Entre dos tallas, la más grande", texto: "Una prenda un poco holgada se usa; una apretada, no." },
  { icon: "🍪", titulo: "Mide con premio en mano", texto: "Un snack y mucho cariño hacen que se quede quieto. Si se inquieta, haz una pausa." },
  { icon: "📝", titulo: "Anota y repite", texto: "Mide dos veces cada parte. Si los números no calzan, quédate con el mayor." },
  { icon: "🐕", titulo: "Mide cada cierto tiempo", texto: "Los cachorros crecen rapidísimo y el peso cambia con las estaciones." },
];

// Datos curiosos generales (no son afirmaciones de producto).
const DATOS = [
  "Los perros sudan sobre todo por las almohadillas de sus patas; para refrescarse, jadean.",
  "La trufa de cada perro tiene un patrón de surcos único, como nuestras huellas digitales.",
  "Los perros de pelo corto o con poca grasa corporal, como los galgos, sienten más el frío: un polar les viene perfecto.",
  "Los perros pequeños pierden calor más rápido que los grandes porque tienen más superficie en relación a su tamaño.",
];

export default function TallasPage() {
  return (
    <div className="flex flex-col gap-16">
      {/* Portada */}
      <section className="patron-huellas relative left-1/2 -mt-8 w-screen -translate-x-1/2 border-b-4 border-cafe">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 px-4 py-14 text-center">
          <span className="rounded-full border-2 border-cafe bg-rosa px-4 py-1 text-xs font-extrabold tracking-widest text-cafe uppercase">Guía de tallas</span>
          <h1 className="font-script text-5xl font-bold text-cafe sm:text-6xl">¿Cuál es su talla?</h1>
          <p className="max-w-xl font-bold text-cafe-oscuro/80">Mide a tu perrito en 3 pasos, con una huincha y un poquito de paciencia. 🐾</p>
          <nav aria-label="En esta página" className="mt-3 flex flex-wrap justify-center gap-2 text-sm font-bold">
            {[["#como-medir", "1. Cómo medir"], ["#calculadora", "2. Calcula su talla"], ["#tabla", "3. Tabla de medidas"], ["#tips", "Tips"]].map(([h, l]) => (
              <a key={h} href={h} className="rounded-full border-2 border-cafe bg-white px-4 py-1.5 text-cafe transition hover:-translate-y-0.5 hover:bg-rosa-claro">{l}</a>
            ))}
          </nav>
        </div>
      </section>

      {/* 1. Cómo medir */}
      <section id="como-medir" className="scroll-mt-6">
        <Titulo paso="Paso 1" titulo="Cómo medir a tu perro" />
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,518px)_1fr]">
          <Image src="/marca/tallas/como-medir.webp" alt="Perro con las 4 medidas marcadas: 1 pecho, 2 cuello, 3 espalda y 4 pata delantera"
            width={518} height={712} className="aparece w-full rounded-3xl border-2 border-cafe shadow-[0_5px_0_var(--color-cafe)] lg:sticky lg:top-24" />
          <ol className="flex flex-col gap-4">
            {PASOS.map((p) => (
              <li key={p.n} className="aparece group flex gap-4 rounded-3xl border-2 border-cafe bg-white p-5 shadow-[0_3px_0_var(--color-cafe)]">
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${p.color} text-xl font-extrabold text-white`}>{p.n}</span>
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-lg font-extrabold text-cafe">{p.titulo}</h3>
                  <p className="text-cafe-oscuro/80">{p.texto}</p>
                  {/* Tip "apagado" (oscuro); al pasar el mouse o enfocar el paso, la ampolleta se enciende. */}
                  <p className="tip-ampolleta flex items-start gap-2 rounded-xl px-3 py-2 text-sm font-bold">
                    <span className="ampolleta shrink-0" aria-hidden>💡</span>{p.tip}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 2. Calculadora */}
      <section id="calculadora" className="scroll-mt-6">
        <Titulo paso="Paso 2" titulo="Calcula su talla" texto="Escribe las medidas en centímetros. El pecho define la talla; cuello y espalda nos ayudan a confirmar." />
        <Calculadora />
      </section>

      {/* 3. Tabla */}
      <section id="tabla" className="scroll-mt-6">
        <Titulo paso="Paso 3" titulo="Tabla de medidas" texto="Medidas del perrito en centímetros." />
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_minmax(0,516px)]">
          <div className="adm-table-wrap">
            <table className="adm-table min-w-0 text-center text-base">
              <caption className="sr-only">Medidas por talla en centímetros</caption>
              <thead>
                <tr><th scope="col" className="text-left">Talla</th><th scope="col">Cuello</th><th scope="col">Pecho</th><th scope="col">Espalda</th></tr>
              </thead>
              <tbody>
                {MEDIDAS.map((m) => (
                  <tr key={m.talla}>
                    <th scope="row" className="text-left font-extrabold text-cafe">{sizeLabel(m.talla)}</th>
                    <td>{m.cuello}</td><td className="font-extrabold text-cafe">{m.pecho}</td><td>{m.espalda}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="border-t-2 border-cafe/10 bg-crema px-4 py-3 text-sm text-cafe">
              🧶 ¿Polerón con patas delanteras (manga larga)? Lo hacemos <strong>a la medida de cada perrito</strong>:
              {" "}<a href={whatsappUrl("¡Hola! Quiero un polerón con manga larga a medida 🐾")} target="_blank" rel="noopener noreferrer" className="font-bold underline">escríbenos</a>.
            </p>
          </div>
          <Image src="/marca/tallas/tabla-medidas.webp" alt="Tabla de medidas de OvejaNegraDogyStyle: contorno de cuello, contorno de pecho y largo de espalda por talla"
            width={516} height={733} className="aparece w-full rounded-3xl border-2 border-cafe shadow-[0_5px_0_var(--color-cafe)]" />
        </div>
      </section>

      {/* Tips */}
      <section id="tips" className="scroll-mt-6">
        <Titulo paso="Tips" titulo="Para medir como experto" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TIPS.map((t) => (
            <li key={t.titulo} className="aparece flex gap-4 rounded-3xl border-2 border-cafe bg-white p-5 shadow-[0_3px_0_var(--color-cafe)] transition hover:-translate-y-1">
              <span className="menea flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-oliva-claro text-2xl" aria-hidden>{t.icon}</span>
              <div>
                <h3 className="font-extrabold text-cafe">{t.titulo}</h3>
                <p className="text-sm text-cafe-oscuro/80">{t.texto}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Datos curiosos */}
      <section className="patron-huellas-oliva relative left-1/2 w-screen -translate-x-1/2 border-y-4 border-cafe text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-14">
          <h2 className="text-center font-script text-4xl font-bold">¿Sabías que…?</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {DATOS.map((d, i) => (
              <li key={d} className="aparece flex gap-3 rounded-3xl border-2 border-cafe bg-white/95 p-5 text-cafe-oscuro">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rosa font-extrabold text-cafe">{i + 1}</span>
                <p>{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Cierre */}
      <section className="flex flex-col items-center gap-4 text-center">
        <p className="font-script text-4xl font-bold text-cafe">Hecho con amor para ellos 🤍</p>
        <p className="text-cafe/80">¿Tienes dudas con la talla? Mándanos sus medidas y te ayudamos a elegir.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/tienda" className="adm-btn">Ir a la tienda</Link>
          <a href={whatsappUrl("¡Hola! Tengo una duda con la talla de mi perrito 🐾")} target="_blank" rel="noopener noreferrer" className="adm-btn-sec">
            Preguntar por WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}

function Titulo({ paso, titulo, texto }: { paso: string; titulo: string; texto?: string }) {
  return (
    <div className="mb-6 flex flex-col gap-1">
      <span className="text-sm font-extrabold tracking-widest text-oliva uppercase">{paso}</span>
      <h2 className="text-3xl font-extrabold text-cafe">{titulo}</h2>
      {texto && <p className="text-cafe/70">{texto}</p>}
    </div>
  );
}
