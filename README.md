# K-LukStore

Aplicación web de comercio electrónico para **K-LukStore**, desarrollada con un frontend en React y un backend REST en NestJS. Los clientes pueden consultar el catálogo, registrarse y comprar productos; los administradores pueden gestionar productos, pedidos y usuarios. La aplicación almacena los datos en PostgreSQL y el frontend se comunica con el backend mediante una API REST.

## Estructura del proyecto

```text
FinalProyect - Desarrollo WEB - Backend/
├── Backend-Nest- Mi_tienda_virtual/   # API NestJS, PostgreSQL y WebSocket
├── Frontend-React- Mi_tienda_virtual/ # Aplicación React con Vite
└── README.md                          # Esta guía
```

## Tecnologías principales

### Backend

- NestJS 10
- TypeScript
- PostgreSQL 14
- TypeORM
- JWT y Passport para autenticación
- Swagger para documentación de la API
- Socket.IO para mensajes en tiempo real
- Docker Compose para PostgreSQL

### Frontend

- React 19
- TypeScript
- Vite
- React Router
- TanStack React Query
- Zustand
- Axios
- Tailwind CSS
- React Hook Form

## Requisitos previos

- Node.js 20.19 o posterior, requerido por Vite 7. El backend todavía declara `17.x` en su `package.json`; esa declaración está desactualizada.
- npm o Yarn.
- Docker Desktop con Docker Compose disponible.
- Git, si se clona el proyecto desde un repositorio.

## Instalación

Desde la carpeta raíz del proyecto, instala las dependencias de cada aplicación.

### 1. Configurar el backend

```powershell
cd "Backend-Nest- Mi_tienda_virtual"
Copy-Item .env.template .env
npm ci
```

Edita el archivo `.env`. El template usa `DB_PORT=5432`, pero Docker Compose publica PostgreSQL en el puerto local `5433`; cambia `DB_PORT` a `5433` para esta modalidad:

> El archivo `docker-compose.yaml` publica el puerto interno `5432` de PostgreSQL como `5433` en el equipo local. Si utilizas una instalación local de PostgreSQL en el puerto `5432`, puedes conservar ese puerto y no levantar el contenedor.

Si conectas el backend local a PostgreSQL en Minikube mediante `kubectl port-forward`, usa `DB_HOST=127.0.0.1` y `DB_PORT=5434`, y mantén abierto el túnel descrito en la [guía de Kubernetes](./Backend-Nest-%20Mi_tienda_virtual/k8s/README.md).

### Neon

Neon está vinculado a la rama predeterminada `production`. Desde la raíz del repositorio, instala las dependencias de integración y ejecuta el backend con las variables de esa rama:

```powershell
npm ci
npm run start:backend:neon
```

El comando usa `DATABASE_URL` de Neon sin mostrar ni copiar las credenciales al `.env` del backend. Como el backend sincroniza el esquema automáticamente, evita usar la rama `production` para pruebas que puedan modificar el esquema o los datos. Si necesitas un entorno aislado, crea y selecciona una rama de desarrollo con `neon checkout dev --create` antes de iniciar la aplicación; la configuración actual hace que las ramas nuevas caduquen después de siete días.

### 2. Configurar el frontend

En otra terminal, desde la carpeta raíz:

```powershell
cd "Frontend-React- Mi_tienda_virtual"
Copy-Item .env.template .env
npm ci
```

Configura el archivo `.env` del frontend con la URL del backend y la clave pública de Turnstile:

```env
VITE_API_URL=http://localhost:3000/api
VITE_TURNSTILE_SITE_KEY=tu-clave-publica
```

No subas los archivos `.env` al repositorio. Usa los archivos `.env.template` como referencia y configura los secretos únicamente en tu entorno local o en el gestor de secretos correspondiente.

## Ejecución en desarrollo

### 1. Levantar PostgreSQL

Desde la carpeta del backend:

```powershell
cd "Backend-Nest- Mi_tienda_virtual"
docker compose up -d
```

Para comprobar el estado del contenedor:

```powershell
docker compose ps
```

> La carpeta `Backend-Nest- Mi_tienda_virtual/postgres` contiene los datos persistidos de PostgreSQL. No elimines esa carpeta si necesitas conservar la base de datos local.

### 2. Iniciar la API

En una terminal ubicada en la carpeta del backend:

```powershell
npm run start:dev
```

La API estará disponible en:

- API base: `http://localhost:3000/api`
- Documentación Swagger: `http://localhost:3000/api`
- Documento OpenAPI en JSON: `http://localhost:3000/api-json`
- Archivos estáticos: `http://localhost:3000`

### 3. Cargar datos iniciales (opcional)

Con el backend en ejecución, puedes usar un navegador o un cliente HTTP:

```text
GET http://localhost:3000/api/seed
```

**Advertencia:** el endpoint público de seed es destructivo: recrea datos de productos y usuarios e invalida tokens existentes. Úsalo solo en una base de desarrollo que puedas restablecer.

### 4. Levantar el frontend

En otra terminal:

```powershell
cd "Frontend-React- Mi_tienda_virtual"
npm run dev
```

Vite mostrará la URL local, normalmente:

