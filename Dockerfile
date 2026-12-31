FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY index.html ./
COPY css ./css
COPY js ./js
COPY photos ./photos
COPY places ./places
COPY server ./server
RUN mkdir -p data/backups && chown -R node:node data
USER node
EXPOSE 3000
CMD ["node", "server/index.js"]
