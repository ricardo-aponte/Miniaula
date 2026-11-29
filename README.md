# MiniAula — Plataforma de Cursos Cortos (Mini LMS)

Proyecto final de **Ingeniería Web 2**. Plataforma web de cursos cortos con dos roles (**Instructor** y **Estudiante**), avance secuencial de lecciones validado en servidor y cuestionarios calificados en el backend sin exponer nunca las respuestas correctas.

---

## Arquitectura del repositorio

- `api/` — Backend REST en **Node.js + Express 5 + Sequelize 6 + PostgreSQL 16 + Zod + JWT + bcrypt**.
- `frontend/` — SPA en **React 19 + Vite 8 + React Router + React Hook Form + Zod + Axios + Tailwind CSS v4**, servida en Docker con **Nginx**.
- `docker-compose.yml` — Orquesta los 3 servicios (`db`, `api`, `frontend`) con volumen persistente `postgres_data`.

---

## Cómo levantar el proyecto completo con Docker

Único requisito: **Docker Desktop** (o Docker Engine + Docker Compose).

1. *(Opcional)* Copiar el archivo de variables de entorno en la raíz y ajustar secretos si deseas valores distintos a los de desarrollo:

   ```bash
   cp .env.example .env
   ```

2. Construir y levantar los 3 servicios (PostgreSQL, API con migraciones automáticas y Frontend con Nginx):

   ```bash
   docker compose up --build
   ```

3. En otra terminal, cargar los datos iniciales de prueba (seeders idempotentes):

   ```bash
   docker compose exec api pnpm db:seed
   ```

4. Abrir en el navegador:
   - **Aplicación Web**: `http://localhost:5173`
   - **Healthcheck API**: `http://localhost:3000/api/health`

Para detener los contenedores conservando los datos:

```bash
docker compose down
```

Para reiniciar la base de datos desde cero (borra el volumen):

```bash
docker compose down -v
```

---

## Usuarios de prueba (Seeders)

Contraseña para todas las cuentas demo: **`Demo1234`**

| Rol | Nombre | Email | Datos precargados |
| --- | --- | --- | --- |
| Instructor | Ana Torres | `ana@miniaula.com` | Dueña de *Fundamentos de Desarrollo Web* y *Bases de Datos Relacionales* |
| Instructor | Carlos Ruiz | `carlos@miniaula.com` | Dueño de *Diseño de Experiencia de Usuario* |
| Estudiante | Juan Pérez | `juan@miniaula.com` | Inscrito en 2 cursos (lección 1 completada) |
| Estudiante | María López | `maria@miniaula.com` | Inscrita en 2 cursos; en *Fundamentos de Desarrollo Web* completó 4 lecciones (cuestionario desbloqueado) |
| Estudiante | Pedro Gómez | `pedro@miniaula.com` | Inscrito en 2 cursos (lección 1 completada) |

El seeder crea **3 cursos publicados**, **15 lecciones** (5 por curso, con al menos un cuestionario cada uno) y **7 preguntas**.

---

## Variables de entorno

Plantilla en [`.env.example`](.env.example) (y en `api/.env.example` / `frontend/.env.example` para desarrollo local):

| Variable | Valor por defecto | Descripción |
| --- | --- | --- |
| `DB_USER` | `postgres` | Usuario de PostgreSQL |
| `DB_PASSWORD` | `postgres` | Contraseña de PostgreSQL |
| `DB_NAME` | `miniaula` | Nombre de la base de datos |
| `DB_PORT` | `5434` | Puerto expuesto en el host para PostgreSQL |
| `API_PORT` | `3000` | Puerto expuesto en el host para la API |
| `FRONTEND_PORT` | `5173` | Puerto expuesto en el host para el frontend (Nginx) |
| `NODE_ENV` | `development` | Entorno de ejecución de la API |
| `JWT_SECRET` | *(cambiar)* | Clave secreta para firmar tokens JWT |
| `JWT_EXPIRES_IN` | `7d` | Expiración del token JWT |
| `PASSWORD_RESET_TTL_MINUTES` | `30` | Vigencia del token de recuperación de contraseña |
| `CORS_ORIGIN` | `http://localhost:5173` | Origen permitido por CORS |
| `VITE_API_URL` | `/api` | URL base consumida por el frontend (Nginx hace proxy de `/api` a `api:3000`) |

---

## Documentación de la API

Importar la colección de Postman ubicada en:

- [`api/postman/miniaula.postman_collection.json`](api/postman/miniaula.postman_collection.json)

La colección incluye todos los endpoints mínimos (`/auth`, `/users`, `/cursos`, `/instructor`, `/lecciones`, `/preguntas`, `/inscripciones`) y scripts que guardan automáticamente `instructorToken`, `estudianteToken` e IDs creados.

---

## Ampliación del modelo de datos

Además de las 6 entidades base (`usuarios`, `cursos`, `lecciones`, `preguntas`, `inscripciones`, `progresos`), se añadió la tabla `tokens_recuperacion` (`TokenRecuperacion`) para soportar recuperación segura de contraseña mediante tokens de un solo uso con expiración, almacenando únicamente su hash SHA-256.

---

