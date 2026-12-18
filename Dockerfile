FROM node:22-alpine
WORKDIR /app
COPY package.json .
RUN npm install --omit=dev
COPY services/common.js .
ARG SERVICE
COPY services/${SERVICE}.js service.js
USER node
CMD ["node","service.js"]
