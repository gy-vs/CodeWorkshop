# 基于Vue的编程教学互动网站

## 1. How to Run

### 使用Docker Compose运行（推荐）

**一键启动（最简单）：**

```bash
# 确保 Docker Desktop 已启动，然后运行：
./start.sh
```

**手动启动：**

```bash
# 1. 确保 Docker Desktop 已启动

# 2. 构建并启动所有服务
docker-compose up --build -d

# 3. 查看服务状态
docker-compose ps

# 4. 查看日志
docker-compose logs -f

# 5. 停止所有服务
docker-compose down
```

### 本地开发运行

#### 后端服务
```bash
cd backend
npm install
npm start
# 服务运行在 http://localhost:3000
```

#### 前端应用
```bash
cd frontend-user
npm install
npm run dev
# 服务运行在 http://localhost:3000
```

## 2. Services

项目包含以下服务：

| 服务名称 | 端口 | 说明 | 访问地址 |
|---------|------|------|---------|
| backend | 3000 | 后端API服务 | http://localhost:3000 |
| backend | 3001 | WebSocket协作服务 | ws://localhost:3001 |
| frontend-user | 8081 | 前端应用 | http://localhost:8081 |

### 服务说明

- **backend**: Node.js + Express 后端服务，提供REST API接口和WebSocket协作服务
- **frontend-user**: Vue 3 前端应用，包含登录注册、首页、编程实验室、课程学习、个人中心等5个核心页面

### Docker镜像说明

所有Dockerfile均使用多阶段构建，基础镜像支持跨平台（ARM和X86）：
- 前端项目：`node:20-alpine` (构建阶段) + `nginx:alpine` (运行阶段)
- 后端项目：`node:20-alpine`

可以使用以下命令验证镜像是否支持ARM架构：
```bash
docker pull --platform linux/arm64 node:20-alpine
docker pull --platform linux/arm64 nginx:alpine
```

## 3. 测试账号

### 预置测试账号（可直接登录）

| 邮箱 | 密码 | 角色 |
|------|------|------|
| test@example.com | 123456 | 学生 |
| teacher@example.com | 123456 | 教师 |
| enterprise@example.com | 123456 | 企业用户 |

### 测试流程

1. 访问前端应用：http://localhost:8081
2. **方式一：使用预置账号登录**
   - 直接使用上表中的邮箱和密码登录
   - 无需注册，可直接体验所有功能

3. **方式二：注册新账号**
   - 点击"注册"标签
   - 输入邮箱，点击"发送验证码"
   - 查看浏览器控制台获取验证码（开发环境会显示）
   - 填写完整信息并选择角色完成注册
   - 注册成功后自动切换到登录页面

4. 登录后可以体验所有功能：
   - 首页浏览和轮播图（点击可跳转到对应课程章节）
   - 编程实验室代码编辑和真实执行
   - 课程学习和笔记保存
   - 个人中心数据查看
   - 代码版本管理

### 功能测试

- ✅ 登录/注册功能（模拟验证码）
- ✅ 首页轮播图切换（点击跳转到对应课程章节）
- ✅ 编程实验室代码编辑和运行
- ✅ 课程学习视频播放
- ✅ 个人中心数据展示
- ✅ 所有交互效果（15+种）

---

## 项目结构

```
├── backend/                 # 后端服务
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
├── frontend-user/           # 前端应用
│   ├── Dockerfile
│   ├── src/
│   │   ├── components/     # 公共组件
│   │   ├── views/          # 页面组件
│   │   ├── router/         # 路由配置
│   │   ├── utils/          # 工具函数
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
├── docs/                    # 项目文档
│   ├── DEBUG_DOCKER.md     # Docker调试指南
│   ├── DOCKER_MIRROR_SETUP.md  # Docker镜像加速配置
│   └── TROUBLESHOOTING.md  # 故障排除指南
├── scripts/                 # 实用脚本
│   ├── check-docker.sh     # Docker环境检查
│   ├── check-syntax.sh     # 代码语法检查
│   ├── fix-docker-mirror.sh # Docker镜像修复
│   └── setup-docker.sh     # Docker安装配置
├── docker-compose.yml       # Docker Compose配置
├── start.sh                 # 一键启动脚本
├── .gitignore              # Git忽略文件
└── README.md               # 项目说明
```

