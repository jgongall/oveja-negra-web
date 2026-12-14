# Contexto del proyecto (estado al 30-10-2026)

Resumen para retomar el trabajo en una sesión nueva. Complementa `CLAUDE.md` (arquitectura) y `README.md` (puesta en marcha).

## Origen y decisiones del usuario

- Tienda online de **ropa para mascotas** llamada **OvejaNegraDogyStyle**, montada sobre Supabase
  (proyecto `nxsojfkeonfjmmpklgnr`, panel: https://supabase.com/dashboard/project/nxsojfkeonfjmmpklgnr).
- Creada desde el workspace de Hotopia (`F:\hotopia`, otro proyecto sin relación de código). Usuario: Jorge Gallerstein.
- Decisiones tomadas por el usuario:
  - Stack: **Next.js + Supabase** (despliegue previsto en Vercel).
  - Pagos: **Mercado Pago** (Checkout Pro).
  - Primera versión: **catálogo y carrito, cuentas de clientes y panel de administración**.
  - Diseño: la portada sigue el mockup del usuario y usa sus assets (ver "Qué falta").
  - Carpeta: `F:\ovejaNegraWeb`, repositorio git propio.
  - Ropa para **perritos y gatitos**. Categorías: **Impermeables, Camisas, Polars, Disfraces**. Tallas **XS–XXL y GOLDEN** (GOLDEN reemplazó a XXXL el 13-12-2026).
  - Perfil del cliente: nombre completo, edad, rango de cliente (básico, habitual, súper), dirección, ciudad,
    región y fono; se piden al registrarse.
- Decisiones tomadas por Claude sin consultar (confirmar o cambiar con el usuario):
  - Campo `pet` en productos (perro, gato, ambos) para filtrar.
  - El rango de cliente lo asigna el admin (función SQL `set_customer_tier`) en `/admin/usuarios`; nuevo cliente = básico.
    Metas (`lib/puntos.ts` y `tier_for_points` en SQL, cambiar ambos): Habitual 5 y Súper 10 puntos. El rango **sube
    solo** al llegar a la meta (nunca baja solo); en `/admin/usuarios` el rango elegido a mano gana si se cambia.
  - Colores por rango en `/cuenta` (saludo y tarjeta de rango): básico blanco, habitual plateado, súper dorado
    (clases `.rango-*` en `globals.css`). Todos los datos del perfil son obligatorios salvo las indicaciones de reparto (decisión del usuario, 14-12-2026): marcados con *, error al salir del campo (`:user-invalid`), edad con − / + desde 18 (mínimo 18), región → comuna con las 346 comunas de `lib/comunas.ts` (validadas en el servidor); el checkout precarga la dirección del perfil.
  - Moneda **CLP** fija (`CURRENCY` en `lib/format.ts`); precios enteros, sin decimales (lo exige Mercado Pago).
  - Comprar exige cuenta (sin compra como invitado).
  - El stock se descuenta al confirmarse el pago, no al crear el pedido (no hay reserva de stock).

## Qué está hecho (rama `main`, en GitHub: https://github.com/jgongall/oveja-negra-web)

- Proyecto Next.js 16.4 (React 19, Tailwind 4, `cacheComponents`), dependencias `@supabase/ssr`,
  `@supabase/supabase-js`, `mercadopago`, `zod`, `server-only`.
- Esquema SQL completo con RLS, bucket de Storage y funciones: `supabase/migrations/20261027000000_esquema_inicial.sql`.
- Tienda: portada, `/tienda` con filtros, `/producto/[slug]`, `/carrito`, `/checkout`, `/pedido/[id]`.
- Cuentas: `/cuenta` (registro, ingreso, datos, pedidos), `/auth/confirm` (enlace del correo de Supabase).
- Pagos: preferencia de Mercado Pago, reintento de pago, webhook con validación de `x-signature`.
- Admin: `/admin` (pedidos y estados), `/admin/productos` (variantes, stock, fotos), `/admin/categorias`.
- `/admin/catalogo`: importación masiva desde CSV (una fila por variante, upsert por slug y talla+color, todo o nada;
  plantilla en `public/plantilla-catalogo.csv`). Las fotos se siguen subiendo por producto.
- `/cuenta` rediseñada: pestañas Ingresar/Crear cuenta, etiquetas visibles, regiones de Chile, conserva lo escrito
  tras un error, recuperación de contraseña (`requestPasswordReset` → `/auth/confirm?next=/cuenta/clave`). Requiere
  que *Authentication → URL Configuration → Redirect URLs* de Supabase acepte `<sitio>/auth/confirm**`.
- Checkout con región → comuna (`RegionComuna`, validado en `placeOrder`). Regalo en el checkout: casilla "¿Es para regalo?"; los datos de envío pasan a ser los de quien recibe y se guarda
  `shipping_address.gift = { from, message }` (jsonb, sin migración). Se ve en `/pedido/[id]` y con etiqueta 🎁 en el admin.
- `/tallas`: tutorial de medición con las imágenes del usuario (`public/marca/tallas`), calculadora (`lib/tallas.ts`,
  el pecho define la talla), tabla, tips y datos curiosos. GOLDEN reemplaza a XXXL; se guarda "GOLDEN" y se muestra "GOLDEN (XXXL)" con `sizeLabel()` (decisión del usuario):
  migración `20261213020000_talla_golden.sql` aplicada (13-12-2026); el CSV acepta "XXXL" como GOLDEN.
- Menú: Tienda · Tallas · Videos · Contáctanos. En `/tienda`, "✨ Novedades" es un filtro junto a las categorías: productos con
  `is_new` (casilla "Novedad" en el admin, decisión del usuario: manual, no por fecha). Migración
  `20261213010000_novedades.sql` aplicada (13-12-2026). Perros/Gatos son filtros de mascota.
- Puntos de compra: `profiles.points`, +1 cuando un pedido pasa a "entregado" (trigger `orders_points`, resta si se
  revierte). Medidor con barra en `/cuenta`; editor `/admin/usuarios` (tabla con correo vía `admin_list_users()`,
  rango y puntos con `set_customer_tier`/`set_customer_points`). Migración `20261214010000_puntos.sql` aplicada (14-12-2026).
- Indicaciones de reparto (opcional): `profiles.delivery_notes`, bajo la dirección en el perfil y el registro;
  precarga "Notas para la entrega" del checkout (no si es regalo). Migración `20261214030000_indicaciones_reparto.sql`
  aplicada (14-12-2026). Se lee aparte (no está en `getSession`).
- Eliminar cuentas en `/admin/usuarios`: hay que escribir el correo de la cuenta; `admin_delete_user` lo verifica,
  impide borrar la propia cuenta o a otro admin, borra el perfil (cascada) y conserva los pedidos (user_id en null).
  Migración `20261214040000_eliminar_usuario.sql` aplicada (14-12-2026).
- Foto de perfil: `profiles.avatar_path`, bucket `avatares` (`<user_id>/<uuid>.webp`, el navegador recorta a 400×400).
  Migración `20261214020000_avatar.sql` aplicada (14-12-2026). "Cerrar sesión" está en el menú superior, ya no en `/cuenta`.
- Banner: `/admin/banners` edita las diapositivas del carrusel de la portada (tabla `banners`, imágenes subidas desde
  el navegador al bucket `banners`; sólo JPG/PNG/WebP y enlaces internos). Sin banners activos, `HeroCarousel` usa
  `DEFAULT_SLIDES`. Migración `20261214000000_banners.sql` aplicada (14-12-2026).
- Videos: página `/videos` (grilla 9:16) y `/admin/videos` (alta, edición, borrado). Cada video es un enlace de reel
  de Instagram (embebido) o un archivo subido al bucket `videos` (directo desde el navegador, hasta 50 MB).
  Migración `20261213000000_videos.sql` aplicada desde el SQL Editor (13-12-2026). Instagram no permite extraer los
  reels automáticamente: se cargan uno a uno pegando el enlace.
- Portada orientada a conversión (14-12-2026): primer slide de bienvenida, botones "Ir a la tienda"/"Crear cuenta" en
  el carrusel, "Ver toda la tienda" bajo favoritos y banner "Únete a la manada" sólo sin sesión. `/cuenta?modo=registro`
  abre directo la pestaña Crear cuenta.
- Publicado en Vercel con dominio `https://www.ovejanegradogstyle.cl` (DNS en Vercel; la raíz redirige a `www`, 14-12-2026).
  Cabeceras de seguridad en `next.config.ts`; la CSP está en modo *Report-Only*: pasarla a `Content-Security-Policy`
  cuando la consola del navegador no muestre violaciones.
- Verificado: `tsc`, `eslint` y `npm run build` pasan (build hecho con claves de relleno).

## Qué falta / no verificado

- Supabase: migración aplicada (28-10-2026) y admin creado (jorge.g.gallerstein@gmail.com). Registro probado.
  Falta probar: importar catálogo, fotos, compra. Aún no hay productos.
- `createClient()` llama a `connection()` (supabase-js usa `Date.now()`; sin esto, error "blocking route" en prerender).
- Mercado Pago sin credenciales: los pedidos quedan "pendientes". Para probar el webhook en local hace falta un túnel.
- Identidad visual aplicada con los assets del usuario (`public/marca`: logo, íconos, carrusel, patrón; favicon en
  `src/app/icon.svg`). Paleta en `globals.css` (café, rosa, oliva, crema). Portada según el mockup del usuario
  (header oliva, carrusel, "Nuestros favoritos" con filtro, beneficios, pie oliva). Si no hay destacados, muestra
  tarjetas de muestra con `public/marca/productos/*.svg`. Falta: favoritos (corazones del mockup), resto de páginas al estilo nuevo.
  Contacto: página `/contacto` (moderna, con eslogan); Instagram, WhatsApp y eslogan en `src/lib/contact.ts`
  (usados también por el pie). Correo opcional en `NEXT_PUBLIC_CONTACT_EMAIL`.
- Ideas no implementadas: compra como invitado, reserva de stock al crear el pedido, costo de envío, cupones,
  correos de confirmación de pedido, tipos generados con `npx supabase gen types`, tests.
- Hay una carpeta vacía `F:\oveja-negra-web` sobrante (create-next-app no acepta mayúsculas); el usuario debe borrarla.

## Próximo paso sugerido

Con la cuenta admin: importar un catálogo de prueba con la plantilla CSV, subir fotos, marcar destacados y probar
una compra hasta el pedido pendiente. Pendientes de diseño: favoritos y resto de páginas al estilo de la portada.
