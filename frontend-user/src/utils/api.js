// API工具函数
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

// 通用请求函数
async function request(url, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    })
    
    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(data.error || '请求失败')
    }
    
    return data
  } catch (error) {
    console.error('API请求错误:', error)
    throw error
  }
}

// 用户认证API
export const authAPI = {
  // 发送验证码
  sendVerifyCode(email) {
    return request('/api/auth/send-verify-code', {
      method: 'POST',
      body: JSON.stringify({ email })
    })
  },
  
  // 用户注册
  register(data) {
    return request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  },
  
  // 用户登录
  login(email, password) {
    return request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    })
  },
  
  // 重置密码
  resetPassword(data) {
    return request('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }
}

// 代码执行API
export const codeAPI = {
  // 执行代码
  execute(code, language) {
    return request('/api/code/execute', {
      method: 'POST',
      body: JSON.stringify({ code, language })
    })
  },
  
  // 保存代码版本
  saveVersion(userId, problemId, code, description) {
    return request('/api/code/save-version', {
      method: 'POST',
      body: JSON.stringify({ userId, problemId, code, description })
    })
  },
  
  // 获取代码版本列表
  getVersions(userId, problemId) {
    return request(`/api/code/versions?userId=${userId}&problemId=${problemId}`)
  },

  // 删除代码版本
  deleteVersion(userId, problemId, versionId) {
    return request('/api/code/version', {
      method: 'DELETE',
      body: JSON.stringify({ userId, problemId, versionId })
    })
  }
}

// 笔记API
export const noteAPI = {
  // 保存笔记
  save(userId, chapterId, content) {
    return request('/api/notes/save', {
      method: 'POST',
      body: JSON.stringify({ userId, chapterId, content })
    })
  },
  
  // 获取笔记
  get(userId, chapterId) {
    return request(`/api/notes/get?userId=${userId}&chapterId=${chapterId}`)
  }
}

// 用户API
export const userAPI = {
  // 获取用户信息
  getInfo(userId) {
    return request(`/api/user/info?userId=${userId}`)
  },
  
  // 更新用户信息
  update(userId, data) {
    return request('/api/user/update', {
      method: 'POST',
      body: JSON.stringify({ userId, ...data })
    })
  }
}

// 讨论区API
export const discussionAPI = {
  // 获取讨论列表
  getList(params = {}) {
    const { courseId, page = 1, limit = 10, sort = 'latest' } = params
    let url = `/api/discussions?page=${page}&limit=${limit}&sort=${sort}`
    if (courseId) {
      url += `&courseId=${courseId}`
    }
    return request(url)
  },
  
  // 获取热门讨论（首页用）
  getHot(limit = 5) {
    return request(`/api/discussions/hot?limit=${limit}`)
  },
  
  // 获取单个讨论详情
  getDetail(id) {
    return request(`/api/discussions/${id}`)
  },
  
  // 发布新讨论
  create(data) {
    return request('/api/discussions', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  },
  
  // 点赞/取消点赞
  toggleLike(id, userId) {
    return request(`/api/discussions/${id}/like`, {
      method: 'POST',
      body: JSON.stringify({ userId })
    })
  },
  
  // 发布回复
  reply(id, data) {
    return request(`/api/discussions/${id}/reply`, {
      method: 'POST',
      body: JSON.stringify(data)
    })
  },
  
  // 获取回复列表
  getReplies(id) {
    return request(`/api/discussions/${id}/replies`)
  },
  
  // 删除讨论
  delete(id, userId) {
    return request(`/api/discussions/${id}`, {
      method: 'DELETE',
      body: JSON.stringify({ userId })
    })
  }
}

// 获取当前用户ID（从localStorage）
export function getCurrentUserId() {
  if (typeof window !== 'undefined' && window.localStorage) {
    const userStr = localStorage.getItem('currentUser')
    if (userStr) {
      try {
        const user = JSON.parse(userStr)
        return user.id
      } catch (e) {
        return null
      }
    }
  }
  return null
}

// 保存当前用户信息
export function setCurrentUser(user) {
  if (typeof window !== 'undefined' && window.localStorage) {
    localStorage.setItem('currentUser', JSON.stringify(user))
  }
}

// 清除当前用户信息
export function clearCurrentUser() {
  if (typeof window !== 'undefined' && window.localStorage) {
    localStorage.removeItem('currentUser')
  }
}
