# React + Vite dev server (containerised for the compose "full" profile).
# For production you'd `npm run build` and serve dist/ via the API or a static host.
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5173
# --host binds 0.0.0.0 so the port is reachable from outside the container
CMD ["npm", "run", "dev", "--", "--host"]
