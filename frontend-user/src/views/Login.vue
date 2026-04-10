<template>
  <div class="login-container">
    <!-- 代码背景动画 -->
    <div class="code-background">
      <div class="code-line" v-for="(line, index) in codeLines" :key="index" :style="{ animationDelay: index * 0.1 + 's' }">
        {{ line }}
      </div>
    </div>

    <div class="login-content">
      <div class="login-box">
        <h1 class="login-title">欢迎来到编程学习平台</h1>
        <p class="current-time">当前时间：{{ currentTime }}</p>
        
        <!-- 登录/注册切换 -->
        <div class="tab-switch">
          <button 
            class="tab-btn" 
            :class="{ active: isLogin }"
            @click="switchTab(true)"
          >
            登录
          </button>
          <button 
            class="tab-btn" 
            :class="{ active: !isLogin }"
            @click="switchTab(false)"
          >
            注册
          </button>
        </div>

        <!-- 登录表单 -->
        <div v-if="isLogin" class="form-container">
          <div class="form-group">
            <label>邮箱</label>
            <input 
              type="email" 
              v-model="loginForm.email" 
              class="input"
              placeholder="请输入邮箱"
            />
          </div>
          <div class="form-group">
            <label>密码</label>
            <input 
              type="password" 
              v-model="loginForm.password" 
              class="input"
              placeholder="请输入密码"
            />
          </div>
          <div class="form-group">
            <label class="remember">
              <input type="checkbox" v-model="loginForm.remember" />
              记住我
            </label>
            <a href="#" @click.prevent="showForgotPassword = true" class="forgot-link">忘记密码？</a>
          </div>
          <button class="btn btn-primary" @click="handleLogin">登录</button>
          <div class="guide-tips" v-if="showGuide">
            <h3>初次使用引导</h3>
            <ul>
              <li>选择您的角色（学生/教师/企业用户）</li>
              <li>完成邮箱验证</li>
              <li>设置您的学习偏好</li>
            </ul>
            <button class="btn btn-secondary" @click="showGuide = false">我知道了</button>
          </div>
        </div>

        <!-- 注册表单 -->
        <div v-else class="form-container">
          <div class="form-group">
            <label>用户名</label>
            <input 
              type="text" 
              v-model="registerForm.username" 
              class="input"
              placeholder="请输入用户名"
            />
          </div>
          <div class="form-group">
            <label>邮箱</label>
            <div class="verify-group">
              <input 
                type="email" 
                v-model="registerForm.email" 
                class="input"
                placeholder="请输入邮箱"
              />
              <button 
                class="btn btn-secondary verify-btn"
                @click="sendVerifyCode"
                :disabled="codeCountdown > 0"
              >
                {{ codeCountdown > 0 ? `重新发送(${codeCountdown}s)` : '发送验证码' }}
              </button>
            </div>
          </div>
          <div class="form-group">
            <label>验证码</label>
            <input 
              type="text" 
              v-model="registerForm.verifyCode" 
              class="input"
              placeholder="请输入验证码"
            />
          </div>
          <div class="form-group">
            <label>密码</label>
            <input 
              type="password" 
              v-model="registerForm.password" 
              class="input"
              placeholder="请输入密码"
            />
          </div>
          <div class="form-group">
            <label>确认密码</label>
            <input 
              type="password" 
              v-model="registerForm.confirmPassword" 
              class="input"
              placeholder="请再次输入密码"
            />
          </div>
          <div class="form-group">
            <label>选择角色</label>
            <div class="role-select">
              <label 
                v-for="role in roles" 
                :key="role.value"
                class="role-option"
                :class="{ active: registerForm.role === role.value }"
              >
                <input 
                  type="radio" 
                  :value="role.value" 
                  v-model="registerForm.role"
                />
                <span>{{ role.label }}</span>
              </label>
            </div>
          </div>
          <button class="btn btn-primary" @click="handleRegister">注册</button>
        </div>
      </div>
    </div>

    <!-- 忘记密码模态框 -->
    <Modal 
      v-if="showForgotPassword"
      title="重置密码"
      @close="showForgotPassword = false"
    >
      <div class="forgot-form">
        <div class="form-group">
          <label>邮箱</label>
          <input 
            type="email" 
            v-model="forgotForm.email" 
            class="input"
            placeholder="请输入注册邮箱"
          />
        </div>
        <div class="form-group">
          <label>验证码</label>
          <div class="verify-group">
            <input 
              type="text" 
              v-model="forgotForm.verifyCode" 
              class="input"
              placeholder="请输入验证码"
            />
            <button class="btn btn-secondary verify-btn" @click="sendResetCode">发送验证码</button>
          </div>
        </div>
        <div class="form-group">
          <label>新密码</label>
          <input 
            type="password" 
            v-model="forgotForm.newPassword" 
            class="input"
            placeholder="请输入新密码"
          />
        </div>
        <button class="btn btn-primary" @click="handleResetPassword">重置密码</button>
      </div>
    </Modal>
  </div>
