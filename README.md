<div align="center">

# Marketplace de Arte — Frontend (APIS)

**Aplicación web SPA para exploración, publicación y compraventa de obras y productos artísticos**

</div>

---

## Descripción

Frontend de un **Marketplace de Arte** desarrollado como aplicación de página única (SPA) en React y Vite. Permite explorar galerías y publicaciones destacadas, filtrar obras, consultar perfiles de autores, gestionar favoritos y publicaciones propias, operar un carrito con flujo de checkout multipaso y visualizar métricas e inventario desde un panel de usuario.

La aplicación consume una API REST externa (configurada por defecto en `http://localhost:3000`) mediante Axios con inyección automática de tokens JWT (`Bearer`) almacenados en estado persistente.

---

## Funcionalidades principales

- **Landing y Catálogo (`/`, `/marketplace`, `/gallery`):** presentación animada con obras destacadas, panel de filtros avanzados (`FilterPanel`) y tarjetas de publicación (`CardPubli`).
- **Detalle e Interacción (`/product/:id`, `/publication/:id`, `/authors`):** vista detallada de obras y productos, sistema de comentarios y perfil de autores.
- **Autenticación (`/login`, `/register`):** registro e inicio de sesión con manejo de JWT (`jwt-decode`), contexto de sesión (`AuthContext`) y persistencia en `redux-persist`.
- **Carrito y Checkout multipaso (`/cart`, `/checkout`):** flujo guiado en pasos (`Cart1` a `Cart4`) con persistencia local de ítems.
- **Gestión de usuario (`/profile`, `/favorites`, `/inventory`, `/my-publications`, `/record`):** favoritos, carga y administración de publicaciones con subida de imágenes (`useImageUpload`), inventario e historial de compras.
- **Dashboard y Soporte (`/dashboard`, `/support`):** panel de gestión con tablas de datos (`@mui/x-data-grid`) y sección de soporte.

---

## Stack tecnológico

- **Core:** React `19.1` · Vite `7.1` · React Router DOM `7.9`
- **Estado global y persistencia:** Redux Toolkit (`@reduxjs/toolkit`) · `react-redux` · `redux-persist`
- **UI y animaciones:** Material UI (`@mui/material`, `@mui/icons-material`, `@mui/x-data-grid`) · Tailwind CSS `4.1` · Styled Components · Framer Motion · Lucide React
- **Red y autenticación:** Axios · `jwt-decode`
- **Entorno de contenedores:** Docker Compose + DevContainer (Node.js 22)

---

## Estructura del proyecto

```text
APIS_Frontend/
├── .devcontainer/
│   └── devcontainer.json           # Configuración de DevContainer (puerto 5173)
├── docker-compose.yml              # Servicio frontend en contenedor Node 22
└── marketplace/
    ├── index.html
    ├── package.json                # Dependencias y scripts de Vite/ESLint
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── assets/                 # Recursos estáticos
        ├── components/             # Componentes reutilizables (CardPubli, FilterPanel)
        ├── contexts/               # Contexto de autenticación (AuthContext)
        ├── hooks/                  # Hooks personalizados (useImageUpload, useLogout)
        ├── layout/                 # MainLayout, Navbar y Footer
        ├── pages/                  # Vistas (Landing, Gallery, Cart1..4, Dashboard, etc.)
        ├── redux/                  # Store, cartPersistence y slices por dominio
        ├── routes/                 # Definición de rutas públicas y privadas
        ├── services/               # Cliente Axios (api.js) y servicios por entidad
        └── themes/                 # Tema personalizado de Material UI
```

---

## Instalación y ejecución

### Opción 1: Ejecución local con Node.js

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-usuario/APIS_Frontend.git
cd APIS_Frontend/marketplace

# 2. Instalar dependencias
npm install

# 3. Iniciar servidor de desarrollo
npm run dev
```

La aplicación quedará disponible en `http://localhost:5173`.

### Opción 2: Con Docker Compose

Desde la raíz del repositorio:

```bash
docker compose up
```

Esto levanta el contenedor `marketplace-frontend`, instala dependencias e inicia Vite exponiendo el puerto `5173` en la red `apis_red`.

### Scripts disponibles (dentro de `marketplace/`)

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor de desarrollo con Vite. |
| `npm run build` | Genera el bundle de producción en `dist/`. |
| `npm run preview` | Previsualiza localmente el build de producción. |
| `npm run lint` | Ejecuta ESLint sobre el proyecto. |

---

## Conexión con el Backend

El cliente HTTP en `marketplace/src/services/api.js` apunta por defecto a:

```text
http://localhost:3000
```

Asegurate de tener el servidor backend corriendo en ese puerto (o actualizá `baseURL` en `src/services/api.js`) antes de iniciar sesión o consultar publicaciones.
