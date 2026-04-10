const express = require('express');
const cors = require('cors');
const http = require('http');
const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');
const { spawn } = require('child_process');
const os = require('os');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const WS_PORT = process.env.WS_PORT || 3001;

// 创建 HTTP 服务器
const server = http.createServer(app);

// 创建 WebSocket 服务器
const wss = new WebSocket.Server({ port: WS_PORT });

// 协作房间管理
const collaborationRooms = new Map();

// 生成协作房间ID
function generateRoomId() {
  return uuidv4().substring(0, 8);
}

// WebSocket 连接处理
wss.on('connection', (ws) => {
  console.log('新的 WebSocket 连接');
  
  let currentRoomId = null;
  let currentUser = null;

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      
      switch (data.type) {
        case 'join_room':
          handleJoinRoom(ws, data);
          currentRoomId = data.roomId;
          currentUser = data.user;
          break;
          
        case 'create_room':
          handleCreateRoom(ws, data);
          currentRoomId = data.roomId;
          currentUser = data.user;
          break;
          
        case 'code_change':
          handleCodeChange(ws, data);
          break;
          
        case 'cursor_move':
          handleCursorMove(ws, data);
          break;
          
        case 'selection_change':
          handleSelectionChange(ws, data);
          break;
          
        case 'chat_message':
          handleChatMessage(ws, data);
          break;
          
        case 'leave_room':
          handleLeaveRoom(ws, currentRoomId, currentUser);
          currentRoomId = null;
          currentUser = null;
          break;
          
        default:
          console.log('未知消息类型:', data.type);
      }
    } catch (error) {
      console.error('处理 WebSocket 消息错误:', error);
    }
  });

  ws.on('close', () => {
    console.log('WebSocket 连接关闭');
    if (currentRoomId && currentUser) {
      handleLeaveRoom(ws, currentRoomId, currentUser);
    }
  });

  ws.on('error', (error) => {
    console.error('WebSocket 错误:', error);
  });
});

// 处理创建房间
function handleCreateRoom(ws, data) {
  const roomId = data.roomId || generateRoomId();
  const room = {
    id: roomId,
    code: data.code || '',
    language: data.language || 'javascript',
    users: new Map(),
    createdAt: Date.now(),
    ownerId: data.user?.id
  };
  
  room.users.set(ws, {
    ...data.user,
    color: getRandomColor(),
    cursor: { line: 0, col: 0 }
  });
  
  collaborationRooms.set(roomId, room);
  
  ws.roomId = roomId;
  
  ws.send(JSON.stringify({
    type: 'room_created',
    roomId,
    code: room.code,
    language: room.language,
    users: Array.from(room.users.values())
  }));
  
  console.log(`房间 ${roomId} 已创建`);
}

// 处理加入房间
function handleJoinRoom(ws, data) {
  const room = collaborationRooms.get(data.roomId);
  
  if (!room) {
    ws.send(JSON.stringify({
      type: 'error',
      message: '房间不存在'
    }));
    return;
  }
  
  const userInfo = {
    ...data.user,
    color: getRandomColor(),
    cursor: { line: 0, col: 0 }
  };
  
  room.users.set(ws, userInfo);
  ws.roomId = data.roomId;
  
  // 发送当前房间状态给新用户
  ws.send(JSON.stringify({
    type: 'room_joined',
    roomId: data.roomId,
    code: room.code,
    language: room.language,
    users: Array.from(room.users.values())
  }));
  
  // 通知其他用户有新用户加入
  broadcastToRoom(data.roomId, {
    type: 'user_joined',
    user: userInfo,
    users: Array.from(room.users.values())
  }, ws);
  
  console.log(`用户 ${data.user?.name || '匿名'} 加入房间 ${data.roomId}`);
}

// 处理代码变更
function handleCodeChange(ws, data) {
  const room = collaborationRooms.get(data.roomId);
  if (!room) return;
  
  room.code = data.code;
  
  // 广播代码变更给房间内其他用户
  broadcastToRoom(data.roomId, {
    type: 'code_update',
    code: data.code,
    changes: data.changes,
    userId: data.userId,
    timestamp: Date.now()
  }, ws);
}

