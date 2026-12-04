FROM node:24-alpine

WORKDIR /app

# Copiamos primero los manifiestos para aprovechar la cache de Docker
COPY package*.json ./
RUN npm install

# Copiamos el codigo fuente
COPY . .

EXPOSE 3000

CMD ["sh", "-c", "npx sequelize-cli db:migrate && npm run dev"]
