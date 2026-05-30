# Simple Marketplace

Marketplace genérico y simple construido con **Next.js**, **Tailwind CSS** y **Supabase**.

## Configuración rápida

1. Instala dependencias:

   ```bash
   npm install
   ```

2. Copia el ejemplo de variables:

   ```bash
   cp .env.example .env.local
   ```

3. Configura tus credenciales públicas de Supabase en `.env.local`.

4. Ejecuta el entorno local:

   ```bash
   npm run dev
   ```

## Scripts SQL de Supabase

Los scripts listos para ejecutar en el SQL Editor están en:

- `scripts/supabase/01_tables.sql`
- `scripts/supabase/02_rls_policies.sql`
- `scripts/supabase/03_functions.sql`

## Estructura recomendada

```text
src/
  app/
    auth/
    crear/
    dashboard/
  components/
    providers/
  lib/
    supabase/
scripts/
  supabase/
```

## Rutas principales

- `/` → grilla pública de artículos activos.
- `/auth` → login / registro con Supabase Auth.
- `/dashboard` → listado privado de artículos del usuario.
- `/crear` → formulario para publicar un artículo nuevo.

## Regla de negocio

Las cuentas `free` solo pueden tener **5 artículos activos** al mismo tiempo. La app valida este límite:

- En el cliente, antes de habilitar y enviar el formulario.
- En la base de datos, con un trigger de PostgreSQL ejecutado antes de `INSERT` y `UPDATE`.
