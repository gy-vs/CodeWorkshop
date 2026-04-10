# 多阶段构建，支持ARM和X86架构
# 验证命令：docker pull --platform linux/arm64 node:20-alpine
FROM node:20-alpine AS builder

WORKDIR /app

# 复制package文件并安装依赖
COPY package*.json ./
RUN npm install --omit=dev

# 复制源代码
COPY . .

# 生产阶段
FROM node:20-alpine

WORKDIR /app

# 从构建阶段复制依赖和代码
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app .

EXPOSE 3000

CMD ["node", "server.js"]
