# KLukStore — Frontend

Aplicación web de KLukStore, desarrollada con React, TypeScript y Vite.

## Requisitos

- Node.js `20.19` o posterior.
- npm.
- El backend debe estar disponible en la URL configurada en `VITE_API_URL`.

## Instalación y configuración

Desde la raíz del repositorio:

```powershell
Set-Location ".\Frontend-React- Mi_tienda_virtual"
Copy-Item .env.template .env
npm ci
```

En `.env`, configura la URL de la API y la clave **pública** de Cloudflare Turnstile:

```env
VITE_API_URL=http://localhost:3000/api
VITE_TURNSTILE_SITE_KEY=tu-clave-publica
```

No pongas la clave secreta de Turnstile en el frontend. Esa clave pertenece al `.env` del backend.

## Desarrollo

Inicia el servidor desde esta carpeta:

```powershell
npm run dev
```

Vite muestra la dirección local en la terminal, normalmente `http://localhost:5173`. Si cambias `.env`, reinicia Vite para que cargue los nuevos valores.

## Rutas principales

| Ruta | Función |
| --- | --- |
| `/` | Catálogo |
| `/product/:idSlug` | Detalle del producto |
| `/gender/:gender` | Productos filtrados por género |
| `/auth/login` | Iniciar sesión |
| `/auth/register` | Crear cuenta |
| `/auth/forgot-password` | Solicitar recuperación |
| `/auth/reset-password` | Restablecer contraseña |
| `/cart` | Carrito del usuario |
| `/orders` | Historial de pedidos |
| `/profile` | Perfil del usuario |
| `/admin/products` | Administración de productos |
| `/admin/orders` | Administración de pedidos |
| `/admin/users` | Administración de usuarios |
| `/admin/access-logs` | Historial de accesos |

Las rutas de administración requieren una cuenta con permisos de administrador.

## Compilación y calidad

```powershell
npm run build
npm run lint
npm run preview
```