## 功能特性

### 1. 登录/注册页面
- ✅ 邮箱验证码注册
- ✅ 角色选择（学生/教师/企业用户）
- ✅ 忘记密码/重置功能
- ✅ 初次使用引导
- ✅ 代码背景动画
- ✅ 暗色/亮色主题切换

### 2. 首页
- ✅ 轮播图切换效果（与课程章节关联，点击可跳转到对应章节）
- ✅ 个性化学习路径推荐
- ✅ 热门课程/技术栈展示
- ✅ 编程挑战赛入口（含倒计时）
- ✅ 社区热门讨论
- ✅ 学习进度追踪
- ✅ 快速开始编码练习
- ✅ 随机切换图片效果

### 3. 互动编程实验室
- ✅ 多语言支持（JavaScript/TypeScript/Python/Java/C++）
- ✅ 增强版代码编辑器（行号、格式化、主题切换）
- ✅ 代码运行/调试控制台
- ✅ 分屏视图（代码/结果/题目说明）
- ✅ 代码保存与版本管理
- ✅ 实时协作编辑
- ✅ 题目搜索功能

### 4. 课程学习页面
- ✅ 课程章节导航
- ✅ 视频教程+实时编码结合
- ✅ 知识点卡片与示例
- ✅ 章节练习题
- ✅ 学习笔记功能
- ✅ 讨论区（每节课对应讨论）
- ✅ 时间轴展示效果

### 5. 个人中心/学习仪表板
- ✅ 学习概览仪表板（学习时长、进度、成就）
- ✅ 我的课程/学习路径
- ✅ 代码练习记录
- ✅ 项目作品集
- ✅ 收藏的知识点
- ✅ 学习报告与分析
- ✅ 账户设置与偏好
- ✅ 上传头像效果
- ✅ 图片放大预览效果

## 交互效果

所有页面都包含以下15+种交互效果：
1. ✅ 导航栏效果（响应式、下拉菜单）
2. ✅ 图文混排效果
3. ✅ 列表展示效果
4. ✅ 倒计时效果
5. ✅ 隔行换色效果
6. ✅ 展开隐藏效果
7. ✅ 随机切换图片效果
8. ✅ 返回顶部效果
9. ✅ 列表搜索效果
10. ✅ 显示更多效果
11. ✅ 下拉菜单联动效果
12. ✅ 模态框弹窗效果
13. ✅ 时间轴展示效果
14. ✅ 图片放大预览效果
15. ✅ 上传头像效果
16. ✅ 轮播图切换效果（首页，点击跳转课程）
17. ✅ 点击事件
18. ✅ 时间年月日显示效果

## 技术实现

### Vue特性使用
- ✅ 文本插值 `{{ }}`
- ✅ 条件渲染 `v-if`
- ✅ 列表渲染 `v-for`
- ✅ 属性绑定 `v-bind` / `:`
- ✅ 事件绑定 `v-on` / `@`
- ✅ 计算属性 `computed`
- ✅ 监听属性 `watch`

### 组件系统
- ✅ 组件声明
- ✅ 父组件向子组件传值（props）
- ✅ 子组件向父组件传值（$emit）

### 路由功能
- ✅ Vue Router配置
- ✅ 5个页面路由跳转
- ✅ 路由导航守卫

## 注意事项

- 图片和视频使用外部链接（Unsplash, YouTube等）
- 后端提供REST API和WebSocket协作服务
- 部分数据存储在localStorage中，支持后端数据同步
- 主题切换功能已实现，可在导航栏切换
- Docker镜像支持ARM和X86架构，可在Apple Silicon Mac上运行
- 页面布局优化，内容自适应展示，减少不必要的滚动

## 浏览器支持

- Chrome (推荐)
- Firefox
- Safari
- Edge

## 开发工具

- Vue 3
- Vue Router 4
- Vite
- Node.js 20
- Docker & Docker Compose
- 原生CSS（支持暗色主题）
