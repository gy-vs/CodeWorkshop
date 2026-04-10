# Docker 构建调试指南

## 问题诊断

如果 Docker 构建失败，请按以下步骤排查：

### 1. 查看详细错误日志

```bash
# 构建并查看完整日志
docker-compose build --no-cache frontend-user 2>&1 | tee build.log

# 查看错误部分
grep -A 20 "npm install" build.log
```

### 2. 本地测试依赖安装

```bash
cd frontend-user
chmod +x test-deps.sh
./test-deps.sh
```

### 3. 常见问题

#### 问题 1: CodeMirror 依赖版本不兼容
**解决方案：** 使用更稳定的版本号

#### 问题 2: 网络问题（npm registry 访问受限）
**解决方案：** 在 Dockerfile 中添加 npm registry 配置：
```dockerfile
RUN npm config set registry https://registry.npmmirror.com
```

#### 问题 3: Node.js 版本不兼容
**解决方案：** 检查 CodeMirror 6 的 Node.js 版本要求

### 4. 备选方案

如果 CodeMirror 6 安装持续失败，可以考虑：

1. **使用 CDN 方式加载 CodeMirror**
2. **回退到增强版 textarea 编辑器**
3. **使用其他轻量级编辑器库**

### 5. 获取详细错误信息

运行以下命令获取完整的构建日志：

```bash
docker-compose build --progress=plain --no-cache frontend-user 2>&1 | tee full-build.log
```

然后查看 `full-build.log` 文件中的错误信息。
