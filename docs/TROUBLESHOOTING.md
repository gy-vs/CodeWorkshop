# 故障排除指南

## 常见问题

### 1. Docker 权限错误

**错误信息：**
```
permission denied while trying to connect to the Docker daemon socket
```

**解决方案：**

#### macOS
1. 打开 Docker Desktop 应用
2. 等待 Docker 完全启动（状态栏显示 'Docker Desktop is running'）
3. 如果仍然失败，重启 Docker Desktop

#### Linux
```bash
# 将当前用户添加到 docker 组
sudo usermod -aG docker $USER

# 重新登录或执行
newgrp docker

# 验证
docker ps
```

### 2. Docker 镜像拉取失败

**错误信息：**
```
failed to resolve source metadata for docker.io/library/node:20-alpine
```

**解决方案：**

1. 配置 Docker 镜像加速器：
   ```bash
   ./scripts/setup-docker.sh
   ```

2. 手动拉取镜像：
   ```bash
   docker pull node:20-alpine
   docker pull nginx:alpine
   ```

### 3. 构建失败

**错误信息：**
```
npm install 失败
npm run build 失败
```

**解决方案：**

1. 检查网络连接
2. 确保 npm 镜像源配置正确（已自动配置为国内镜像）
3. 查看详细错误日志：
   ```bash
   docker-compose build --no-cache frontend-user 2>&1 | tee build.log
   ```

### 4. 端口被占用

**错误信息：**
```
Bind for 0.0.0.0:8081 failed: port is already allocated
```

**解决方案：**

1. 检查端口占用：
   ```bash
   # macOS/Linux
   lsof -i :8081
   lsof -i :3000
   ```

2. 停止占用端口的进程，或修改 `docker-compose.yml` 中的端口映射

### 5. 容器启动后立即退出

**解决方案：**

1. 查看容器日志：
   ```bash
   docker-compose logs frontend-user
   docker-compose logs backend
   ```

2. 检查 Dockerfile 中的 CMD 命令是否正确

### 6. 无法访问服务

**检查步骤：**

1. 确认容器正在运行：
   ```bash
   docker-compose ps
   ```

2. 检查端口映射：
   ```bash
   docker-compose ps
   # 应该看到：
   # frontend-user  0.0.0.0:8081->80/tcp
   # backend        0.0.0.0:3000->3000/tcp
   ```

3. 测试连接：
   ```bash
   curl http://localhost:8081
   curl http://localhost:3000
   ```

## 诊断命令

```bash
# 检查 Docker 环境
./scripts/check-docker.sh

# 查看所有容器状态
docker-compose ps

# 查看实时日志
docker-compose logs -f

# 查看特定服务日志
docker-compose logs -f frontend-user
docker-compose logs -f backend

# 重新构建（不使用缓存）
docker-compose build --no-cache

# 停止并删除所有容器
docker-compose down

# 清理所有资源（包括镜像）
docker-compose down --rmi all

# 进入容器调试
docker-compose exec frontend-user sh
docker-compose exec backend sh
```

## 获取帮助

如果以上方法都无法解决问题，请提供以下信息：

1. 操作系统版本
2. Docker 版本：`docker --version`
3. 完整错误日志：`docker-compose logs > error.log`
4. 构建日志：`docker-compose build 2>&1 | tee build.log`
