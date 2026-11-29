FROM node:24-alpine

WORKDIR /app

RUN npm install -g pnpm@11.21.0

# Instalamos dependencias primero para aprovechar la caché de capas de Docker
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# Copiamos el resto del código fuente de la API
COPY . .

EXPOSE 3000

# Ejecuta las migraciones idempotentes y arranca el servidor Express
CMD ["sh", "-c", "pnpm db:migrate && node src/server.js"]
