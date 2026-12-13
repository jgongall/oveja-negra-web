import Link from "next/link";
import { Icon } from "./Icon";
import { Logo } from "./Logo";

import { INSTAGRAM_URL, WHATSAPP_LABEL, whatsappUrl } from "@/lib/contact";

// El correo es opcional: se muestra sólo si está configurado en .env.local.
const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

const roundButton = "menea flex h-9 w-9 items-center justify-center rounded-full border-2 border-cafe bg-rosa transition hover:bg-rosa-claro";

export function Footer() {
  return (
    <footer id="contacto" className="border-t-4 border-cafe bg-oliva text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6">
        <Logo tagline="Ropa con estilo para perritos con personalidad 🖤" />
        <div className="flex items-center gap-3 text-sm font-bold">
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={roundButton}><Icon name="instagram" size={20} label="Instagram" /></a>
          <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className={roundButton}><Icon name="whatsapp" size={20} label="WhatsApp" /></a>
          {email && <a href={`mailto:${email}`} className="hover:underline">{email}</a>}
          <Link href="/contacto" className="hover:underline">{WHATSAPP_LABEL}</Link>
        </div>
      </div>
    </footer>
  );
}