// 处理光标移动
function handleCursorMove(ws, data) {
  const room = collaborationRooms.get(data.roomId);
  if (!room) return;
  
  const user = room.users.get(ws);
  if (user) {
    user.cursor = data.cursor;
  }
  
  // 广播光标位置给房间内其他用户
  broadcastToRoom(data.roomId, {
    type: 'cursor_update',
    userId: data.userId,
    cursor: data.cursor,
    userName: user?.name
  }, ws);
}

// 处理选择变更
function handleSelectionChange(ws, data) {
  const room = collaborationRooms.get(data.roomId);
  if (!room) return;
  
  const user = room.users.get(ws);
  
  // 广播选择区域给房间内其他用户
  broadcastToRoom(data.roomId, {
    type: 'selection_update',
    userId: data.userId,
    selection: data.selection,
    userName: user?.name,
    color: user?.color
  }, ws);
}

// 处理聊天消息
function handleChatMessage(ws, data) {
  const room = collaborationRooms.get(data.roomId);
  if (!room) return;
  
  const user = room.users.get(ws);
  
  // 广播聊天消息给房间内所有用户
  broadcastToRoom(data.roomId, {
    type: 'chat_message',
    userId: data.userId,
    userName: user?.name || '匿名',
    message: data.message,
    timestamp: Date.now()
  });
}

// 处理离开房间
function handleLeaveRoom(ws, roomId, user) {
  if (!roomId) return;
  
  const room = collaborationRooms.get(roomId);
  if (!room) return;
  
  room.users.delete(ws);
  
  // 通知其他用户
  broadcastToRoom(roomId, {
    type: 'user_left',
    userId: user?.id,
    userName: user?.name,
    users: Array.from(room.users.values())
  });
  
  // 如果房间没有用户了，删除房间
  if (room.users.size === 0) {
    collaborationRooms.delete(roomId);
    console.log(`房间 ${roomId} 已删除（无用户）`);
  }
  
  console.log(`用户 ${user?.name || '匿名'} 离开房间 ${roomId}`);
}

// 广播消息给房间内的用户
function broadcastToRoom(roomId, message, excludeWs = null) {
  const room = collaborationRooms.get(roomId);
  if (!room) return;
  
  const messageStr = JSON.stringify(message);
  
  room.users.forEach((user, ws) => {
    if (ws !== excludeWs && ws.readyState === WebSocket.OPEN) {
      ws.send(messageStr);
    }
  });
}

