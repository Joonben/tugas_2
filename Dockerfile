# Tahap 1: instal dependency (cek nodejs.org bahwa versi ini masih LTS)
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Tahap 2: image akhir
FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src
COPY public ./public
COPY admin ./admin
# Jalankan sebagai non-root
USER node
EXPOSE 3000
CMD ["node", "src/app.js"]
