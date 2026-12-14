import type { Metadata } from "next";
import { ViewTransition } from "react";
import { Dancing_Script, Nunito } from "next/font/google";
import { BackToTop } from "@/components/BackToTop";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito" });
// Letra manuscrita del logo, para "OvejaNegraDogStyle" y frases cortas.
const script = Dancing_Script({ subsets: ["latin"], variable: "--font-dancing" });

export const metadata: Metadata = {
  title: { default: "OvejaNegraDogStyle", template: "%s · OvejaNegraDogStyle" },
  description: "Ropa para perritos y gatitos: impermeables, camisas, polars y disfraces.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${nunito.variable} ${script.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col overflow-x-hidden">
        <Header />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 text-cafe-oscuro">
          <ViewTransition enter="pagina-entra" exit="pagina-sale" default="none">{children}</ViewTransition>
        </main>
        <Footer />
        <BackToTop />
        <Analytics />
      </body>
    </html>
  );
}