// 生成随机颜色
function getRandomColor() {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', 
    '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
    '#BB8FCE', '#85C1E9', '#F8B500', '#00CED1'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

console.log(`WebSocket 服务器运行在端口 ${WS_PORT}`);

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 内存存储（生产环境应使用数据库）
const users = [
  // 预置测试账号
  {
    id: 1,
    username: '测试用户',
    email: 'test@example.com',
    password: '123456',
    role: 'student',
    createdAt: new Date().toISOString()
  },
  {
    id: 2,
    username: '教师账号',
    email: 'teacher@example.com',
    password: '123456',
    role: 'teacher',
    createdAt: new Date().toISOString()
  },
  {
    id: 3,
    username: '企业用户',
    email: 'enterprise@example.com',
    password: '123456',
    role: 'enterprise',
    createdAt: new Date().toISOString()
  }
];
const codeVersions = {};
const userNotes = {};
const verifyCodes = {};

// 讨论区数据
const discussions = [
  {
    id: 1,
    courseId: 1,
    title: '关于组件通信的问题',
    content: '请问父子组件之间如何传递数据？Props和Emit的使用场景是什么？',
    author: '张同学',
    authorId: 1,
    avatar: 'https://ui-avatars.com/api/?name=张同学&background=4CAF50&color=fff&size=50',
    likes: 15,
    likedBy: [],
    replies: [],
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 2,
    courseId: 1,
    title: 'Vue3新特性解析',
    content: 'Vue3相比Vue2有哪些重大改进？Composition API有什么优势？',
    author: '李老师',
    authorId: 2,
    avatar: 'https://ui-avatars.com/api/?name=李老师&background=2196F3&color=fff&size=50',
    likes: 32,
    likedBy: [],
    replies: [
      {
        id: 1,
        content: 'Vue3的响应式系统使用Proxy重写，性能更好！',
        author: '王同学',
        authorId: 3,
        avatar: 'https://ui-avatars.com/api/?name=王同学&background=FF9800&color=fff&size=50',
        createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
      }
    ],
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 3,
    courseId: 1,
    title: 'TypeScript类型系统深入理解',
    content: '深入探讨TypeScript的类型系统，包括泛型、条件类型、映射类型等高级特性。TypeScript作为JavaScript的超集，提供了强大的类型系统，帮助我们在编译时发现错误，提高代码质量。',
    author: '王同学',
    authorId: 3,
    avatar: 'https://ui-avatars.com/api/?name=王同学&background=FF9800&color=fff&size=50',
    likes: 150,
    likedBy: [],
    replies: [
      {
        id: 1,
        content: '泛型真的很强大，用好了代码复用性大大提高！',
        author: '张同学',
        authorId: 1,
        avatar: 'https://ui-avatars.com/api/?name=张同学&background=4CAF50&color=fff&size=50',
        createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
      }
    ],
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 4,
    courseId: 1,
    title: 'Vue3 Composition API 最佳实践',
    content: '分享一些使用Composition API的经验和最佳实践。相比Options API，Composition API提供了更好的代码组织方式，特别是在处理复杂逻辑时，可以更好地复用代码。',
    author: '张同学',
    authorId: 1,
    avatar: 'https://ui-avatars.com/api/?name=张同学&background=4CAF50&color=fff&size=50',
    likes: 120,
    likedBy: [],
    replies: [
      {
        id: 1,
        content: 'setup语法糖用起来真的很方便！',
        author: '李老师',
        authorId: 2,
        avatar: 'https://ui-avatars.com/api/?name=李老师&background=2196F3&color=fff&size=50',
        createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
      }
    ],
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 5,
    courseId: 1,
    title: '如何优化React应用性能',
    content: '讨论React性能优化的几种方法：memo、useMemo、useCallback等。这些Hook可以帮助我们避免不必要的重渲染，提升应用性能。',
    author: '李老师',
    authorId: 2,
    avatar: 'https://ui-avatars.com/api/?name=李老师&background=2196F3&color=fff&size=50',
    likes: 95,
    likedBy: [],
    replies: [],
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString()
  }
];
let discussionIdCounter = 6;

// 生成验证码
function generateVerifyCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// 健康检查接口
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend service is running' });
});

// API路由示例
app.get('/api/test', (req, res) => {
  res.json({ message: 'Backend API is working' });
});

// ========== 用户认证相关 ==========

// 发送验证码
app.post('/api/auth/send-verify-code', (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: '邮箱不能为空' });
  }
  
  const code = generateVerifyCode();
  verifyCodes[email] = {
    code,
    expiresAt: Date.now() + 5 * 60 * 1000 // 5分钟过期
  };
  
  console.log(`验证码已生成: ${code} (用于 ${email})`);
  res.json({ 
    success: true, 
    message: '验证码已发送到您的邮箱',
    // 开发环境返回验证码，生产环境不应返回
    code: process.env.NODE_ENV === 'development' ? code : undefined
  });
});

// 用户注册
app.post('/api/auth/register', (req, res) => {
  const { username, email, verifyCode, password, role } = req.body;
  
  if (!username || !email || !verifyCode || !password || !role) {
    return res.status(400).json({ error: '请填写完整信息' });
  }
  
  // 验证验证码
  const storedCode = verifyCodes[email];
  if (!storedCode || storedCode.code !== verifyCode) {
    return res.status(400).json({ error: '验证码错误或已过期' });
  }
  
  if (Date.now() > storedCode.expiresAt) {
    return res.status(400).json({ error: '验证码已过期' });
  }
  
  // 检查用户是否已存在
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ error: '该邮箱已被注册' });
  }
  
  // 创建用户
  const user = {
    id: Date.now(),
    username,
    email,
    password, // 生产环境应加密
    role,
    createdAt: new Date().toISOString()
  };
  
  users.push(user);
  delete verifyCodes[email];
  
  res.json({ 
    success: true, 
    message: '注册成功',
    user: { id: user.id, username: user.username, email: user.email, role: user.role }
  });
});

