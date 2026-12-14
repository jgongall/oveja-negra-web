import type { Metadata } from "next";
import { Suspense } from "react";
import { getSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { CheckoutForm } from "./CheckoutForm";

export const metadata: Metadata = { title: "Finalizar compra" };

async function Checkout() {
  const session = await getSession(); // el proxy ya exige sesión en /checkout
  if (!session?.profile) return <CheckoutForm profile={null} />;
  // Las indicaciones de reparto se leen aparte (no están en getSession).
  const { data } = await (await createClient()).from("profiles").select("delivery_notes").eq("id", session.user.id).maybeSingle();
  return <CheckoutForm profile={{ ...session.profile, delivery_notes: data?.delivery_notes ?? "" }} />;
}

export default function CheckoutPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Finalizar compra</h1>
      <Suspense fallback={<p>Cargando…</p>}><Checkout /></Suspense>
    </>
  );
}
