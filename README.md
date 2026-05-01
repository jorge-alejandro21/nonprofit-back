# Backend - Sistema de Donaciones en Especie

Backend desarrollado con Node.js, Express, TypeScript y MongoDB para el Sistema de Donaciones en Especie.

## 🚀 Tecnologías Utilizadas

- **Node.js** - Entorno de ejecución
- **Express** - Framework web
- **TypeScript** - Superset de JavaScript con tipado estático
- **MongoDB** - Base de datos NoSQL
- **Mongoose** - ODM para MongoDB
- **JWT** - Autenticación con tokens
- **bcryptjs** - Hash de contraseñas
- **express-validator** - Validación de datos

## 📁 Estructura del Proyecto

```
src/
├── config/          # Configuración (base de datos, etc.)
├── controllers/     # Controladores (lógica de negocio)
├── middleware/      # Middlewares (autenticación, validación)
├── models/          # Modelos de Mongoose
└── routes/          # Rutas de la API
```

## 🛠️ Instalación

1. Instalar dependencias:
```bash
npm install
```

2. Crear archivo `.env` basado en `.env.example`:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/sistema-donaciones
JWT_SECRET=tu_secret_key_super_segura_aqui
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

3. Asegurarse de que MongoDB esté corriendo

4. Ejecutar en modo desarrollo:
```bash
npm run dev
```

5. Construir para producción:
```bash
npm run build
npm start
```

## 📋 Endpoints de la API

### Autenticación (`/api/auth`)
- `POST /register` - Registro de usuario
- `POST /login` - Inicio de sesión
- `GET /me` - Obtener usuario actual
- `PUT /users/:id` - Actualizar usuario
- `POST /logout` - Cerrar sesión

### Donaciones (`/api/donaciones`)
- `GET /` - Obtener todas las donaciones
- `GET /:id` - Obtener donación por ID
- `POST /` - Crear donación (donantes y admin)
- `PUT /:id` - Actualizar donación
- `DELETE /:id` - Eliminar donación
- `POST /:id/asignar` - Asignar donación

### Solicitudes (`/api/solicitudes`)
- `GET /` - Obtener todas las solicitudes
- `GET /:id` - Obtener solicitud por ID
- `POST /` - Crear solicitud (fundaciones)
- `PUT /:id` - Actualizar solicitud
- `DELETE /:id` - Eliminar solicitud

### Inventario (`/api/inventario`)
- `GET /` - Obtener inventario (fundaciones)
- `GET /:id` - Obtener item por ID
- `POST /` - Agregar item al inventario
- `PUT /:id` - Actualizar item

### Mensajes (`/api/mensajes`)
- `GET /` - Obtener mensajes
- `GET /:id` - Obtener mensaje por ID
- `POST /` - Crear mensaje
- `PUT /:id/leer` - Marcar como leído

### Administración (`/api/admin`)
- `GET /usuarios` - Obtener todos los usuarios
- `GET /usuarios/:id` - Obtener usuario por ID
- `PUT /usuarios/:id` - Actualizar usuario
- `DELETE /usuarios/:id` - Eliminar usuario
- `GET /fundaciones` - Obtener fundaciones
- `PUT /fundaciones/:id/validar` - Validar fundación
- `GET /voluntarios` - Obtener voluntarios
- `PUT /voluntarios/:id` - Actualizar voluntario

### Reportes (`/api/reportes`)
- `GET /impacto` - Reporte de impacto
- `GET /estadisticas` - Estadísticas generales

## 🔐 Autenticación

Todas las rutas (excepto `/api/auth/register` y `/api/auth/login`) requieren un token JWT en el header:

```
Authorization: Bearer <token>
```

## 📝 Notas

- El backend está configurado para trabajar con el frontend en `http://localhost:5173`
- Las credenciales de ejemplo del frontend funcionan con este backend
- MongoDB debe estar corriendo antes de iniciar el servidor

