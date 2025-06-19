FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

FROM node:20-alpine

WORKDIR /app

RUN npm install -g serve

COPY --from=builder /app/dist ./dist

RUN addgroup -g 1001 -S nodejs && adduser -S react -u 1001
RUN chown -R react:nodejs /app
USER react

EXPOSE 3000

CMD ["serve", "-s", "dist", "-l", "3000"]
