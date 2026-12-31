FROM node:24-alpine
WORKDIR /app
COPY package.json server.js ./
COPY test ./test
USER node
CMD ["node", "server.js"]
