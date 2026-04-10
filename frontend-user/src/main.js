import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './style.css'
import * as api from './utils/api'

const app = createApp(App)

// 全局挂载API（创建一个包装对象，避免直接修改只读模块）
app.config.globalProperties.$api = {
  ...api,
  setCurrentUser: api.setCurrentUser,
  getCurrentUserId: api.getCurrentUserId,
  clearCurrentUser: api.clearCurrentUser
}

app.use(router).mount('#app')
