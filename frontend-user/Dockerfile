# 多阶段构建，支持ARM和X86架构
# 验证命令：docker pull --platform linux/arm64 node:20-alpine
FROM node:20-alpine AS builder

WORKDIR /app

# 复制package文件
COPY package*.json ./

# 配置 npm registry（使用国内镜像加速）
RUN npm config set registry https://registry.npmmirror.com

# 安装依赖
RUN npm install

# 复制源代码
COPY . .

# 构建项目
RUN npm run build

# 生产阶段：使用nginx
# 验证命令：docker pull --platform linux/arm64 nginx:alpine
FROM nginx:alpine

# 复制nginx配置文件
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 复制构建产物
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
