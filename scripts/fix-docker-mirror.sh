#!/bin/bash
# Docker 镜像加速器配置脚本

echo "=== 配置 Docker 镜像加速器 ==="
echo ""

# 检测操作系统
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo "检测到 macOS 系统"
    echo ""
    echo "请手动配置 Docker Desktop："
    echo "1. 打开 Docker Desktop"
    echo "2. 进入 Settings > Docker Engine"
    echo "3. 添加以下配置到 JSON 中："
    echo ""
    cat << 'EOF'
{
  "registry-mirrors": [
    "https://docker.mirrors.ustc.edu.cn",
    "https://hub-mirror.c.163.com",
    "https://mirror.baidubce.com"
  ]
}
EOF
    echo ""
    echo "4. 点击 'Apply & Restart'"
    echo ""
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    echo "检测到 Linux 系统"
    echo ""
    
    DOCKER_DAEMON="/etc/docker/daemon.json"
    
    if [ -f "$DOCKER_DAEMON" ]; then
        echo "备份现有配置..."
        sudo cp "$DOCKER_DAEMON" "${DOCKER_DAEMON}.bak"
    fi
    
    echo "配置 Docker 镜像加速器..."
    sudo tee "$DOCKER_DAEMON" > /dev/null << 'EOF'
{
  "registry-mirrors": [
    "https://docker.mirrors.ustc.edu.cn",
    "https://hub-mirror.c.163.com",
    "https://mirror.baidubce.com"
  ]
}
EOF
    
    echo "重启 Docker 服务..."
    sudo systemctl restart docker
    
    echo ""
    echo "✅ Docker 镜像加速器配置完成！"
    echo ""
    echo "验证配置："
    docker info | grep -A 10 "Registry Mirrors"
else
    echo "未识别的操作系统: $OSTYPE"
    echo "请手动配置 Docker 镜像加速器"
fi

echo ""
echo "=== 配置完成 ==="
echo ""
echo "现在可以重新运行："
echo "  docker-compose up --build -d"
