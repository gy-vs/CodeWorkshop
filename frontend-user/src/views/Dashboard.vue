<template>
  <div class="dashboard-container">
    <div class="dashboard-header">
      <h1>个人中心</h1>
    </div>

    <div class="dashboard-layout">
      <!-- 左侧：用户信息 -->
      <div class="dashboard-sidebar">
        <div class="user-profile">
          <div class="avatar-container">
            <img 
              :src="userInfo.avatar" 
              :alt="userInfo.name"
              class="user-avatar"
              @click="showAvatarPreview = true"
            />
            <div class="avatar-upload-overlay" @click="triggerAvatarUpload">
              <span>📷</span>
            </div>
            <input 
              type="file" 
              ref="avatarInput"
              accept="image/*"
              @change="handleAvatarUpload"
              style="display: none"
            />
          </div>
          <h2>{{ userInfo.name }}</h2>
          <p class="user-role">{{ userInfo.role }}</p>
          <div class="user-stats">
            <div class="stat-item">
              <span class="stat-value">{{ userInfo.learningDays }}</span>
              <span class="stat-label">学习天数</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ userInfo.coursesCompleted }}</span>
              <span class="stat-label">完成课程</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ userInfo.codeExercises }}</span>
              <span class="stat-label">代码练习</span>
            </div>
          </div>
        </div>

        <!-- 导航菜单 -->
        <div class="dashboard-nav">
          <button 
            v-for="tab in tabs"
            :key="tab.id"
            class="nav-tab"
            :class="{ active: currentTab === tab.id }"
            @click="switchTab(tab.id)"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>

      <!-- 右侧：主要内容 -->
      <div class="dashboard-main">
        <!-- 学习概览仪表板 -->
        <div v-if="currentTab === 'overview'" class="tab-content">
          <h2>学习概览</h2>
          
          <!-- 学习时长统计 -->
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-icon">⏱️</div>
              <div class="stat-info">
                <h3>总学习时长</h3>
                <p class="stat-number">{{ totalLearningTime }} 小时</p>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">📚</div>
              <div class="stat-info">
                <h3>学习进度</h3>
                <p class="stat-number">{{ overallProgress }}%</p>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">🏆</div>
              <div class="stat-info">
                <h3>获得成就</h3>
                <p class="stat-number">{{ achievements.length }}</p>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon">🔥</div>
              <div class="stat-info">
                <h3>连续学习</h3>
                <p class="stat-number">{{ consecutiveDays }} 天</p>
              </div>
            </div>
          </div>

          <!-- 学习进度图表 -->
          <div class="progress-chart">
            <h3>本周学习时长</h3>
            <div class="chart-bars">
              <div 
                v-for="(day, index) in weeklyProgress"
                :key="index"
                class="chart-bar"
                :class="{ 'even-row': index % 2 === 1 }"
              >
                <div class="bar-fill" :style="{ height: day.hours * 10 + '%' }"></div>
                <span class="bar-label">{{ day.day }}</span>
                <span class="bar-value">{{ day.hours }}h</span>
              </div>
            </div>
          </div>

          <!-- 成就展示 -->
          <div class="achievements-section">
            <h3>我的成就</h3>
            <div class="achievements-grid">
              <div 
                v-for="(achievement, index) in achievements"
                :key="achievement.id"
                class="achievement-card"
                :class="{ 'even-row': index % 2 === 1 }"
                @click="viewAchievementDetail(achievement)"
              >
                <div class="achievement-icon">{{ achievement.icon }}</div>
                <h4>{{ achievement.title }}</h4>
                <p>{{ achievement.description }}</p>
                <span class="achievement-date">{{ achievement.date }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 我的课程/学习路径 -->
        <div v-if="currentTab === 'courses'" class="tab-content">
          <div class="tab-header">
            <h2>我的课程</h2>
            <div class="search-box">
              <input 
                type="text" 
                v-model="courseSearchKeyword"
                class="input"
                placeholder="搜索课程..."
              />
            </div>
          </div>
          
          <div class="courses-list">
            <div 
              v-for="(course, index) in filteredCourses"
              :key="course.id"
              class="course-card"
              :class="{ 'even-row': index % 2 === 1 }"
            >
              <img :src="course.image" :alt="course.title" class="course-thumb" />
              <div class="course-info">
                <h3>{{ course.title }}</h3>
                <p>{{ course.description }}</p>
                <div class="course-progress">
                  <div class="progress-bar">
                    <div 
                      class="progress-fill" 
                      :style="{ width: course.progress + '%' }"
                    ></div>
                  </div>
                  <span>{{ course.progress }}%</span>
                </div>
                <div class="course-actions">
                  <button class="btn btn-primary" @click="continueCourse(course)">继续学习</button>
                  <button class="btn btn-secondary" @click="viewCourseDetail(course)">查看详情</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 代码练习记录 -->
        <div v-if="currentTab === 'exercises'" class="tab-content">
          <div class="tab-header">
            <h2>代码练习记录</h2>
            <div class="filter-box">
              <select v-model="exerciseFilter" class="input">
                <option value="all">全部</option>
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
              </select>
            </div>
          </div>

          <div class="exercises-table">
            <table>
              <thead>
                <tr>
                  <th>题目</th>
                  <th>语言</th>
                  <th>难度</th>
                  <th>完成时间</th>
                  <th>状态</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr 
                  v-for="(exercise, index) in filteredExercises"
                  :key="exercise.id"
                  :class="{ 'even-row': index % 2 === 1 }"
                >
                  <td>{{ exercise.title }}</td>
                  <td>{{ exercise.language }}</td>
                  <td>
                    <span class="difficulty-badge" :class="exercise.difficulty">
                      {{ exercise.difficulty === 'easy' ? '简单' : exercise.difficulty === 'medium' ? '中等' : '困难' }}
                    </span>
                  </td>
                  <td>{{ exercise.completedAt }}</td>
                  <td>
                    <span class="status-badge" :class="exercise.status">
                      {{ exercise.status === 'completed' ? '已完成' : '进行中' }}
                    </span>
                  </td>
                  <td>
                    <button class="btn btn-secondary" @click="viewExercise(exercise)">查看</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 项目作品集 -->
        <div v-if="currentTab === 'projects'" class="tab-content">
          <div class="tab-header">
            <h2>项目作品集</h2>
            <button class="btn btn-primary" @click="showAddProjectModal = true">添加项目</button>
          </div>

          <div class="projects-grid">
            <div 
              v-for="(project, index) in projects"
              :key="project.id"
              class="project-card"
              :class="{ 'even-row': index % 2 === 1 }"
            >
              <div class="project-image-container">
                <img 
                  :src="project.image" 
                  :alt="project.title"
                  class="project-image"
                  @click="previewImage(project.image)"
                />
                <div class="project-overlay">
                  <button class="btn btn-primary" @click="viewProject(project)">查看详情</button>
                </div>
              </div>
              <div class="project-info">
                <h3>{{ project.title }}</h3>
                <p>{{ project.description }}</p>
                <div class="project-tags">
                  <span 
                    v-for="tag in project.tags"
                    :key="tag"
                    class="tag"
                  >{{ tag }}</span>
                </div>
                <div class="project-meta">
                  <span>📅 {{ project.date }}</span>
                  <span>⭐ {{ project.stars }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 收藏的知识点 -->
        <div v-if="currentTab === 'favorites'" class="tab-content">
          <h2>收藏的知识点</h2>
          
          <div class="favorites-list">
            <div 
              v-for="(item, index) in favorites"
              :key="item.id"
              class="favorite-item"
              :class="{ 'even-row': index % 2 === 1 }"
            >
              <div class="favorite-icon">{{ item.icon }}</div>
              <div class="favorite-content">
                <h4>{{ item.title }}</h4>
                <p>{{ item.description }}</p>
                <span class="favorite-source">来源：{{ item.source }}</span>
              </div>
              <div class="favorite-actions">
                <button class="btn btn-secondary" @click="viewFavorite(item)">查看</button>
                <button class="btn btn-secondary" @click="removeFavorite(item.id)">取消收藏</button>
              </div>
            </div>
          </div>
        </div>

        <!-- 学习报告与分析 -->
        <div v-if="currentTab === 'reports'" class="tab-content">
          <h2>学习报告与分析</h2>

          <div class="report-sections">
            <div class="report-card">
              <h3>学习时间分布</h3>
              <div class="time-distribution">
                <div 
                  v-for="(item, index) in timeDistribution"
                  :key="item.category"
                  class="distribution-item"
                  :class="{ 'even-row': index % 2 === 1 }"
                >
                  <span class="dist-category">{{ item.category }}</span>
                  <div class="dist-bar">
                    <div 
                      class="dist-fill" 
                      :style="{ width: item.percentage + '%' }"
                    ></div>
                  </div>
                  <span class="dist-value">{{ item.hours }}h ({{ item.percentage }}%)</span>
                </div>
              </div>
            </div>

            <div class="report-card">
              <h3>技能掌握情况</h3>
              <div class="skills-list">
                <div 
                  v-for="(skill, index) in skills"
                  :key="skill.name"
                  class="skill-item"
                  :class="{ 'even-row': index % 2 === 1 }"
                >
                  <span class="skill-name">{{ skill.name }}</span>
                  <div class="skill-level">
                    <div 
                      class="skill-bar"
                      :style="{ width: skill.level + '%' }"
                    ></div>
                  </div>
                  <span class="skill-percentage">{{ skill.level }}%</span>
                </div>
              </div>
            </div>

            <div class="report-card">
              <h3>学习趋势</h3>
              <div class="trend-chart">
                <div 
                  v-for="(month, index) in monthlyTrend"
                  :key="index"
                  class="trend-item"
                  :class="{ 'even-row': index % 2 === 1 }"
                >
                  <span class="trend-month">{{ month.month }}</span>
                  <div class="trend-bar">
                    <div 
                      class="trend-fill" 
                      :style="{ height: month.hours * 5 + 'px' }"
                    ></div>
                  </div>
                  <span class="trend-value">{{ month.hours }}h</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 账户设置与偏好 -->
        <div v-if="currentTab === 'settings'" class="tab-content">
          <h2>账户设置</h2>

          <div class="settings-grid">
            <!-- 左侧：个人信息 -->
            <div class="settings-card">
              <div class="card-header">
                <span class="card-icon">👤</span>
                <h3>个人信息</h3>
              </div>
              <div class="card-body">
                <div class="form-group">
                  <label class="form-label">用户名</label>
                  <input 
                    type="text" 
                    v-model="settings.username"
                    class="form-input"
                    placeholder="请输入用户名"
                  />
                </div>
                <div class="form-group">
                  <label class="form-label">邮箱</label>
                  <input 
                    type="email" 
                    v-model="settings.email"
                    class="form-input"
                    placeholder="请输入邮箱地址"
                  />
                </div>
                <div class="form-group">
                  <label class="form-label">个人简介</label>
                  <textarea 
                    v-model="settings.bio"
                    class="form-input form-textarea"
                    rows="4"
                    placeholder="介绍一下自己..."
                  ></textarea>
                </div>
                <div class="card-footer">
                  <button class="btn btn-primary" @click="saveProfile">保存信息</button>
                </div>
              </div>
            </div>

            <!-- 右侧：偏好设置 -->
            <div class="settings-card">
              <div class="card-header">
                <span class="card-icon">⚙️</span>
                <h3>偏好设置</h3>
              </div>
              <div class="card-body">
                <div class="form-row">
                  <div class="form-group form-group-half">
                    <label class="form-label">主题</label>
                    <select v-model="settings.theme" class="form-input" @change="changeTheme">
                      <option value="light">☀️ 浅色模式</option>
                      <option value="dark">🌙 深色模式</option>
                    </select>
                  </div>
                  <div class="form-group form-group-half">
                    <label class="form-label">语言</label>
                    <select v-model="settings.language" class="form-input">
                      <option value="zh">🇨🇳 中文</option>
                      <option value="en">🇺🇸 English</option>
                    </select>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">通知设置</label>
                  <div class="checkbox-group">
                    <label class="checkbox-label">
                      <input type="checkbox" v-model="settings.emailNotifications" class="checkbox-input" />
                      <span class="checkbox-text">📧 邮件通知</span>
                    </label>
                    <label class="checkbox-label">
                      <input type="checkbox" v-model="settings.pushNotifications" class="checkbox-input" />
                      <span class="checkbox-text">🔔 推送通知</span>
                    </label>
                  </div>
                </div>
                <div class="card-footer">
                  <button class="btn btn-primary" @click="saveSettings">保存设置</button>
                </div>
              </div>
            </div>

            <!-- 安全设置 -->
            <div class="settings-card">
              <div class="card-header">
                <span class="card-icon">🔐</span>
                <h3>安全设置</h3>
              </div>
              <div class="card-body">
                <div class="form-group">
                  <label class="form-label">当前密码</label>
                  <input 
                    type="password" 
                    v-model="passwordForm.currentPassword"
                    class="form-input"
                    placeholder="请输入当前密码"
                  />
                </div>
                <div class="form-row">
                  <div class="form-group form-group-half">
                    <label class="form-label">新密码</label>
                    <input 
                      type="password" 
                      v-model="passwordForm.newPassword"
                      class="form-input"
                      placeholder="请输入新密码"
                    />
                  </div>
                  <div class="form-group form-group-half">
                    <label class="form-label">确认新密码</label>
                    <input 
                      type="password" 
                      v-model="passwordForm.confirmPassword"
                      class="form-input"
                      placeholder="再次输入新密码"
                    />
                  </div>
                </div>
                <div class="card-footer">
                  <button class="btn btn-primary" @click="changePassword">修改密码</button>
                </div>
              </div>
            </div>

            <!-- 退出登录 -->
            <div class="settings-card danger-zone">
              <div class="card-header">
                <span class="card-icon">🚪</span>
                <h3>退出登录</h3>
              </div>
              <div class="card-body">
                <p class="danger-tip">退出登录后需要重新登录才能访问个人中心</p>
                <div class="card-footer">
                  <button class="btn btn-danger" @click="handleLogout">退出登录</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 头像预览模态框 -->
    <Modal v-if="showAvatarPreview" title="头像预览" @close="showAvatarPreview = false">
      <div class="avatar-preview">
        <img :src="userInfo.avatar" alt="头像预览" class="preview-image" />
      </div>
    </Modal>

    <!-- 图片预览模态框 -->
    <Modal v-if="showImagePreview" title="图片预览" @close="showImagePreview = false">
      <div class="image-preview">
        <img :src="previewImageUrl" alt="图片预览" class="preview-image" />
      </div>
    </Modal>

    <!-- 添加项目模态框 -->
    <Modal v-if="showAddProjectModal" title="添加项目" @close="showAddProjectModal = false">
      <div class="project-form">
        <div class="form-group">
          <label>项目名称</label>
          <input 
            type="text" 
            v-model="newProject.title"
            class="input"
            placeholder="请输入项目名称"
          />
        </div>
        <div class="form-group">
          <label>项目描述</label>
          <textarea 
            v-model="newProject.description"
            class="input"
            rows="4"
            placeholder="请输入项目描述"
          ></textarea>
        </div>
        <div class="form-group">
          <label>项目图片URL</label>
          <input 
            type="text" 
            v-model="newProject.image"
            class="input"
            placeholder="请输入图片URL"
          />
        </div>
        <div class="form-group">
          <label>标签（用逗号分隔）</label>
          <input 
            type="text" 
            v-model="newProject.tagsInput"
            class="input"
            placeholder="Vue, JavaScript, 前端"
          />
        </div>
        <button class="btn btn-primary" @click="addProject">添加项目</button>
      </div>
    </Modal>
  </div>
</template>

<script>
import Modal from '../components/Modal.vue'

export default {
  name: 'Dashboard',
  components: {
    Modal
  },
  data() {
    return {
      currentTab: 'overview',
      showAvatarPreview: false,
      showImagePreview: false,
      showAddProjectModal: false,
      previewImageUrl: '',
      courseSearchKeyword: '',
      exerciseFilter: 'all',
      tabs: [
        { id: 'overview', label: '学习概览' },
        { id: 'courses', label: '我的课程' },
        { id: 'exercises', label: '代码练习' },
        { id: 'projects', label: '项目作品' },
        { id: 'favorites', label: '收藏夹' },
        { id: 'reports', label: '学习报告' },
        { id: 'settings', label: '账户设置' }
      ],
      userInfo: {
        name: '张三',
        role: '学生',
        avatar: 'https://ui-avatars.com/api/?name=张三&background=4CAF50&color=fff&size=150&font-size=0.4',
        learningDays: 45,
        coursesCompleted: 8,
        codeExercises: 156
      },
      totalLearningTime: 120,
      overallProgress: 65,
      consecutiveDays: 7,
      achievements: [
        {
          id: 1,
          icon: '🏆',
          title: '学习达人',
          description: '连续学习7天',
          date: '2024-01-15'
        },
        {
          id: 2,
          icon: '⭐',
          title: '代码高手',
          description: '完成100道编程题',
          date: '2024-01-10'
        },
        {
          id: 3,
          icon: '🎯',
          title: '课程完成者',
          description: '完成5门课程',
          date: '2024-01-05'
        }
      ],
      weeklyProgress: [
        { day: '周一', hours: 3 },
        { day: '周二', hours: 5 },
        { day: '周三', hours: 2 },
        { day: '周四', hours: 4 },
        { day: '周五', hours: 6 },
        { day: '周六', hours: 3 },
        { day: '周日', hours: 2 }
      ],
      courses: [
        {
          id: 1,
          title: 'Vue.js 全栈开发',
          description: '从零开始学习Vue.js',
          image: 'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=200&h=150&fit=crop',
          progress: 75
        },
        {
          id: 2,
          title: 'JavaScript 进阶',
          description: '深入学习JavaScript',
          image: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=200&h=150&fit=crop',
          progress: 45
        },
        {
          id: 3,
          title: '算法与数据结构',
          description: '提升编程思维',
          image: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=200&h=150&fit=crop',
          progress: 30
        }
      ],
      exercises: [
        {
          id: 1,
          title: '两数之和',
          language: 'JavaScript',
          difficulty: 'easy',
          completedAt: '2024-01-15',
          status: 'completed'
        },
        {
          id: 2,
          title: '反转链表',
          language: 'Python',
          difficulty: 'medium',
          completedAt: '2024-01-14',
          status: 'completed'
        },
        {
          id: 3,
          title: '合并K个有序链表',
          language: 'Java',
          difficulty: 'hard',
          completedAt: '进行中',
          status: 'in-progress'
        }
      ],
      projects: [
        {
          id: 1,
          title: '在线商城系统',
          description: '基于Vue.js开发的电商平台',
          image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=300&fit=crop',
          tags: ['Vue', 'JavaScript', '前端'],
          date: '2024-01-10',
          stars: 25
        },
        {
          id: 2,
          title: '任务管理应用',
          description: 'React + Node.js全栈应用',
          image: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400&h=300&fit=crop',
          tags: ['React', 'Node.js', '全栈'],
          date: '2024-01-05',
          stars: 18
        }
      ],
      favorites: [
        {
          id: 1,
          icon: '📦',
          title: 'Vue组件通信',
          description: '父子组件、兄弟组件通信方式',
          source: 'Vue.js 基础教程'
        },
        {
          id: 2,
          icon: '🔄',
          title: '响应式原理',
          description: 'Vue3响应式系统详解',
          source: 'Vue.js 进阶教程'
        }
      ],
      timeDistribution: [
        { category: '视频学习', hours: 40, percentage: 33 },
        { category: '代码练习', hours: 50, percentage: 42 },
        { category: '项目实战', hours: 30, percentage: 25 }
      ],
      skills: [
        { name: 'JavaScript', level: 85 },
        { name: 'Vue.js', level: 75 },
        { name: 'Python', level: 60 },
        { name: 'Java', level: 50 }
      ],
      monthlyTrend: [
        { month: '1月', hours: 20 },
        { month: '2月', hours: 25 },
        { month: '3月', hours: 30 },
        { month: '4月', hours: 35 },
        { month: '5月', hours: 40 },
        { month: '6月', hours: 45 }
      ],
      settings: {
        username: '张三',
        email: 'zhangsan@example.com',
        bio: '热爱编程，持续学习',
        theme: 'light',
        language: 'zh',
        emailNotifications: true,
        pushNotifications: false
      },
      passwordForm: {
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      },
      newProject: {
        title: '',
        description: '',
        image: '',
        tagsInput: ''
      }
    }
  },
  async mounted() {
    // 加载保存的数据
    if (typeof window !== 'undefined' && window.localStorage) {
      const savedProfile = localStorage.getItem('userProfile')
      if (savedProfile) {
        try {
          this.settings = { ...this.settings, ...JSON.parse(savedProfile) }
        } catch (e) {
          console.warn('加载用户配置失败:', e)
        }
      }
      
      const savedSettings = localStorage.getItem('userSettings')
      if (savedSettings) {
        try {
          this.settings = { ...this.settings, ...JSON.parse(savedSettings) }
        } catch (e) {
          console.warn('加载设置失败:', e)
        }
      }
    }
    
    // 如果已登录，从后端加载用户信息
    this.loadUserInfo()
  },
  computed: {
    // 计算属性：过滤课程
    filteredCourses() {
      if (!this.courseSearchKeyword) {
        return this.courses
      }
      return this.courses.filter(course =>
        course.title.toLowerCase().includes(this.courseSearchKeyword.toLowerCase()) ||
        course.description.toLowerCase().includes(this.courseSearchKeyword.toLowerCase())
      )
    },
    // 计算属性：过滤练习
    filteredExercises() {
      if (this.exerciseFilter === 'all') {
        return this.exercises
      }
      return this.exercises.filter(ex => ex.language.toLowerCase() === this.exerciseFilter)
    }
  },
  methods: {
    switchTab(tabId) {
      this.currentTab = tabId
    },
    triggerAvatarUpload() {
      this.$refs.avatarInput.click()
    },
    handleAvatarUpload(event) {
      const file = event.target.files[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (e) => {
          this.userInfo.avatar = e.target.result
          this.showToast('头像上传成功！', 'success')
        }
        reader.readAsDataURL(file)
      }
    },
    previewImage(imageUrl) {
      this.previewImageUrl = imageUrl
      this.showImagePreview = true
    },
    viewAchievementDetail(achievement) {
      this.showToast(`${achievement.title}: ${achievement.description}`, 'info')
    },
    continueCourse(course) {
      this.showToast(`继续学习：${course.title}`, 'success')
      this.$router.push('/course')
    },
    viewCourseDetail(course) {
      this.showToast(`查看详情：${course.title}`, 'info')
    },
    viewExercise(exercise) {
      this.showToast(`查看练习：${exercise.title}`, 'info')
      this.$router.push('/lab')
    },
    viewProject(project) {
      this.showToast(`查看项目：${project.title}`, 'info')
    },
    viewFavorite(item) {
      this.showToast(`查看收藏：${item.title}`, 'info')
    },
    removeFavorite(id) {
      this.favorites = this.favorites.filter(f => f.id !== id)
      this.showToast('已取消收藏', 'success')
    },
    addProject() {
      if (this.newProject.title && this.newProject.description) {
        this.projects.unshift({
          id: Date.now(),
          title: this.newProject.title,
          description: this.newProject.description,
          image: this.newProject.image || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&h=300&fit=crop',
          tags: this.newProject.tagsInput.split(',').map(t => t.trim()),
          date: new Date().toISOString().split('T')[0],
          stars: 0
        })
        this.newProject = { title: '', description: '', image: '', tagsInput: '' }
        this.showAddProjectModal = false
        this.showToast('项目添加成功！', 'success')
      } else {
        this.showToast('请填写完整信息', 'warning')
      }
    },
    async saveProfile() {
      try {
        const api = await import('../utils/api.js')
        const userId = api.getCurrentUserId()
        if (userId) {
          await api.userAPI.update(userId, {
            username: this.settings.username,
            bio: this.settings.bio
          })
        }
        
        // 本地保存
        if (typeof window !== 'undefined' && window.localStorage) {
          localStorage.setItem('userProfile', JSON.stringify(this.settings))
        }
        
        this.showToast('个人信息保存成功！', 'success')
      } catch (error) {
        this.showToast(error.message || '保存失败', 'error')
      }
    },
    async saveSettings() {
      // 本地保存设置
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem('userSettings', JSON.stringify(this.settings))
      }
      this.showToast('设置保存成功！', 'success')
    },
    changePassword() {
      if (this.passwordForm.newPassword === this.passwordForm.confirmPassword) {
        this.showToast('密码修改成功！', 'success')
        this.passwordForm = { currentPassword: '', newPassword: '', confirmPassword: '' }
      } else {
        this.showToast('两次输入的密码不一致', 'error')
      }
    },
    showToast(message, type = 'info') {
      if (this.$parent && this.$parent.$toast) {
        this.$parent.$toast.show(message, type)
      } else if (this.$root && this.$root.$toast) {
        this.$root.$toast.show(message, type)
      }
    },
    async loadUserInfo() {
      try {
        const api = await import('../utils/api.js')
        const userId = api.getCurrentUserId()
        if (userId) {
          const result = await api.userAPI.getInfo(userId)
          if (result.user) {
            this.userInfo.name = result.user.username
            this.userInfo.role = result.user.role === 'student' ? '学生' : 
                                result.user.role === 'teacher' ? '教师' : '企业用户'
          }
        }
      } catch (error) {
        console.warn('加载用户信息失败:', error)
      }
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
    changeTheme() {
      // 通过事件通知父组件切换主题
      this.$emit('theme-change', this.settings.theme)
    }
  }
}
</script>

<style scoped>
.dashboard-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

.dashboard-header {
  margin-bottom: 30px;
}

.dashboard-layout {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 30px;
}

/* 左侧边栏 */
.dashboard-sidebar {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.user-profile {
  background: white;
  border-radius: 10px;
  padding: 30px;
  text-align: center;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.dark-theme .user-profile {
  background: #2d2d2d;
}

.avatar-container {
  position: relative;
  display: inline-block;
  margin-bottom: 20px;
}

.user-avatar {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  object-fit: cover;
  cursor: pointer;
  border: 4px solid #4CAF50;
  transition: transform 0.3s;
}

.user-avatar:hover {
  transform: scale(1.05);
}

.avatar-upload-overlay {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 40px;
  height: 40px;
  background: #4CAF50;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border: 3px solid white;
  transition: all 0.3s;
}

.avatar-upload-overlay:hover {
  background: #45a049;
  transform: scale(1.1);
}

.user-stats {
  display: flex;
  justify-content: space-around;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.dark-theme .user-stats {
  border-top-color: #555;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #4CAF50;
}

.stat-label {
  font-size: 12px;
  color: #666;
  margin-top: 5px;
}

.dashboard-nav {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.dark-theme .dashboard-nav {
  background: #2d2d2d;
}

.nav-tab {
  width: 100%;
  padding: 15px;
  margin-bottom: 10px;
  border: none;
  background: #f9f9f9;
  border-radius: 5px;
  cursor: pointer;
  text-align: left;
  transition: all 0.3s;
}

.dark-theme .nav-tab {
  background: #252525;
}

.nav-tab:hover {
  background: #e8f5e9;
}

.dark-theme .nav-tab:hover {
  background: #2d4a2d;
}

.nav-tab.active {
  background: #4CAF50;
  color: white;
}

/* 右侧主内容 */
.dashboard-main {
  background: white;
  border-radius: 10px;
  padding: 30px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.dark-theme .dashboard-main {
  background: #2d2d2d;
}

.tab-content h2 {
  margin-bottom: 30px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  display: flex;
  gap: 15px;
  background: #f9f9f9;
  padding: 20px;
  border-radius: 10px;
  align-items: center;
}

.dark-theme .stat-card {
  background: #252525;
}

.stat-icon {
  font-size: 40px;
}

.stat-number {
  font-size: 28px;
  font-weight: bold;
  color: #4CAF50;
}

.progress-chart {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 30px;
}

.dark-theme .progress-chart {
  background: #252525;
}

.chart-bars {
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  height: 200px;
  margin-top: 20px;
}

.chart-bar {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin: 0 5px;
}

.bar-fill {
  width: 100%;
  background: linear-gradient(to top, #4CAF50, #45a049);
  border-radius: 5px 5px 0 0;
  min-height: 10px;
  transition: height 0.3s;
}

.achievements-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
}

.achievement-card {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 10px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
}

.dark-theme .achievement-card {
  background: #252525;
}

.achievement-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}

.achievement-card.even-row {
  background: #f0f0f0;
}

.dark-theme .achievement-card.even-row {
  background: #1f1f1f;
}

.achievement-icon {
  font-size: 48px;
  margin-bottom: 10px;
}

.tab-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.courses-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.course-card {
  display: flex;
  gap: 20px;
  background: #f9f9f9;
  padding: 20px;
  border-radius: 10px;
}

.dark-theme .course-card {
  background: #252525;
}

.course-card.even-row {
  background: #f0f0f0;
}

.dark-theme .course-card.even-row {
  background: #1f1f1f;
}

.course-thumb {
  width: 200px;
  height: 150px;
  object-fit: cover;
  border-radius: 8px;
}

.course-info {
  flex: 1;
}

.course-progress {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 15px 0;
}

.course-actions {
  display: flex;
  gap: 10px;
  margin-top: 15px;
}

.exercises-table {
  overflow-x: auto;
}

.exercises-table table {
  width: 100%;
  border-collapse: collapse;
}

.exercises-table th,
.exercises-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.dark-theme .exercises-table th,
.dark-theme .exercises-table td {
  border-bottom-color: #555;
}

.exercises-table tr.even-row {
  background: #f9f9f9;
}

.dark-theme .exercises-table tr.even-row {
  background: #252525;
}

.difficulty-badge,
.status-badge {
  padding: 3px 10px;
  border-radius: 3px;
  font-size: 12px;
}

.difficulty-badge.easy,
.status-badge.completed {
  background: #4CAF50;
  color: white;
}

.difficulty-badge.medium {
  background: #ff9800;
  color: white;
}

.difficulty-badge.hard {
  background: #f44336;
  color: white;
}

.status-badge.in-progress {
  background: #2196F3;
  color: white;
}

.projects-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.project-card {
  background: #f9f9f9;
  border-radius: 10px;
  overflow: hidden;
  transition: all 0.3s;
}

.dark-theme .project-card {
  background: #252525;
}

.project-card.even-row {
  background: #f0f0f0;
}

.dark-theme .project-card.even-row {
  background: #1f1f1f;
}

.project-image-container {
  position: relative;
  overflow: hidden;
}

.project-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
  cursor: pointer;
  transition: transform 0.3s;
}

.project-image:hover {
  transform: scale(1.1);
}

.project-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.project-image-container:hover .project-overlay {
  opacity: 1;
}

.project-info {
  padding: 20px;
}

.project-tags {
  display: flex;
  gap: 10px;
  margin: 15px 0;
  flex-wrap: wrap;
}

.tag {
  padding: 5px 10px;
  background: #4CAF50;
  color: white;
  border-radius: 3px;
  font-size: 12px;
}

.project-meta {
  display: flex;
  gap: 15px;
  color: #666;
  font-size: 14px;
}

.favorites-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.favorite-item {
  display: flex;
  gap: 15px;
  background: #f9f9f9;
  padding: 20px;
  border-radius: 10px;
  align-items: center;
}

.dark-theme .favorite-item {
  background: #252525;
}

.favorite-item.even-row {
  background: #f0f0f0;
}

.dark-theme .favorite-item.even-row {
  background: #1f1f1f;
}

.favorite-icon {
  font-size: 40px;
}

.favorite-content {
  flex: 1;
}

.favorite-source {
  font-size: 12px;
  color: #666;
}

.favorite-actions {
  display: flex;
  gap: 10px;
}

.report-card {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 20px;
}

.dark-theme .report-card {
  background: #252525;
}

.time-distribution,
.skills-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-top: 15px;
}

.distribution-item,
.skill-item {
  display: flex;
  align-items: center;
  gap: 15px;
}

.distribution-item.even-row,
.skill-item.even-row {
  background: #f0f0f0;
  padding: 10px;
  border-radius: 5px;
}

.dark-theme .distribution-item.even-row,
.dark-theme .skill-item.even-row {
  background: #1f1f1f;
}

.dist-category,
.skill-name {
  min-width: 100px;
}

.dist-bar,
.skill-level {
  flex: 1;
  height: 20px;
  background: #f0f0f0;
  border-radius: 10px;
  overflow: hidden;
}

.dist-fill,
.skill-bar {
  height: 100%;
  background: linear-gradient(90deg, #4CAF50, #45a049);
  transition: width 0.3s;
}

.trend-chart {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  height: 200px;
  margin-top: 20px;
}

.trend-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.trend-bar {
  width: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.trend-fill {
  width: 80%;
  background: linear-gradient(to top, #4CAF50, #45a049);
  border-radius: 5px 5px 0 0;
  min-height: 10px;
}

.settings-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

@media (max-width: 900px) {
  .settings-grid {
    grid-template-columns: 1fr;
  }
}

.settings-card {
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  transition: box-shadow 0.3s ease;
}

.settings-card:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 24px;
  border-bottom: 1px solid #f0f0f0;
  background: linear-gradient(135deg, #fafafa 0%, #ffffff 100%);
}

.card-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.card-icon {
  font-size: 24px;
}

.card-body {
  padding: 24px;
}

.card-footer {
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
  margin-top: 8px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group:last-child {
  margin-bottom: 0;
}

.form-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #555;
  margin-bottom: 8px;
}

.form-input {
  width: 100%;
  padding: 12px 16px;
  font-size: 14px;
  border: 1px solid #e0e0e0;
  border-radius: 10px;
  background: #fafafa;
  transition: all 0.3s ease;
  box-sizing: border-box;
}

.form-input:focus {
  outline: none;
  border-color: #4CAF50;
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
}

.form-input::placeholder {
  color: #aaa;
}

.form-textarea {
  resize: vertical;
  min-height: 100px;
}

.form-row {
  display: flex;
  gap: 16px;
}

.form-group-half {
  flex: 1;
  min-width: 0;
}

@media (max-width: 500px) {
  .form-row {
    flex-direction: column;
    gap: 0;
  }
  
  .form-group-half {
    width: 100%;
  }
}

.checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px 16px;
  background: #fafafa;
  border-radius: 10px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 8px 0;
}

.checkbox-input {
  width: 18px;
  height: 18px;
  accent-color: #4CAF50;
  cursor: pointer;
}

.checkbox-text {
  font-size: 14px;
  color: #555;
}

.settings-card.danger-zone {
  border: 2px solid #ffcdd2;
  background: #fff5f5;
}

.settings-card.danger-zone .card-header {
  background: linear-gradient(135deg, #ffebee 0%, #fff5f5 100%);
  border-bottom-color: #ffcdd2;
}

.settings-card.danger-zone .card-header h3 {
  color: #d32f2f;
}

.danger-tip {
  color: #666;
  font-size: 14px;
  line-height: 1.6;
  margin: 0;
}

.btn-danger {
  background: linear-gradient(135deg, #f44336 0%, #d32f2f 100%);
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 10px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn-danger:hover {
  background: linear-gradient(135deg, #d32f2f 0%, #b71c1c 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(244, 67, 54, 0.3);
}

.dark-theme .settings-card {
  background: #1e1e1e;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.3);
}

.dark-theme .settings-card:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
}

.dark-theme .card-header {
  background: linear-gradient(135deg, #252525 0%, #1e1e1e 100%);
  border-bottom-color: #333;
}

.dark-theme .card-header h3 {
  color: #e0e0e0;
}

.dark-theme .card-footer {
  border-top-color: #333;
}

.dark-theme .form-label {
  color: #bbb;
}

.dark-theme .form-input {
  background: #252525;
  border-color: #404040;
  color: #e0e0e0;
}

.dark-theme .form-input:focus {
  background: #2a2a2a;
  border-color: #4CAF50;
}

.dark-theme .form-input::placeholder {
  color: #666;
}

.dark-theme .checkbox-group {
  background: #252525;
}

.dark-theme .checkbox-text {
  color: #bbb;
}

.dark-theme .settings-card.danger-zone {
  background: #2d1f1f;
  border-color: #5c2828;
}

.dark-theme .settings-card.danger-zone .card-header {
  background: linear-gradient(135deg, #352222 0%, #2d1f1f 100%);
  border-bottom-color: #5c2828;
}

.dark-theme .danger-tip {
  color: #999;
}

.avatar-preview,
.image-preview {
  text-align: center;
}

.preview-image {
  max-width: 100%;
  max-height: 500px;
  border-radius: 10px;
}

.project-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

@media (max-width: 1024px) {
  .dashboard-layout {
    grid-template-columns: 1fr;
  }
}
</style>
