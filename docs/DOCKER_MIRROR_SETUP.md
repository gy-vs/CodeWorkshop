# Docker 镜像源配置指南

## 问题
Docker 无法从 Docker Hub 拉取镜像，出现网络连接错误（EOF）。

## 解决方案

### 方案 1: 配置 Docker 镜像加速器（推荐）

#### macOS / Windows
1. 打开 Docker Desktop
2. 进入 Settings > Docker Engine
3. 添加以下配置：

```json
{
  "registry-mirrors": [
    "https://docker.mirrors.ustc.edu.cn",
    "https://hub-mirror.c.163.com",
    "https://mirror.baidubce.com"
  ]
}
```

4. 点击 "Apply & Restart"

#### Linux
编辑 `/etc/docker/daemon.json`：

```json
{
  "registry-mirrors": [
    "https://docker.mirrors.ustc.edu.cn",
    "https://hub-mirror.c.163.com",
    "https://mirror.baidubce.com"
  ]
}
```

然后重启 Docker：
```bash
sudo systemctl restart docker
```

### 方案 2: 使用国内镜像仓库

修改 Dockerfile，使用阿里云或腾讯云镜像：

#### 阿里云镜像
```dockerfile
FROM registry.cn-hangzhou.aliyuncs.com/acs/node:20-alpine AS builder
```

#### 腾讯云镜像
```dockerfile
FROM ccr.ccs.tencentyun.com/library/node:20-alpine AS builder
```

### 方案 3: 手动拉取镜像

```bash
# 使用国内镜像源拉取
docker pull registry.cn-hangzhou.aliyuncs.com/acs/node:20-alpine
docker tag registry.cn-hangzhou.aliyuncs.com/acs/node:20-alpine node:20-alpine

docker pull registry.cn-hangzhou.aliyuncs.com/acs/nginx:alpine
docker tag registry.cn-hangzhou.aliyuncs.com/acs/nginx:alpine nginx:alpine
```

## 验证配置

```bash
# 查看 Docker 配置
docker info | grep -A 10 "Registry Mirrors"

# 测试拉取镜像
docker pull node:20-alpine
```
