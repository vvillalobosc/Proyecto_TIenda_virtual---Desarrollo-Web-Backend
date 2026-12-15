# KLukStore API

Backend REST de KLukStore, desarrollado con NestJS, TypeScript y PostgreSQL. Este servicio contiene la autenticación, el catálogo, el carrito, los pedidos, la administración de usuarios y la carga de imágenes.

## Requisitos

- Node.js y npm. El backend declara Node `17.x` en `package.json`; para trabajar también con el frontend Vite 7 se recomienda Node `20.19` o posterior.
- Docker Compose v2 si usarás PostgreSQL localmente.
- PostgreSQL local o PostgreSQL en Minikube.

## Instalación y ejecución local

Desde la raíz del repositorio, prepara el backend:

```powershell
Set-Location ".\Backend-Nest- Mi_tienda_virtual"
Copy-Item .env.template .env
npm ci
```

Completa `.env` con tus valores locales. No compartas ni subas ese archivo al repositorio.

### PostgreSQL con Docker Compose

El servicio Compose publica el puerto del contenedor `5432` como el puerto local `5433`. Ajusta `DB_PORT=5433` en el `.env` del backend y levanta la base:

```powershell
docker compose up -d
docker compose ps
```

### PostgreSQL en Minikube

La guía [k8s/README.md](./k8s/README.md) despliega únicamente PostgreSQL en Kubernetes. Si el backend sigue ejecutándose en Windows, deja activo el túnel:

```powershell
kubectl port-forward --namespace klukstore service/postgres 5434:5432
```

En `.env`, usa `DB_HOST=127.0.0.1` y `DB_PORT=5434`. Mantén abierta la terminal del túnel mientras el backend necesite conectarse. El nombre `postgres` solo resuelve dentro del clúster Kubernetes.

### Neon

El proyecto está vinculado a la rama predeterminada `production`. Desde la raíz del repositorio, ejecuta `npm ci` una vez y luego `npm run start:backend:neon` para iniciar el backend con `DATABASE_URL` de Neon. No copies credenciales manualmente. Como TypeORM sincroniza el esquema automáticamente, crea y selecciona una rama de desarrollo con `neon checkout dev --create` antes de hacer pruebas que puedan modificar datos o estructura; las ramas nuevas caducan después de siete días con la configuración actual.

### Iniciar el backend

En otra terminal, desde la carpeta del backend:

```powershell
npm run start:dev
```

- API: `http://localhost:3000/api`
- Swagger: `http://localhost:3000/api`
- OpenAPI JSON: `http://localhost:3000/api-json`

## Configuración de servicios

### Cloudflare Turnstile

El frontend envía el token de Turnstile y el backend lo verifica con `TURNSTILE_SECRET_KEY`. La clave pública `VITE_TURNSTILE_SITE_KEY` pertenece al `.env` del frontend; no la confundas con la clave secreta del backend.

Después de tres contraseñas incorrectas, el inicio de sesión bloquea temporalmente la cuenta durante quince minutos.

### Recuperación de contraseña por correo

Configura `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` y `FRONTEND_URL` en el `.env`. El token de recuperación se almacena como hash y el enlace vence después de 60 minutos. Si SMTP no está configurado, el backend informa que el servicio de correo no está disponible.

No uses ni compartas tu contraseña normal de correo. Para Gmail, utiliza una contraseña de aplicación cuando esté disponible.

## Operaciones disponibles

| Método | Endpoint | Acceso | Función |
| --- | --- | --- | --- |
| `GET` | `/api/cart` | Usuario autenticado | Consultar el carrito y su total |
| `POST` | `/api/cart/items` | Usuario autenticado | Agregar un producto al carrito |
| `PATCH` | `/api/cart/items/:id` | Propietario | Cambiar la cantidad |
| `DELETE` | `/api/cart/items/:id` | Propietario | Quitar un producto |
| `POST` | `/api/orders/checkout` | Usuario autenticado | Crear el pedido y descontar stock |
| `GET` | `/api/orders/mine` | Usuario autenticado | Consultar el historial propio |
| `GET` | `/api/orders` | Administrador | Consultar todos los pedidos |
| `GET` | `/api/orders/reports` | Administrador | Consultar los reportes del negocio |
| `PATCH` | `/api/orders/:id/status` | Administrador | Actualizar el estado del pedido |
| `GET` | `/api/access-logs` | Administrador | Consultar los eventos de acceso recientes |

Swagger contiene la documentación completa de cuerpos, parámetros, respuestas y autenticación.

## Seed de desarrollo

`GET /api/seed` vuelve a crear datos de prueba y puede eliminar cambios existentes en la base. Es un endpoint destructivo: úsalo únicamente en desarrollo y nunca en una base con datos que deban conservarse.

## Scripts

| Comando | Función |
| --- | --- |
| `npm run start:dev` | Iniciar con recarga automática |
| `npm run build` | Compilar el backend |
| `npm run start` | Ejecutar la compilación |
| `npm test` | Ejecutar pruebas unitarias |
| `npm run test:e2e` | Ejecutar pruebas end-to-end |
