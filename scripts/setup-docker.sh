#!/bin/bash
# Docker 镜像加速器一键配置脚本

echo "=========================================="
echo "Docker 镜像加速器配置脚本"
echo "=========================================="
echo ""

# 检测操作系统
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo "检测到 macOS 系统"
    echo ""
    echo "请按照以下步骤配置 Docker Desktop："
    echo ""
    echo "1. 打开 Docker Desktop"
    echo "2. 点击右上角的设置图标（齿轮）"
    echo "3. 选择 'Docker Engine'"
    echo "4. 在 JSON 配置中添加以下内容："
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
    echo "5. 点击 'Apply & Restart' 按钮"
    echo "6. 等待 Docker 重启完成"
    echo ""
    echo "配置完成后，运行以下命令启动项目："
    echo "  docker-compose up --build -d"
    echo ""
    
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    echo "检测到 Linux 系统"
    echo ""
    
    DOCKER_DAEMON="/etc/docker/daemon.json"
    
    # 检查是否有 sudo 权限
    if ! sudo -n true 2>/dev/null; then
        echo "需要 sudo 权限来配置 Docker"
        echo ""
    fi
    
    # 备份现有配置
    if [ -f "$DOCKER_DAEMON" ]; then
        echo "备份现有配置到 ${DOCKER_DAEMON}.bak"
        sudo cp "$DOCKER_DAEMON" "${DOCKER_DAEMON}.bak"
    fi
    
    # 创建配置目录（如果不存在）
    sudo mkdir -p /etc/docker
    
    # 写入配置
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
    sudo systemctl daemon-reload
    sudo systemctl restart docker
    
    echo ""
    echo "✅ Docker 镜像加速器配置完成！"
    echo ""
    echo "验证配置："
    docker info | grep -A 10 "Registry Mirrors" || echo "配置可能未生效，请检查 Docker 服务状态"
    echo ""
    echo "现在可以运行以下命令启动项目："
    echo "  docker-compose up --build -d"
    
else
    echo "未识别的操作系统: $OSTYPE"
    echo "请手动配置 Docker 镜像加速器"
    echo "详细说明请查看 docs/DOCKER_MIRROR_SETUP.md"
fi

echo ""
echo "=========================================="
