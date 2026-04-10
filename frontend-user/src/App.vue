<template>
  <div id="app" :class="theme">
    <!-- 登录页面不显示导航栏 -->
    <NavBar 
      v-if="!isLoginPage"
      :current-theme="theme" 
      @toggle-theme="toggleTheme"
      @navigate="handleNavigate"
    />
    <router-view />
    <BackToTop />
    <Toast ref="toast" />
  </div>
</template>

<script>
import NavBar from './components/NavBar.vue'
import BackToTop from './components/BackToTop.vue'
import Toast from './components/Toast.vue'

export default {
  name: 'App',
  components: {
    NavBar,
    BackToTop,
    Toast
  },
  data() {
    return {
      theme: 'light-theme'
    }
  },
  computed: {
    isLoginPage() {
      return this.$route.path === '/login' || this.$route.path === '/'
    }
  },
  mounted() {
    // 将toast方法挂载到全局
    this.$nextTick(() => {
      if (this.$refs.toast) {
        this.$toast = this.$refs.toast
      }
      this.$app = this
    })
  },
  methods: {
    toggleTheme() {
      this.theme = this.theme === 'light-theme' ? 'dark-theme' : 'light-theme'
    },
    handleNavigate(path) {
      this.$router.push(path)
    }
  }
}
</script>

<style scoped>
#app {
  min-height: 100vh;
  transition: background 0.3s, color 0.3s;
}
</style>