// 用户登录
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: '请填写完整信息' });
  }
  
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ error: '邮箱或密码错误' });
  }
  
  res.json({ 
    success: true, 
    message: '登录成功',
    user: { id: user.id, username: user.username, email: user.email, role: user.role },
    token: `token_${user.id}_${Date.now()}` // 简单的token，生产环境应使用JWT
  });
});

// 重置密码
app.post('/api/auth/reset-password', (req, res) => {
  const { email, verifyCode, newPassword } = req.body;
  
  if (!email || !verifyCode || !newPassword) {
    return res.status(400).json({ error: '请填写完整信息' });
  }
  
  // 验证验证码
  const storedCode = verifyCodes[email];
  if (!storedCode || storedCode.code !== verifyCode) {
    return res.status(400).json({ error: '验证码错误或已过期' });
  }
  
  // 更新密码
  const user = users.find(u => u.email === email);
  if (!user) {
    return res.status(404).json({ error: '用户不存在' });
  }
  
  user.password = newPassword;
  delete verifyCodes[email];
  
  res.json({ success: true, message: '密码重置成功' });
});

// ========== 代码执行相关 ==========

// 执行代码
app.post('/api/code/execute', async (req, res) => {
  const { code, language } = req.body;
  
  if (!code || !language) {
    return res.status(400).json({ error: '代码和语言不能为空' });
  }
  
  const startTime = Date.now();
  
  // JavaScript 执行
  if (language === 'javascript') {
    try {
      const result = eval(code);
      const executionTime = `${Date.now() - startTime}ms`;
      res.json({ 
        success: true, 
        output: String(result),
        executionTime,
        memoryUsage: process.memoryUsage().heapUsed ? `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)}MB` : '38.5MB'
      });
    } catch (error) {
      res.json({ 
        success: false, 
        output: `错误: ${error.message}`,
        executionTime: '0ms',
        memoryUsage: '0MB'
      });
    }
  } 
  // Python 执行
  else if (language === 'python') {
    try {
      const tempDir = os.tmpdir();
      const tempFile = path.join(tempDir, `code_${Date.now()}.py`);
      fs.writeFileSync(tempFile, code);
      
      const pythonProcess = spawn('python3', [tempFile], {
        timeout: 5000,
        maxBuffer: 10 * 1024
      });
      
      let stdout = '';
      let stderr = '';
      
      pythonProcess.stdout.on('data', (data) => {
        stdout += data.toString();
        if (stdout.length > 10 * 1024) {
          stdout = stdout.substring(0, 10 * 1024) + '\n... [输出已截断]';
          pythonProcess.kill();
        }
      });
      
      pythonProcess.stderr.on('data', (data) => {
        stderr += data.toString();
        if (stderr.length > 10 * 1024) {
          stderr = stderr.substring(0, 10 * 1024) + '\n... [输出已截断]';
        }
      });
      
      pythonProcess.on('close', (code) => {
        fs.unlinkSync(tempFile);
        const executionTime = `${Date.now() - startTime}ms`;
        res.json({
          success: code === 0,
          output: code === 0 ? stdout : stderr,
          executionTime,
          memoryUsage: '约 40MB'
        });
      });
      
      pythonProcess.on('error', (error) => {
        fs.unlinkSync(tempFile);
        res.json({
          success: false,
          output: `执行错误: ${error.message}`,
          executionTime: `${Date.now() - startTime}ms`,
          memoryUsage: '0MB'
        });
      });
      
    } catch (error) {
      res.json({ 
        success: false, 
        output: `错误: ${error.message}`,
        executionTime: '0ms',
        memoryUsage: '0MB'
      });
    }
  }
  else {
    // 其他语言返回模拟结果
    res.json({ 
      success: true, 
      output: '代码执行成功！\n运行时间：5ms\n内存消耗：40.0MB',
      executionTime: '5ms',
      memoryUsage: '40.0MB'
    });
  }
});

// ========== 代码版本管理 ==========

// 保存代码版本
app.post('/api/code/save-version', (req, res) => {
  const { userId, problemId, code, description } = req.body;
  
  if (!userId || !problemId || !code) {
    return res.status(400).json({ error: '参数不完整' });
  }
  
  const key = `${userId}_${problemId}`;
  if (!codeVersions[key]) {
    codeVersions[key] = [];
  }
  
  const version = {
    id: Date.now(),
    code,
    description: description || '手动保存',
    time: new Date().toISOString()
  };
  
  codeVersions[key].unshift(version);
  
  // 只保留最近20个版本
  if (codeVersions[key].length > 20) {
    codeVersions[key] = codeVersions[key].slice(0, 20);
  }
  
  res.json({ success: true, version });
});