</template>

<script>
import Modal from '../components/Modal.vue'
import * as api from '../utils/api'

export default {
  name: 'Login',
  components: {
    Modal
  },
  data() {
    return {
      isLogin: true,
      showGuide: false,
      showForgotPassword: false,
      currentTime: '',
      codeCountdown: 0,
      codeLines: [
        'function hello() {',
        '  console.log("Hello World");',
        '  return true;',
        '}',
        'const data = [1, 2, 3];',
        'data.map(item => item * 2);',
        'class User {',
        '  constructor(name) {',
        '    this.name = name;',
        '  }',
        '}'
      ],
      loginForm: {
        email: '',
        password: '',
        remember: false
      },
      registerForm: {
        username: '',
        email: '',
        verifyCode: '',
        password: '',
        confirmPassword: '',
        role: 'student'
      },
      forgotForm: {
        email: '',
        verifyCode: '',
        newPassword: ''
      },
      roles: [
        { label: '学生', value: 'student' },
        { label: '教师', value: 'teacher' },
        { label: '企业用户', value: 'enterprise' }
      ]
    }
  },
  computed: {
    // 计算属性：验证注册表单
    isRegisterValid() {
      return this.registerForm.username &&
             this.registerForm.email &&
             this.registerForm.verifyCode &&
             this.registerForm.password &&
             this.registerForm.password === this.registerForm.confirmPassword
    }
  },
  watch: {
    // 监听属性：首次访问显示引导
    isLogin(newVal) {
      if (typeof window !== 'undefined' && window.localStorage) {
        if (!newVal && !localStorage.getItem('hasSeenGuide')) {
          this.showGuide = true
          localStorage.setItem('hasSeenGuide', 'true')
        }
      }
    }
  },
  mounted() {
    this.updateTime()
    if (typeof window !== 'undefined' && window.setInterval) {
      setInterval(this.updateTime, 1000)
    }
  },
  methods: {
    switchTab(isLogin) {
      this.isLogin = isLogin
    },
    updateTime() {
      const now = new Date()
      const year = now.getFullYear()
      const month = String(now.getMonth() + 1).padStart(2, '0')
      const day = String(now.getDate()).padStart(2, '0')
      const hours = String(now.getHours()).padStart(2, '0')
      const minutes = String(now.getMinutes()).padStart(2, '0')
      const seconds = String(now.getSeconds()).padStart(2, '0')
      this.currentTime = `${year}年${month}月${day}日 ${hours}:${minutes}:${seconds}`
    },
    async sendVerifyCode() {
      if (!this.registerForm.email) {
        this.showToast('请先输入邮箱', 'warning')
        return
      }
      
      try {
        const result = await api.authAPI.sendVerifyCode(this.registerForm.email)
        this.showToast(result.message, 'success')
        
        // 开发环境显示验证码
        if (result.code) {
          console.log('验证码:', result.code)
          this.showToast(`验证码: ${result.code} (开发环境)`, 'info')
        }
        
        this.codeCountdown = 60
        if (typeof window !== 'undefined' && window.setInterval) {
          const timer = setInterval(() => {
            this.codeCountdown--
            if (this.codeCountdown <= 0) {
              clearInterval(timer)
            }
          }, 1000)
        }
      } catch (error) {
        this.showToast(error.message || '发送验证码失败', 'error')
      }
    },
    async sendResetCode() {
      if (!this.forgotForm.email) {
        this.showToast('请先输入邮箱', 'warning')
        return
      }
      
      try {
        const result = await api.authAPI.sendVerifyCode(this.forgotForm.email)
        this.showToast(result.message, 'success')
        
        // 开发环境显示验证码
        if (result.code) {
          console.log('验证码:', result.code)
          this.showToast(`验证码: ${result.code} (开发环境)`, 'info')
        }
      } catch (error) {
        this.showToast(error.message || '发送验证码失败', 'error')
      }
    },
    async handleLogin() {
      if (!this.loginForm.email || !this.loginForm.password) {
        this.showToast('请填写完整信息', 'warning')
        return
      }
      
      try {
        const result = await api.authAPI.login(this.loginForm.email, this.loginForm.password)
        this.showToast(result.message, 'success')
        
        // 保存用户信息
        if (result.user) {
          api.setCurrentUser(result.user)
        }
        
        if (typeof window !== 'undefined' && window.setTimeout) {
          setTimeout(() => {
            this.$router.push('/home')
          }, 500)
        } else {
          this.$router.push('/home')
        }
      } catch (error) {
        const errorMsg = error.message || '登录失败'
        this.showToast(errorMsg, 'error')
      }
    },
    async handleRegister() {
      if (!this.isRegisterValid) {
        this.showToast('请填写完整信息并确保密码一致', 'error')
        return
      }
      
      try {
        const result = await api.authAPI.register({
          username: this.registerForm.username,
          email: this.registerForm.email,
          verifyCode: this.registerForm.verifyCode,
          password: this.registerForm.password,
          role: this.registerForm.role
        })
        
        this.showToast(result.message, 'success')
        this.isLogin = true
        this.registerForm = {
          username: '',
          email: '',
          verifyCode: '',
          password: '',
          confirmPassword: '',
          role: 'student'
        }
      } catch (error) {
        this.showToast(error.message || '注册失败', 'error')
      }
    },
    async handleResetPassword() {
      if (!this.forgotForm.email || !this.forgotForm.verifyCode || !this.forgotForm.newPassword) {
        this.showToast('请填写完整信息', 'warning')
        return
      }
      
      try {
        const result = await api.authAPI.resetPassword({
          email: this.forgotForm.email,
          verifyCode: this.forgotForm.verifyCode,
          newPassword: this.forgotForm.newPassword
        })
        
        this.showToast(result.message, 'success')
        this.showForgotPassword = false
        this.isLogin = true
        this.forgotForm = {
          email: '',
          verifyCode: '',
          newPassword: ''
        }
      } catch (error) {
        this.showToast(error.message || '密码重置失败', 'error')
      }
    },
    showToast(message, type = 'info') {
      if (this.$parent && this.$parent.$toast) {
        this.$parent.$toast.show(message, type)
      } else if (this.$root && this.$root.$toast) {
        this.$root.$toast.show(message, type)
      }
    }
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.code-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0.1;
  overflow: hidden;
}

.code-line {
  position: absolute;
  color: #00ff00;
  font-family: 'Courier New', monospace;
  font-size: 14px;
  white-space: nowrap;
  animation: codeFlow 20s linear infinite;
}

@keyframes codeFlow {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100vw);
  }
}

