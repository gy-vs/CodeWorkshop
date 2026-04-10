<template>
  <nav class="navbar">
    <div class="nav-container">
      <div class="nav-logo" @click="navigateToHome">
        <h2>编程学习平台</h2>
      </div>
      <ul class="nav-menu" :class="{ active: menuActive }">
        <li><router-link to="/home" @click="closeMenu">首页</router-link></li>
        <li><router-link to="/lab" @click="closeMenu">编程实验室</router-link></li>
        <li><router-link to="/course" @click="closeMenu">课程学习</router-link></li>
        <li><router-link to="/dashboard" @click="closeMenu">个人中心</router-link></li>
      </ul>
      <div class="nav-actions">
        <!-- 用户菜单 -->
        <div class="user-menu" v-if="isLoggedIn">
          <div class="user-info" @click="toggleUserMenu">
            <span class="user-name">{{ currentUser?.username || '用户' }}</span>
            <span class="user-arrow">▼</span>
          </div>
          <ul class="user-dropdown" :class="{ show: userMenuActive }">
            <li><router-link to="/dashboard" @click="closeUserMenu">个人中心</router-link></li>
            <li><a href="#" @click.prevent="handleLogout">退出登录</a></li>
          </ul>
        </div>
        <button class="theme-toggle" @click="toggleTheme">
          {{ currentTheme === 'light-theme' ? '🌙' : '☀️' }}
        </button>
        <button class="menu-toggle" @click="toggleMenu">☰</button>
      </div>
    </div>
  </nav>
</template>

<script>
export default {
  name: 'NavBar',
  props: {
    currentTheme: {
      type: String,
      default: 'light-theme'
    }
  },
  data() {
    return {
      menuActive: false,
      dropdownActive: false,
      userMenuActive: false,
      currentUser: null
    }
  },
  computed: {
    isLoggedIn() {
      return this.currentUser !== null
    }
  },
  methods: {
    toggleMenu() {
      this.menuActive = !this.menuActive
    },
    closeMenu() {
      this.menuActive = false
    },
    toggleDropdown() {
      this.dropdownActive = !this.dropdownActive
    },
    toggleTheme() {
      this.$emit('toggle-theme')
    },
    navigateToHome() {
      this.$router.push('/home')
    },
    handleClick(action) {
      this.showToast(`点击了${action}`, 'info')
      this.dropdownActive = false
    },
    toggleUserMenu() {
      this.userMenuActive = !this.userMenuActive
    },
    closeUserMenu() {
      this.userMenuActive = false
      this.menuActive = false
    },
    async handleLogout() {
      // 清除用户信息
      const api = await import('../utils/api.js')
      api.clearCurrentUser()
      
      // 清除其他本地数据（可选）
      if (typeof window !== 'undefined' && window.localStorage) {
        // 可以选择保留一些数据，比如主题设置
        // localStorage.clear()
      }
      
      this.currentUser = null
      this.userMenuActive = false
      
      this.showToast('已退出登录', 'success')
      
      // 跳转到登录页
      if (typeof window !== 'undefined' && window.setTimeout) {
        setTimeout(() => {
          this.$router.push('/login')
        }, 500)
      } else {
        this.$router.push('/login')
      }
    },
    loadUserInfo() {
      if (typeof window !== 'undefined' && window.localStorage) {
        const userStr = localStorage.getItem('currentUser')
        if (userStr) {
          try {
            this.currentUser = JSON.parse(userStr)
          } catch (e) {
            this.currentUser = null
          }
        }
      }
    },
    showToast(message, type = 'info') {
      if (this.$parent && this.$parent.$toast) {
        this.$parent.$toast.show(message, type)
      } else if (this.$root && this.$root.$toast) {
        this.$root.$toast.show(message, type)
      }
    }
  },
  mounted() {
    // 加载用户信息
    this.loadUserInfo()
    
    // 监听路由变化，更新用户信息
    this.$router.afterEach(() => {
      this.loadUserInfo()
    })
    
    // 点击外部关闭下拉菜单
    document.addEventListener('click', (e) => {
      if (!this.$el.contains(e.target)) {
        this.dropdownActive = false
        this.userMenuActive = false
      }
    })
  }
}
</script>