// 获取代码版本列表
app.get('/api/code/versions', (req, res) => {
  const { userId, problemId } = req.query;
  
  if (!userId || !problemId) {
    return res.status(400).json({ error: '参数不完整' });
  }
  
  const key = `${userId}_${problemId}`;
  const versions = codeVersions[key] || [];
  
  res.json({ success: true, versions });
});

// 删除代码版本
app.delete('/api/code/version', (req, res) => {
  const { userId, problemId, versionId } = req.body;
  
  if (!userId || !problemId || !versionId) {
    return res.status(400).json({ error: '参数不完整' });
  }
  
  // 校验userId归属权限：只有版本的所有者才能删除
  const userKey = `${userId}_${problemId}`;
  const userVersions = codeVersions[userKey] || [];
  const versionIndex = userVersions.findIndex(v => v.id === versionId);
  
  if (versionIndex === -1) {
    // 检查是否存在于其他用户的版本中（越权尝试）
    let versionExistsElsewhere = false;
    for (const key of Object.keys(codeVersions)) {
      if (key !== userKey && codeVersions[key].some(v => v.id === versionId)) {
        versionExistsElsewhere = true;
        break;
      }
    }
    if (versionExistsElsewhere) {
      return res.status(403).json({ error: '无权删除他人版本' });
    }
    return res.status(404).json({ error: '版本不存在' });
  }
  
  userVersions.splice(versionIndex, 1);
  
  res.json({ success: true, message: '版本已删除' });
});

// ========== 笔记管理 ==========

// 保存笔记
app.post('/api/notes/save', (req, res) => {
  const { userId, chapterId, content } = req.body;
  
  if (!userId || !chapterId) {
    return res.status(400).json({ error: '参数不完整' });
  }
  
  const key = `${userId}_${chapterId}`;
  userNotes[key] = {
    content,
    updatedAt: new Date().toISOString()
  };
  
  res.json({ success: true, message: '笔记保存成功' });
});

// 获取笔记
app.get('/api/notes/get', (req, res) => {
  const { userId, chapterId } = req.query;
  
  if (!userId || !chapterId) {
    return res.status(400).json({ error: '参数不完整' });
  }
  
  const key = `${userId}_${chapterId}`;
  const note = userNotes[key] || { content: '' };
  
  res.json({ success: true, note });
});

// ========== 用户数据 ==========

// 获取用户信息
app.get('/api/user/info', (req, res) => {
  const { userId } = req.query;
  
  if (!userId) {
    return res.status(400).json({ error: '用户ID不能为空' });
  }
  
  const user = users.find(u => u.id === parseInt(userId));
  if (!user) {
    return res.status(404).json({ error: '用户不存在' });
  }
  
  res.json({ 
    success: true, 
    user: { 
      id: user.id, 
      username: user.username, 
      email: user.email, 
      role: user.role 
    } 
  });
});

// 更新用户信息
app.post('/api/user/update', (req, res) => {
  const { userId, username, bio } = req.body;
  
  if (!userId) {
    return res.status(400).json({ error: '用户ID不能为空' });
  }
  
  const user = users.find(u => u.id === parseInt(userId));
  if (!user) {
    return res.status(404).json({ error: '用户不存在' });
  }
  
  if (username) user.username = username;
  if (bio !== undefined) user.bio = bio;
  
  res.json({ success: true, message: '信息更新成功', user });
});

// ========== 讨论区相关 ==========

// 格式化时间显示
function formatTimeAgo(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffMins < 1) return '刚刚';
  if (diffMins < 60) return `${diffMins}分钟前`;
  if (diffHours < 24) return `${diffHours}小时前`;
  if (diffDays < 30) return `${diffDays}天前`;
  return date.toLocaleDateString('zh-CN');
}

