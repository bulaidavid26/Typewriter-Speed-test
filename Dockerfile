FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY ["Typewriter Speed Test.html", "./Typewriter Speed Test.html"]
COPY server.js ./
COPY logo.svg ./

EXPOSE 3000

CMD ["node", "server.js"]