<style scoped>
.navbar {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 15px 0;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.dark-theme .navbar {
  background: linear-gradient(135deg, #2d2d2d 0%, #1a1a1a 100%);
}

.nav-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
}

.nav-logo h2 {
  color: white;
  cursor: pointer;
  transition: transform 0.3s;
}

.nav-logo h2:hover {
  transform: scale(1.05);
}

.nav-menu {
  display: flex;
  list-style: none;
  gap: 30px;
  align-items: center;
}

.nav-menu li a {
  color: white;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.3s;
  position: relative;
}

.nav-menu li a:hover {
  color: #ffd700;
}

.nav-menu li a.router-link-active {
  color: #ffd700;
  border-bottom: 2px solid #ffd700;
  padding-bottom: 5px;
}

.dropdown {
  position: relative;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  background: white;
  min-width: 150px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  border-radius: 5px;
  list-style: none;
  padding: 10px 0;
  margin-top: 10px;
  opacity: 0;
  visibility: hidden;
  transform: translateY(-10px);
  transition: all 0.3s;
}

.dark-theme .dropdown-menu {
  background: #2d2d2d;
}

.dropdown-menu.show {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

.dropdown-menu li a {
  color: #333;
  padding: 10px 20px;
  display: block;
  text-decoration: none;
  transition: background 0.3s;
}

.dark-theme .dropdown-menu li a {
  color: #e0e0e0;
}

.dropdown-menu li a:hover {
  background: #f0f0f0;
}

.dark-theme .dropdown-menu li a:hover {
  background: #3d3d3d;
}

.arrow {
  font-size: 10px;
  margin-left: 5px;
}

.nav-actions {
  display: flex;
  gap: 15px;
  align-items: center;
}

.user-menu {
  position: relative;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 5px;
  color: white;
  cursor: pointer;
  padding: 8px 15px;
  border-radius: 5px;
  transition: background 0.3s;
  background: rgba(255,255,255,0.1);
}

.user-info:hover {
  background: rgba(255,255,255,0.2);
}

.user-name {
  font-size: 14px;
  font-weight: 500;
}

.user-arrow {
  font-size: 10px;
  transition: transform 0.3s;
}

.user-menu:hover .user-arrow {
  transform: rotate(180deg);
}

.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  min-width: 150px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  border-radius: 5px;
  list-style: none;
  padding: 10px 0;
  margin-top: 10px;
  opacity: 0;
  visibility: hidden;
  transform: translateY(-10px);
  transition: all 0.3s;
  z-index: 1000;
}

.dark-theme .user-dropdown {
  background: #2d2d2d;
}

.user-dropdown.show {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

.user-dropdown li a {
  color: #333;
  padding: 10px 20px;
  display: block;
  text-decoration: none;
  transition: background 0.3s;
}

.dark-theme .user-dropdown li a {
  color: #e0e0e0;
}

.user-dropdown li a:hover {
  background: #f0f0f0;
}

.dark-theme .user-dropdown li a:hover {
  background: #3d3d3d;
}

.theme-toggle, .menu-toggle {
  background: rgba(255,255,255,0.2);
  border: none;
  color: white;
  padding: 8px 15px;
  border-radius: 5px;
  cursor: pointer;
  font-size: 18px;
  transition: background 0.3s;
}

.theme-toggle:hover, .menu-toggle:hover {
  background: rgba(255,255,255,0.3);
}

.menu-toggle {
  display: none;
}

@media (max-width: 768px) {
  .menu-toggle {
    display: block;
  }
  
  .nav-menu {
    position: fixed;
    left: -100%;
    top: 70px;
    flex-direction: column;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    width: 100%;
    text-align: center;
    transition: 0.3s;
    box-shadow: 0 10px 27px rgba(0,0,0,0.05);
    padding: 20px 0;
  }
  
  .nav-menu.active {
    left: 0;
  }
  
  .dropdown-menu {
    position: static;
    background: rgba(255,255,255,0.1);
    margin-top: 0;
  }
}
</style>
