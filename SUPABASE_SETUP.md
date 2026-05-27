# Configuración Supabase — Civa Bakery

## 1. Crear proyecto

1. Entra en [supabase.com](https://supabase.com) y crea un proyecto.
2. En **Project Settings → API** copia:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public** key → `VITE_SUPABASE_ANON_KEY`
3. Pega esos valores en tu archivo `.env` (copia desde `.env.example`).

## 2. Base de datos

1. Abre **SQL Editor** en el panel de Supabase.
2. Ejecuta todo el contenido de `supabase/schema.sql`.
3. Verifica que existan las tablas `profiles`, `orders`, `reviews` y
   `review_votes`.

Si ya habías ejecutado `schema.sql` antes, corre también en el SQL Editor:

- `supabase/reviews_migration.sql` (reseñas)
- `supabase/coupons_migration.sql` (cupones CIVA20 / CUMPLE15 usados)
- `supabase/fulfillment_migration.sql` (estados de pedido + panel staff)

## Panel de pedidos (personal / cocina)

1. Ejecuta `fulfillment_migration.sql`.
2. En **Authentication → Users** copia el UUID del usuario pastelero.
3. En SQL Editor:

```sql
update public.profiles
set role = 'staff'
where id = 'UUID-DEL-USUARIO';
```

4. Ese usuario inicia sesión y entra a **Gestión pedidos** (`#admin`) o
   `https://tu-sitio/#admin`.
5. Ahí cambia: Ingresado → Preparando → Lista → Despachado → Entregado.
6. El cliente ve el mismo estado en **Mis compras**.

## 3. Autenticación por email

1. **Authentication → Providers → Email**: activado.
2. Para desarrollo rápido puedes desactivar **Confirm email**
   (Authentication → Providers → Email).
3. Si la confirmación está activa, el usuario debe abrir el enlace
   del correo antes de iniciar sesión.

## 4. Google (Gmail)

1. En [Google Cloud Console](https://console.cloud.google.com/):
   - Crea un proyecto (o usa uno existente).
   - **APIs & Services → OAuth consent screen** (tipo External).
   - **Credentials → Create OAuth client ID** → Web application.
   - **Authorized JavaScript origins**:
     - `http://localhost:5173`
     - Tu URL de producción (ej. `https://tu-dominio.netlify.app`)
   - **Authorized redirect URIs** (copia también la de Supabase):
     - `https://TU-PROYECTO.supabase.co/auth/v1/callback`
2. En Supabase: **Authentication → Providers → Google**:
   - Activa Google.
   - Pega **Client ID** y **Client Secret** de Google.
3. En **Authentication → URL Configuration**:
   - **Site URL**: `http://localhost:5173` (o tu dominio).
   - **Redirect URLs**: añade `http://localhost:5173` y tu dominio.

## 5. Vincular cuentas (mismo correo)

En **Authentication → Providers** activa **Automatic account linking**
si está disponible, para que email/contraseña y Google con el mismo
correo compartan una sola cuenta.

## 6. Probar en local

```bash
npm run dev
```

- Registro con email y contraseña.
- Inicio de sesión con Google.
- Compra de prueba y revisión en **Mi cuenta → Mis compras**.

## Variables de entorno

| Variable | Descripción |
|----------|-------------|
| `VITE_SUPABASE_URL` | URL del proyecto Supabase |
| `VITE_SUPABASE_ANON_KEY` | Clave pública anon (segura en frontend con RLS) |

No subas el archivo `.env` al repositorio.
