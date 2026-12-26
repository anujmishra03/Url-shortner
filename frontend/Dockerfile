# Frontend production image for the URL Shortener (Vite + Nginx)

FROM node:20-alpine AS build

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json ./
RUN npm ci && npm cache clean --force

# Copy source
COPY . .

# Configurable API URL at build time (no source changes required).
# Accepts either an origin (http://localhost:3000) or a full API URL
# (http://localhost:3000/api); the app normalizes the /api suffix.
ARG VITE_API_BASE_URL=http://localhost:3000/api
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

# Optional: public origin used to build short links when the API response omits
# or does not include a valid shortUrl.
ARG VITE_SHORT_URL_BASE_URL=http://localhost:3000
ENV VITE_SHORT_URL_BASE_URL=${VITE_SHORT_URL_BASE_URL}

RUN npm run build

FROM nginx:1.27-alpine AS runtime

# SPA routing config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Static build output
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