```text
http://localhost:5173
```

Para probar las funciones de la tienda, inicia el backend antes de usar el frontend y asegúrate de que `VITE_API_URL` apunte a esa API.

## Funcionalidades

- Catálogo de productos y consulta por género.
- Detalle de producto mediante slug y selección de talla.
- Registro con indicador de fortaleza de contraseña, inicio de sesión con Cloudflare Turnstile y bloqueo temporal después de tres intentos fallidos.
- Rutas protegidas para usuarios autenticados.
- Panel administrativo para listar, crear, editar y eliminar productos de forma lógica.
- Carga y servicio de imágenes de productos.
- Carrito persistente por usuario, cálculo de totales, checkout con control transaccional de stock, historial personal y gestión administrativa de pedidos.
- Endpoint de seed para preparar datos de demostración.
- Historial de accesos y reportes administrativos descargables en PDF.
- Gateway WebSocket para mensajes en tiempo real.

## Rutas principales del frontend

| Ruta                  | Descripción                    |
| --------------------- | ------------------------------ |
| `/`                   | Catálogo principal              |
| `/product/:idSlug`    | Detalle de producto            |
| `/gender/:gender`     | Productos filtrados por género |
| `/auth/login`         | Inicio de sesión                |
| `/auth/register`      | Registro de usuario            |
| `/auth/forgot-password` | Solicitar recuperación de contraseña |
| `/auth/reset-password` | Restablecer contraseña         |
| `/cart`               | Carrito protegido              |
| `/orders`             | Historial de pedidos           |
| `/profile`            | Edición del perfil             |
| `/admin`              | Panel administrativo protegido |
| `/admin/products`     | Gestión de productos           |
| `/admin/products/:id` | Edición de producto            |
| `/admin/orders`       | Gestión de pedidos             |
| `/admin/users`        | Gestión de usuarios            |
| `/admin/access-logs`  | Historial de accesos           |

## Módulos principales del backend

| Módulo        | Responsabilidad                                   |
| ------------- | ------------------------------------------------- |
| `products`    | Productos y operaciones del catálogo              |
| `auth`        | Registro, inicio de sesión, JWT, roles y protección de rutas |
| `orders`      | Carrito persistente, checkout e historial          |
| `users`       | Perfil y gestión administrativa de usuarios        |
| `files`       | Carga y consulta de imágenes                       |
| `seed`        | Carga de datos iniciales                          |
| `messages-ws` | Comunicación mediante WebSocket                   |
| `common`      | DTOs y funcionalidades compartidas                |

## Scripts disponibles

### Backend

Ejecuta los comandos dentro de `Backend-Nest- Mi_tienda_virtual`:

```powershell
npm run start:dev # Desarrollo con recarga automática
npm run build     # Compilar la aplicación
npm run start     # Ejecutar la compilación
npm run lint      # Ejecutar ESLint (el script aplica correcciones)
npm test          # Ejecutar las pruebas unitarias
npm run test:e2e  # Ejecutar las pruebas end-to-end
```

### Frontend

Ejecuta los comandos dentro de `Frontend-React- Mi_tienda_virtual`:

```powershell
npm run dev      # Servidor de desarrollo
npm run build    # Verificar TypeScript y crear la compilación
npm run preview  # Previsualizar la compilación
npm run lint     # Ejecutar ESLint
```

## Flujo recomendado de trabajo

1. Levantar PostgreSQL con Docker Compose o utilizar PostgreSQL en Minikube con el túnel activo.
2. Iniciar el backend en el puerto `3000`.
3. Ejecutar el seed solo si la base de datos está vacía o se necesitan datos de demostración; recuerda que es destructivo.
4. Iniciar el frontend con Vite.
5. Abrir la URL de Vite y verificar que `VITE_API_URL` apunte al backend.

## Solución de problemas comunes

### El backend no puede conectarse a PostgreSQL

- Confirma que el contenedor `klukStoreDB` esté activo con `docker compose ps`.
- Para Docker Compose, verifica `DB_HOST=localhost` y `DB_PORT=5433`.
- Para PostgreSQL en Minikube con el túnel activo, usa `DB_HOST=127.0.0.1` y `DB_PORT=5434`.
- Comprueba que `DB_NAME`, `DB_USERNAME` y `DB_PASSWORD` coincidan con la configuración del contenedor.

### El frontend no carga productos

- Confirma que el backend esté ejecutándose en `http://localhost:3000`.
- Comprueba `VITE_API_URL=http://localhost:3000/api`.
- Reinicia Vite después de modificar el archivo `.env`, porque las variables se leen al iniciar el servidor.

### Las imágenes no aparecen

- Verifica que el backend esté activo.
- Comprueba que las imágenes se encuentren en `Backend-Nest- Mi_tienda_virtual/static/products`.
- Revisa la consola del navegador y la URL generada para los archivos del producto.

## Seguridad

Los valores del `.env.template` son solo para desarrollo. En producción debes utilizar una contraseña de base de datos y un `JWT_SECRET` nuevos, no exponerlos en el repositorio y configurar `STAGE=prod` junto con los valores de infraestructura correspondientes.
