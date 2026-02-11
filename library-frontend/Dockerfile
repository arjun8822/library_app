# Stage 1: Building the code
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
ENV NEXT_PUBLIC_API_URL=http://localhost:8000/api
RUN npm run build

# Stage 2: Running the code
FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/src ./src

ENV NEXT_PUBLIC_API_URL=http://localhost:8000/api
ENV NODE_ENV=production

EXPOSE 3000

CMD ["npm", "start"]
