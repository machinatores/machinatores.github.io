FROM node:24-bookworm-slim
WORKDIR /app
COPY --chown=node:node package*.json ./
RUN npm ci --omit=dev && mkdir -p /data && chown node:node /data && chmod 700 /data
COPY --chown=node:node server.js storage.js provision.js index.html ./
COPY --chown=node:node public/ ./public/
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000 DATABASE_PATH=/data/clinicflow.sqlite
USER node
EXPOSE 3000
CMD ["node", "server.js"]
