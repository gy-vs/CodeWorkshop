#!/bin/bash
# 一键启动脚本

echo "=========================================="
echo "启动项目"
echo "=========================================="
echo ""

# 检查 Docker 是否运行
if ! docker info &> /dev/null; then
    echo "❌ Docker 未运行"
    echo "请先启动 Docker Desktop"
    exit 1
fi

echo "✅ Docker 正在运行"
echo ""

# 停止并删除旧容器
echo "清理旧容器..."
docker-compose down 2>/dev/null

# 构建并启动
echo "构建并启动服务..."
docker-compose up --build -d

# 等待服务启动
echo ""
echo "等待服务启动..."
sleep 5

# 检查服务状态
echo ""
echo "服务状态："
docker-compose ps

echo ""
echo "=========================================="
echo "启动完成！"
echo "=========================================="
echo ""
echo "访问地址："
echo "  前端：http://localhost:8081"
echo "  后端：http://localhost:3000"
echo ""
echo "查看日志："
echo "  docker-compose logs -f"
echo ""
echo "停止服务："
echo "  docker-compose down"
echo ""
