# Tienda Vintage

<p align="center">
  <img src="frontend/src/assets/logo_tienda_vintage.jpg" alt="Logo Tienda Vintage" width="160">
</p>

Panel de administración full-stack para una tienda de ropa vintage: gestión de productos, pedidos y usuarios, con autenticación por JWT y precios en guaraníes y dólares usando una cotización en tiempo real.

Proyecto integrador del curso **Integración Full-Stack (Node.js y React)** del Centro de Innovación TIC FPUNA–KOICA, 2026.

## Funcionalidades

- **Autenticación:** registro, inicio de sesión y perfil. Contraseñas hasheadas con bcrypt y sesiones con JWT.
- **Rutas protegidas:** middleware en el backend y guards de ruta en el frontend.
- **Productos:** listar, crear, editar y eliminar, con control de stock.
- **Pedidos:** creación con varios productos (relación N:N mediante `DetallePedido`) y seguimiento de estado.
- **Usuarios:** administración de usuarios con roles (`user` / `admin`).
- **Cotización del dólar:** consumo de una API externa con caché y respaldo, para mostrar precios en doble moneda.
- **Validaciones** de formularios en el frontend y en el backend.

## Stack

| Capa | Tecnologías |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, React Router, Axios, Bootstrap |
| Backend | Node.js, Express 5, TypeScript, Prisma ORM |
| Base de datos | PostgreSQL |
| Seguridad | JWT (jsonwebtoken), bcrypt |
| API externa | ExchangeRate-API (open.er-api.com) |

## Estructura

```
tienda-vintage/
├── backend/          API REST (Express + Prisma)
│   ├── prisma/       Esquema y migraciones de la base de datos
│   └── src/          controllers, routes, middlewares, services, utils
├── frontend/         Aplicación React (Vite)
│   └── src/          pages, components, context, utils
└── docs/             Presentación y reflexión final del proyecto
```

## Endpoints principales

| Método | Ruta | Descripción |
| --- | --- | --- |
| POST | `/api/auth/registro` | Registrar usuario |
| POST | `/api/auth/login` | Iniciar sesión y obtener token |
| GET | `/api/auth/perfil` | Perfil del usuario autenticado |
| GET/POST/PUT/DELETE | `/api/productos` | CRUD de productos |
| GET/POST/PUT/DELETE | `/api/pedidos` | CRUD de pedidos |
| GET/POST/PUT/DELETE | `/api/usuarios` | CRUD de usuarios |
| GET | `/api/cotizacion` | Cotización actual del dólar |

Todas las rutas, salvo registro y login, requieren el encabezado `Authorization: Bearer <token>`.

## Cómo correrlo localmente

Requisitos: Node.js 20 o superior y PostgreSQL.

**1. Backend**

```bash
cd backend
npm install
cp .env.example .env        # completar DATABASE_URL y JWT_SECRET
npx prisma migrate dev      # crea las tablas
npm run dev                 # http://localhost:3000
```

**2. Frontend** (en otra terminal)

```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

## Documentación

- [Presentación del proyecto](docs/Presentacion_Tienda_Vintage.pdf)
- [Reflexión final](docs/Reflexion_Final_Tienda_Vintage.pdf)

## Autora

**Rebecca Caballero** · [github.com/rbcita](https://github.com/rbcita)