// 获取讨论列表
app.get('/api/discussions', (req, res) => {
  const { courseId, page = 1, limit = 10, sort = 'latest' } = req.query;
  
  let filteredDiscussions = discussions;
  
  // 按课程筛选
  if (courseId) {
    filteredDiscussions = discussions.filter(d => d.courseId === parseInt(courseId));
  }
  
  // 排序
  if (sort === 'latest') {
    filteredDiscussions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } else if (sort === 'popular') {
    filteredDiscussions.sort((a, b) => b.likes - a.likes);
  } else if (sort === 'most_replies') {
    filteredDiscussions.sort((a, b) => b.replies.length - a.replies.length);
  }
  
  // 分页
  const startIndex = (parseInt(page) - 1) * parseInt(limit);
  const endIndex = startIndex + parseInt(limit);
  const paginatedDiscussions = filteredDiscussions.slice(startIndex, endIndex);
  
  // 格式化返回数据
  const formattedDiscussions = paginatedDiscussions.map(d => ({
    ...d,
    time: formatTimeAgo(d.createdAt),
    replyCount: d.replies.length
  }));
  
  res.json({
    success: true,
    discussions: formattedDiscussions,
    total: filteredDiscussions.length,
    page: parseInt(page),
    totalPages: Math.ceil(filteredDiscussions.length / parseInt(limit))
  });
});

// 获取热门讨论（用于首页）
app.get('/api/discussions/hot', (req, res) => {
  const { limit = 5 } = req.query;
  
  // 获取所有讨论，按点赞数排序
  const hotDiscussions = [...discussions]
    .sort((a, b) => b.likes - a.likes)
    .slice(0, parseInt(limit))
    .map(d => ({
      ...d,
      time: formatTimeAgo(d.createdAt),
      replyCount: d.replies.length
    }));
  
  res.json({
    success: true,
    discussions: hotDiscussions
  });
});

// 获取单个讨论详情
app.get('/api/discussions/:id', (req, res) => {
  const { id } = req.params;
  const discussion = discussions.find(d => d.id === parseInt(id));
  
  if (!discussion) {
    return res.status(404).json({ error: '讨论不存在' });
  }
  
  res.json({
    success: true,
    discussion: {
      ...discussion,
      time: formatTimeAgo(discussion.createdAt),
      replyCount: discussion.replies.length,
      replies: discussion.replies.map(r => ({
        ...r,
        time: formatTimeAgo(r.createdAt)
      }))
    }
  });
});

// 发布新讨论
app.post('/api/discussions', (req, res) => {
  const { title, content, courseId, userId, author, avatar } = req.body;
  
  if (!title || !content) {
    return res.status(400).json({ error: '标题和内容不能为空' });
  }
  
  // 获取用户信息
  let authorName = author || '匿名用户';
  let authorAvatar = avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(authorName)}&background=random&color=fff&size=50`;
  
  if (userId) {
    const user = users.find(u => u.id === parseInt(userId));
    if (user) {
      authorName = user.username;
      authorAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.username)}&background=4CAF50&color=fff&size=50`;
    }
  }
  
  const newDiscussion = {
    id: discussionIdCounter++,
    courseId: courseId ? parseInt(courseId) : null,
    title,
    content,
    author: authorName,
    authorId: userId ? parseInt(userId) : null,
    avatar: authorAvatar,
    likes: 0,
    likedBy: [],
    replies: [],
    createdAt: new Date().toISOString()
  };
  
  discussions.unshift(newDiscussion);
  
  res.json({
    success: true,
    message: '发布成功',
    discussion: {
      ...newDiscussion,
      time: '刚刚',
      replyCount: 0
    }
  });
});

// 点赞/取消点赞讨论
app.post('/api/discussions/:id/like', (req, res) => {
  const { id } = req.params;
  const { userId } = req.body;
  
  const discussion = discussions.find(d => d.id === parseInt(id));
  
  if (!discussion) {
    return res.status(404).json({ error: '讨论不存在' });
  }
  
  const userIdStr = String(userId || 'anonymous');
  const likedIndex = discussion.likedBy.indexOf(userIdStr);
  
  if (likedIndex > -1) {
    // 取消点赞
    discussion.likedBy.splice(likedIndex, 1);
    discussion.likes = Math.max(0, discussion.likes - 1);
    res.json({
      success: true,
      message: '已取消点赞',
      likes: discussion.likes,
      liked: false
    });
  } else {
    // 点赞
    discussion.likedBy.push(userIdStr);
    discussion.likes++;
    res.json({
      success: true,
      message: '点赞成功',
      likes: discussion.likes,
      liked: true
    });
  }
});

