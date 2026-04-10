#!/bin/bash
# Docker 环境检查脚本

echo "=========================================="
echo "Docker 环境检查"
echo "=========================================="
echo ""

# 检查 Docker 是否安装
if ! command -v docker &> /dev/null; then
    echo "❌ Docker 未安装"
    echo "请先安装 Docker Desktop: https://www.docker.com/products/docker-desktop"
    exit 1
else
    echo "✅ Docker 已安装"
    docker --version
fi

echo ""

# 检查 Docker 是否运行
if ! docker info &> /dev/null; then
    echo "❌ Docker 未运行"
    echo ""
    echo "请按照以下步骤操作："
    echo "1. 打开 Docker Desktop 应用"
    echo "2. 等待 Docker 完全启动（状态栏显示 'Docker Desktop is running'）"
    echo "3. 重新运行此脚本检查"
    exit 1
else
    echo "✅ Docker 正在运行"
fi

echo ""

# 检查 Docker Compose
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose 未安装"
    exit 1
else
    echo "✅ Docker Compose 已安装"
    if command -v docker-compose &> /dev/null; then
        docker-compose --version
    else
        docker compose version
    fi
fi

echo ""

# 检查 Docker 镜像加速器配置
echo "检查 Docker 镜像加速器配置..."
if docker info 2>/dev/null | grep -q "Registry Mirrors"; then
    echo "✅ Docker 镜像加速器已配置"
    docker info | grep -A 10 "Registry Mirrors"
else
    echo "⚠️  Docker 镜像加速器未配置（可能导致镜像拉取慢）"
    echo "运行 ./scripts/setup-docker.sh 进行配置"
fi

echo ""

# 测试拉取镜像
echo "测试拉取基础镜像..."
if docker pull --platform linux/arm64 node:20-alpine &> /dev/null; then
    echo "✅ node:20-alpine 镜像拉取成功"
else
    echo "❌ node:20-alpine 镜像拉取失败"
    echo "请检查网络连接或配置 Docker 镜像加速器"
fi

echo ""

echo "=========================================="
echo "检查完成"
echo "=========================================="
echo ""
echo "如果所有检查都通过，可以运行："
echo "  docker-compose up --build -d"
