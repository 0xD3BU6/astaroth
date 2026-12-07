# Express + Prisma API
FROM node:20-alpine

WORKDIR /app

# Install deps first for better layer caching
COPY package*.json ./
RUN npm install

# Prisma schema is needed to generate the client
COPY prisma ./prisma
RUN npx prisma generate

COPY . .

EXPOSE 1050
CMD ["npm", "start"]
