# Multi-stage build pour application React + Vite

# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

# Copier les fichiers de dépendances
COPY package.json package-lock.json* pnpm-lock.yaml* yarn.lock* ./
RUN npm ci

# Copier le code source
COPY . .

# Build de l'application
RUN npm run build

# Stage 2: Production - servir les fichiers statiques avec Nginx
 FROM nginx:alpine

 # Copier les fichiers buildés
 COPY --from=builder /app/dist /usr/share/nginx/html

 # Copier la configuration Nginx personnalisée
 COPY nginx.conf /etc/nginx/conf.d/default.conf

 # Exposer le port 80
 EXPOSE 80

 # Démarrer Nginx
 CMD ["nginx", "-g", "daemon off;"]
