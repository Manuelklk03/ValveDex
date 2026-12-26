# Imagen de ValveDex en tres etapas: instalar, compilar y ejecutar.
# La imagen final solo lleva el servidor de Next.js (output: "standalone"), sin node_modules completo.

# --- Etapa 1: dependencias (exactamente las del lockfile) ---
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# --- Etapa 2: compilar la web ---
# Las fuentes de next/font/google se descargan aquí, así que este paso necesita internet
FROM node:24-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 \
    NEXT_OUTPUT=standalone
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Commit con el que se construye la imagen: /version lo publica para que el pipeline compruebe qué versión corre.
# Va justo antes de compilar para que cambiarlo no invalide las capas anteriores.
ARG COMMIT_SHA=desconocido
ENV COMMIT_SHA=$COMMIT_SHA
# Correo de /colaborar: Next lo incrusta al compilar, así que tiene que llegar como argumento de build.
ARG NEXT_PUBLIC_CONTACT_EMAIL=
ENV NEXT_PUBLIC_CONTACT_EMAIL=$NEXT_PUBLIC_CONTACT_EMAIL
RUN npm run build

# --- Etapa 3: ejecutar ---
FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

# El servidor standalone, los archivos estáticos y las imágenes y modelos de public/
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public

# Sin permisos de administrador dentro del contenedor
USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:3000/ || exit 1

CMD ["node", "server.js"]
