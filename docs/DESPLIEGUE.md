# Despliegue en Render

Cada push a `main` ejecuta las pruebas y la colección de Postman en GitHub Actions y, solo si pasan, pide a Render publicar la nueva versión.

La base de datos PostgreSQL está en [Neon](https://neon.tech) y [`render.yaml`](../render.yaml) define el servicio web `mealmap-graphql-api`. En producción la aplicación ejecuta las migraciones y crea el superadmin al arrancar.

## 1. Crear la base de datos

1. En <https://neon.tech>, iniciar sesión y crear un proyecto (plan gratuito).
2. En **Connect**, copiar la cadena de conexión (empieza por `postgresql://`). Es secreta.

No se debe compartir la base con otra versión de la aplicación, porque la migración de roles cambia sus datos.

## 2. Crear el servicio

1. En <https://render.com>, iniciar sesión con GitHub.
2. **New → Blueprint**, autorizar el repositorio y elegir la rama `main`.
3. Escribir los valores que pide Render:

   | Variable | Valor |
   |---|---|
   | `DATABASE_URL` | Cadena de conexión de Neon |
   | `SEED_KEY` | Llave aleatoria: `node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"` |
   | `SUPERADMIN_EMAIL` | Correo del superadmin de demostración |
   | `SUPERADMIN_PASSWORD` | Contraseña fuerte, exclusiva de este proyecto |

4. Pulsar **Apply** y esperar a que el servicio quede **Live**.

## 3. Comprobar y cargar los datos

1. `https://TU-URL/health` debe responder `{"status":"ok"}`.
2. Abrir `https://TU-URL/graphql`: aparece Apollo Sandbox.
3. Ejecutar la mutación de carga con el encabezado `x-seed-key`:

   ```bash
   curl -X POST https://TU-URL/graphql -H "content-type: application/json" -H "x-seed-key: TU_SEED_KEY" \
     -d '{"query":"mutation { runSeed { recipes { created } admin { created skipped } } }"}'
   ```

4. Ejecutar la colección de Postman con `baseUrl` apuntando al despliegue.

## 4. Conectar el despliegue automático

1. En Render: servicio → **Settings → Deploy Hook** → copiar la URL (es secreta).
2. En GitHub: **Settings → Secrets and variables → Actions → New repository secret**, con el nombre `RENDER_DEPLOY_HOOK_URL`.
3. Hacer un push a `main` y comprobar en **Actions** el paso *Despliegue a Render* y en Render un despliegue nuevo.

## Antes de la revisión

El servicio gratuito se duerme tras un tiempo sin tráfico y la primera petición puede tardar cerca de un minuto. La base de Neon también se suspende sin tráfico y se reactiva con la siguiente conexión.

## Problemas comunes

| Síntoma | Causa y solución |
|---|---|
| `nest: not found` al compilar | El comando debe ser `pnpm install --frozen-lockfile --prod=false && pnpm run build` |
| Error de conexión por SSL | Definir `DB_SSL=true` |
| La aplicación no arranca | Revisar `DATABASE_URL` y `JWT_SECRET` en *Environment* |
| `runSeed` responde `FORBIDDEN` | `x-seed-key` no coincide con `SEED_KEY` |
| El pipeline avisa que falta el secreto | Crear `RENDER_DEPLOY_HOOK_URL` (paso 4) |
| Dos despliegues por push | Dejar solo el deploy hook o solo el auto-deploy |
