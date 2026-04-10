#!/bin/bash
# 测试依赖安装脚本

echo "=== 测试 npm 依赖安装 ==="
echo ""

# 检查 Node 版本
echo "Node 版本:"
node --version
echo ""

# 检查 npm 版本
echo "npm 版本:"
npm --version
echo ""

# 清理缓存
echo "清理 npm 缓存..."
npm cache clean --force
echo ""

# 尝试安装依赖
echo "开始安装依赖..."
npm install --legacy-peer-deps 2>&1 | tee npm-install.log

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ 依赖安装成功！"
else
    echo ""
    echo "❌ 依赖安装失败！"
    echo ""
    echo "错误日志（最后 50 行）："
    tail -50 npm-install.log
    exit 1
fi
