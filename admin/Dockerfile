FROM node:20-alpine
WORKDIR /app
COPY server.js ./
COPY public ./public
ENV PORT=8787 HOST=0.0.0.0
EXPOSE 8787
# 口令哈希 / 密钥 / 备份都在 /app/data（挂卷持久化）
VOLUME ["/app/data"]
CMD ["node", "server.js"]
