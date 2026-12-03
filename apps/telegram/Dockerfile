# ---- Build stage ----
FROM node:22-alpine AS build

WORKDIR /app

# Пустая строка => запросы идут same-origin, nginx проксирует /auth на backend.
# Для абсолютного URL переопределить: --build-arg VITE_API_URL=https://...
ARG VITE_API_URL=""
ENV VITE_API_URL=$VITE_API_URL

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

RUN npm run build

# ---- Serve stage ----
FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
