# Cinéfilo — Gestión de Películas

Proyecto final de Tecnologías Web II (SIS-215), de José Ignacio Camacho Sánchez. Aplicación de catálogo y administración de películas con React, TypeScript, Vite, React Router, Axios y Supabase.

## Requisitos

- Node.js compatible con Vite 8 (Node 20.19+ o 22.12+).
- npm.
- Un proyecto Supabase con las tablas existentes `public.peliculas` y `public.generos`.

## Instalación y ejecución

Abre PowerShell en la raíz del proyecto `cinefilo`, donde están `package.json` y `vercel.json`:

```powershell
npm ci
Copy-Item .env.example .env
```

Completa `.env` con los valores de Supabase → Project Settings → API:

```dotenv
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
```

Usa la clave pública/publishable. No pongas una `service_role`, contraseñas ni JWT en el frontend o en el repositorio. `.env` está ignorado por Git; Vite incorpora la clave publishable en el bundle del navegador, por eso las políticas RLS son obligatorias.

Arranca en modo desarrollo:

```powershell
npm run dev
```

Compila y previsualiza la versión de producción:

```powershell
npm run build
npm run preview
```

## Esquema y configuración de Supabase

La aplicación conserva las tablas y registros existentes. El esquema esperado es:

- `generos`: `id` entero y `nombre` texto.
- `peliculas`: `id` entero autoincremental, `titulo`, `anio`, `valoracion`, `genero_id` entero nullable, `sinopsis` y `poster_url` nullable. `genero_id` referencia `generos.id`.

Los pósteres locales están en `src/assets/posters` y se importan desde `MovieCard`. La API conserva las rutas `/posters/shrek.jpeg`, `/posters/avatar-fuego-y-ceniza.jpeg` y `/posters/coco.jpeg`; el componente las resuelve a los archivos empaquetados por Vite. Los pósteres remotos HTTP/HTTPS continúan cargándose desde su URL.

En Supabase → SQL Editor, aplica [`supabase/policies.sql`](supabase/policies.sql). El script no elimina ni modifica filas; activa RLS y configura permisos de lectura para ambos roles, y escritura de películas solo para `admin`.

La migración [`supabase/migrations/20261211020000_peliculas_id_entero.sql`](supabase/migrations/20261211020000_peliculas_id_entero.sql) convierte el ID UUID anterior de `peliculas` a un entero autoincremental y conserva las filas. Ya está aplicada en el proyecto Supabase conectado; no la ejecutes de nuevo allí.

En Supabase → Authentication → Users, crea las cuentas con los correos y contraseñas que elijas. La migración [`supabase/migrations/20261211030000_nuevos_usuarios_invitado.sql`](supabase/migrations/20261211030000_nuevos_usuarios_invitado.sql) asigna automáticamente `invitado` a cada cuenta nueva. Solo necesitas ejecutar una consulta para promover a alguien a administrador:

```sql
update auth.users
set raw_app_meta_data =
  coalesce(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', 'admin')
where email = '<correo-del-administrador>';
```

La aplicación lee `app_metadata.role`, administrado desde el panel/servidor de Supabase. No usa `user_metadata`, que el usuario puede cambiar. Después de modificar un rol, cierra sesión y vuelve a entrar para recibir un JWT actualizado.

## Rutas

- `/`: landing pública sobre el catálogo, los géneros y las valoraciones.
- `/login`: acceso con correo y contraseña de Supabase Auth.
- `/peliculas`: catálogo privado para `admin` e `invitado`, con búsqueda, filtro y orden.
- `/admin/peliculas`: CRUD privado solo para `admin`.
- Cualquier otra ruta: página 404.

La clave publishable se envía como `apikey`; el access token se envía como `Authorization: Bearer ...` en peticiones autenticadas. Los tokens se guardan en `localStorage`, se renuevan con el refresh token y se limpian si Supabase no puede renovarlos.

## Despliegue en Vercel

Importa el repositorio cuyo directorio raíz contiene `package.json` y `vercel.json`. Para este proyecto, la raíz es la carpeta `cinefilo` (o `.` si se importa como raíz del repositorio independiente de Cinéfilo). Configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` en Project Settings → Environment Variables para los entornos necesarios. Usa `npm run build` como comando de compilación y `dist` como carpeta de salida. `vercel.json` reescribe las rutas de React Router al documento inicial para permitir abrirlas directamente y recargarlas.

## Comprobación

`npm ci` instala las dependencias desde `package-lock.json`; `npm run build` comprueba TypeScript y genera los archivos estáticos. Las pruebas de login, persistencia, CRUD y RLS contra Supabase requieren las cuentas de ambos roles y el SQL aplicado. No se alteran películas reales para probar operaciones de escritura.

