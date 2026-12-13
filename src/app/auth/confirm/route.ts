import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Enlace del correo de confirmación de Supabase. */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const supabase = await createClient();
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const { error } = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : tokenHash && type
      ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
      : { error: new Error("enlace inválido") };
  // `next` sólo puede ser una ruta interna (p. ej. /cuenta/clave tras "olvidé mi contraseña").
  const next = url.searchParams.get("next") ?? "";
  const dest = next.startsWith("/") && !next.startsWith("//") ? next : "/cuenta?confirmado=1";
  return NextResponse.redirect(new URL(error ? "/cuenta?error=confirmacion" : dest, url));
}