.login-content {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 500px;
  padding: 20px;
}

.login-box {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 40px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.2);
}

.dark-theme .login-box {
  background: rgba(45, 45, 45, 0.95);
}

.login-title {
  text-align: center;
  margin-bottom: 10px;
  color: #333;
}

.dark-theme .login-title {
  color: #e0e0e0;
}

.current-time {
  text-align: center;
  color: #666;
  margin-bottom: 30px;
  font-size: 14px;
}

.tab-switch {
  display: flex;
  gap: 10px;
  margin-bottom: 30px;
}

.tab-btn {
  flex: 1;
  padding: 12px;
  border: none;
  background: #f0f0f0;
  border-radius: 5px;
  cursor: pointer;
  transition: all 0.3s;
}

.tab-btn.active {
  background: #4CAF50;
  color: white;
}

.form-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-weight: 500;
  color: #333;
}

.dark-theme .form-group label {
  color: #e0e0e0;
}

.remember {
  flex-direction: row;
  align-items: center;
  gap: 5px;
}

.forgot-link {
  color: #2196F3;
  text-decoration: none;
  font-size: 14px;
}

.verify-group {
  display: flex;
  gap: 10px;
}

.verify-group .input {
  flex: 1;
}

.verify-btn {
  white-space: nowrap;
  padding: 10px 15px;
}

.role-select {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.role-option {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 10px 20px;
  border: 2px solid #ddd;
  border-radius: 5px;
  cursor: pointer;
  transition: all 0.3s;
}

.role-option.active {
  border-color: #4CAF50;
  background: #e8f5e9;
}

.dark-theme .role-option.active {
  background: #2d4a2d;
}

.guide-tips {
  margin-top: 20px;
  padding: 20px;
  background: #e3f2fd;
  border-radius: 5px;
}

.dark-theme .guide-tips {
  background: #1a3a4a;
}

.guide-tips h3 {
  margin-bottom: 10px;
}

.guide-tips ul {
  margin-left: 20px;
  margin-bottom: 15px;
}

.forgot-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
</style>