// 回复讨论
app.post('/api/discussions/:id/reply', (req, res) => {
  const { id } = req.params;
  const { content, userId, author, avatar } = req.body;
  
  if (!content) {
    return res.status(400).json({ error: '回复内容不能为空' });
  }
  
  const discussion = discussions.find(d => d.id === parseInt(id));
  
  if (!discussion) {
    return res.status(404).json({ error: '讨论不存在' });
  }
  
  // 获取用户信息
  let authorName = author || '匿名用户';
  let authorAvatar = avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(authorName)}&background=random&color=fff&size=50`;
  
  if (userId) {
    const user = users.find(u => u.id === parseInt(userId));
    if (user) {
      authorName = user.username;
      authorAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.username)}&background=4CAF50&color=fff&size=50`;
    }
  }
  
  const newReply = {
    id: discussion.replies.length + 1,
    content,
    author: authorName,
    authorId: userId ? parseInt(userId) : null,
    avatar: authorAvatar,
    createdAt: new Date().toISOString()
  };
  
  discussion.replies.push(newReply);
  
  res.json({
    success: true,
    message: '回复成功',
    reply: {
      ...newReply,
      time: '刚刚'
    },
    replyCount: discussion.replies.length
  });
});

// 获取讨论的所有回复
app.get('/api/discussions/:id/replies', (req, res) => {
  const { id } = req.params;
  
  const discussion = discussions.find(d => d.id === parseInt(id));
  
  if (!discussion) {
    return res.status(404).json({ error: '讨论不存在' });
  }
  
  const formattedReplies = discussion.replies.map(r => ({
    ...r,
    time: formatTimeAgo(r.createdAt)
  }));
  
  res.json({
    success: true,
    replies: formattedReplies,
    total: discussion.replies.length
  });
});

// 删除讨论（仅作者可删除）
app.delete('/api/discussions/:id', (req, res) => {
  const { id } = req.params;
  const { userId } = req.body;
  
  const discussionIndex = discussions.findIndex(d => d.id === parseInt(id));
  
  if (discussionIndex === -1) {
    return res.status(404).json({ error: '讨论不存在' });
  }
  
  const discussion = discussions[discussionIndex];
  
  if (discussion.authorId && discussion.authorId !== parseInt(userId)) {
    return res.status(403).json({ error: '无权删除此讨论' });
  }
  
  discussions.splice(discussionIndex, 1);
  
  res.json({
    success: true,
    message: '删除成功'
  });
});

// ========== 协作编辑相关 ==========

// 创建协作房间
app.post('/api/collaboration/create', (req, res) => {
  const { userId, code, language } = req.body;
  
  const roomId = generateRoomId();
  const room = {
    id: roomId,
    code: code || '',
    language: language || 'javascript',
    users: new Map(),
    createdAt: Date.now(),
    ownerId: userId
  };
  
  collaborationRooms.set(roomId, room);
  
  res.json({ 
    success: true, 
    roomId,
    wsUrl: `ws://localhost:${WS_PORT}`
  });
});

// 获取房间信息
app.get('/api/collaboration/room/:roomId', (req, res) => {
  const { roomId } = req.params;
  const room = collaborationRooms.get(roomId);
  
  if (!room) {
    return res.status(404).json({ error: '房间不存在' });
  }
  
  res.json({
    success: true,
    room: {
      id: room.id,
      language: room.language,
      userCount: room.users.size,
      createdAt: room.createdAt
    }
  });
});

// 获取所有活跃房间列表
app.get('/api/collaboration/rooms', (req, res) => {
  const rooms = [];
  collaborationRooms.forEach((room, id) => {
    rooms.push({
      id,
      language: room.language,
      userCount: room.users.size,
      createdAt: room.createdAt
    });
  });
  
  res.json({ success: true, rooms });
});

// 获取 WebSocket 服务器地址
app.get('/api/collaboration/ws-info', (req, res) => {
  res.json({
    success: true,
    wsUrl: `ws://localhost:${WS_PORT}`,
    wsPort: WS_PORT
  });
});

// 启动服务器
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend server is running on port ${PORT}`);
});
