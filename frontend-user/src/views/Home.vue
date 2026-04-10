<template>
  <div class="home-container">
    <!-- 轮播图 -->
    <div class="carousel-container">
      <div class="carousel-wrapper" :style="{ transform: `translateX(-${currentSlide * (100 / carouselSlides.length)}%)` }">
        <div 
          v-for="(slide, index) in carouselSlides" 
          :key="index"
          class="carousel-slide"
          :style="{ width: (100 / carouselSlides.length) + '%' }"
        >
          <div class="slide-image-wrapper">
            <img 
              :src="slide.image" 
              :alt="slide.title" 
              loading="eager"
              @error="handleImageError($event, index)"
            />
            <div v-if="slide.imageError" class="slide-fallback">
              <span class="fallback-icon">🖼️</span>
              <span>{{ slide.title }}</span>
            </div>
          </div>
          <div class="slide-content">
            <h2>{{ slide.title }}</h2>
            <p>{{ slide.description }}</p>
            <button class="btn btn-primary" @click="handleSlideClick(slide)">了解更多</button>
          </div>
        </div>
      </div>
      <div class="carousel-dots">
        <span 
          v-for="(slide, index) in carouselSlides" 
          :key="index"
          class="dot"
          :class="{ active: currentSlide === index }"
          @click="goToSlide(index)"
        ></span>
      </div>
      <button class="carousel-btn prev" @click="prevSlide">‹</button>
      <button class="carousel-btn next" @click="nextSlide">›</button>
    </div>

    <!-- 个性化学习路径推荐 -->
    <section class="section">
      <h2 class="section-title">个性化学习路径推荐</h2>
      <div class="path-list">
        <div 
          v-for="(path, index) in learningPaths" 
          :key="path.id"
          class="path-card"
          :class="{ 'even-row': index % 2 === 1 }"
        >
          <img :src="path.image" :alt="path.title" class="path-image" loading="lazy" />
          <div class="path-content">
            <h3>{{ path.title }}</h3>
            <p>{{ path.description }}</p>
            <div class="path-stats">
              <span>📚 {{ path.courses }} 门课程</span>
              <span>⏱️ {{ path.duration }} 小时</span>
            </div>
            <button class="btn btn-primary" @click="startPath(path)">开始学习</button>
          </div>
        </div>
      </div>
    </section>

    <!-- 热门课程/技术栈展示 -->
    <section class="section">
      <h2 class="section-title">热门技术栈</h2>
      <div class="search-container">
        <input 
          type="text" 
          v-model="searchKeyword" 
          class="input search-input"
          placeholder="搜索课程..."
          @input="handleSearch"
        />
      </div>
      <div class="tech-stack-grid">
        <div 
          v-for="(tech, index) in filteredTechStacks" 
          :key="tech.id"
          class="tech-card"
          @click="viewTechDetail(tech)"
        >
          <img :src="tech.logo" :alt="tech.name" class="tech-logo" />
          <h3>{{ tech.name }}</h3>
          <p>{{ tech.description }}</p>
          <div class="tech-stats">
            <span>🔥 {{ tech.popularity }}</span>
            <span>👥 {{ tech.students }} 学员</span>
          </div>
        </div>
      </div>
      <div v-if="filteredTechStacks.length === 0" class="no-results">
        没有找到相关课程
      </div>
    </section>

    <!-- 编程挑战赛入口 -->
    <section class="section challenge-section">
      <h2 class="section-title">编程挑战赛</h2>
      <div class="challenge-container">
        <div class="challenge-card">
          <div class="challenge-header">
            <h3>本周挑战</h3>
            <div class="countdown">
              <span>倒计时：</span>
              <span class="time">{{ countdown }}</span>
            </div>
          </div>
          <p class="challenge-desc">完成算法挑战，赢取丰厚奖励！</p>
          <div class="challenge-list">
            <div 
              v-for="(challenge, index) in challenges" 
              :key="challenge.id"
              class="challenge-item"
              :class="{ 'even-row': index % 2 === 1 }"
            >
              <div class="challenge-info">
                <h4>{{ challenge.title }}</h4>
                <p>{{ challenge.description }}</p>
                <span class="difficulty" :class="challenge.difficulty">
                  {{ challenge.difficulty === 'easy' ? '简单' : challenge.difficulty === 'medium' ? '中等' : '困难' }}
                </span>
              </div>
              <button class="btn btn-secondary" @click="joinChallenge(challenge)">参与挑战</button>
            </div>
          </div>
          <button 
            class="btn btn-primary show-more-btn" 
            @click="toggleShowMore"
          >
            {{ showMoreChallenges ? '收起' : '显示更多' }}
          </button>
          <div v-show="showMoreChallenges" class="more-challenges">
            <div 
              v-for="challenge in moreChallenges" 
              :key="challenge.id"
              class="challenge-item"
            >
              <h4>{{ challenge.title }}</h4>
              <p>{{ challenge.description }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 社区热门讨论 -->
    <section class="section">
      <h2 class="section-title">社区热门讨论</h2>
      <div v-if="discussionsLoading" class="loading-placeholder">
        <p>加载中...</p>
      </div>
      <div v-else class="discussion-list">
        <div v-if="discussions.length === 0" class="empty-placeholder">
          <p>暂无讨论</p>
        </div>
        <div 
          v-for="(discussion, index) in discussions" 
          :key="discussion.id"
          class="discussion-item"
          :class="{ 'even-row': index % 2 === 1 }"
          @click="goToDiscussion(discussion)"
        >
          <div class="discussion-avatar">
            <img :src="discussion.avatar" :alt="discussion.author" />
          </div>
          <div class="discussion-content">
            <h4>{{ discussion.title }}</h4>
            <p>{{ discussion.content }}</p>
            <div class="discussion-meta">
              <span>👤 {{ discussion.author }}</span>
              <span>💬 {{ discussion.replies }} 回复</span>
              <span>👍 {{ discussion.likes }} 点赞</span>
              <span>🕐 {{ discussion.time }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 学习进度追踪 -->
    <section class="section">
      <h2 class="section-title">我的学习进度</h2>
      <div class="progress-container">
        <div class="progress-item" v-for="progress in learningProgress" :key="progress.id">
          <div class="progress-header">
            <h4>{{ progress.course }}</h4>
            <span>{{ progress.percentage }}%</span>
          </div>
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: progress.percentage + '%' }"
            ></div>
          </div>
          <p class="progress-desc">{{ progress.description }}</p>
        </div>
      </div>
    </section>

    <!-- 快速开始编码练习 -->
    <section class="section">
      <h2 class="section-title">快速开始编码练习</h2>
      <div class="quick-start-grid">
        <div 
          v-for="exercise in quickExercises" 
          :key="exercise.id"
          class="exercise-card"
          @click="startExercise(exercise)"
        >
          <div class="exercise-icon">{{ exercise.icon }}</div>
          <h3>{{ exercise.title }}</h3>
          <p>{{ exercise.description }}</p>
        </div>
      </div>
    </section>

    <!-- 随机切换图片效果 -->
    <section class="section">
      <h2 class="section-title">精彩瞬间</h2>
      <div class="random-image-container">
        <img 
          :src="currentRandomImage" 
          alt="精彩瞬间"
          class="random-image"
          @click="changeRandomImage"
        />
        <p class="image-tip">点击图片切换</p>
      </div>
    </section>
  </div>
</template>

<script>
export default {
  name: 'Home',
  data() {
    return {
      currentSlide: 0,
      searchKeyword: '',
      showMoreChallenges: false,
      countdown: '00:00:00',
      currentRandomImage: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&h=400&fit=crop',
      carouselSlides: [
        {
          chapterId: 1,
          image: 'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=1200&h=600&fit=crop',
          title: 'Vue.js 基础入门',
          description: '学习Vue.js的核心概念，掌握组件系统、响应式数据和指令系统',
          imageError: false
        },
        {
          chapterId: 2,
          image: 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=1200&h=600&fit=crop',
          title: '组件开发',
          description: '深入学习组件系统，掌握Props、Emit和Slots的使用',
          imageError: false
        },
        {
          chapterId: 3,
          image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&h=600&fit=crop',
          title: '路由管理',
          description: '使用Vue Router进行路由管理，实现动态路由和路由守卫',
          imageError: false
        },
        {
          chapterId: 4,
          image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&h=600&fit=crop',
          title: '状态管理',
          description: '使用Vuex/Pinia管理应用状态，掌握全局状态管理方案',
          imageError: false
        },
        {
          chapterId: 5,
          image: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1200&h=600&fit=crop',
          title: '项目实战',
          description: '综合项目实战练习，掌握项目架构和最佳实践',
          imageError: false
        }
      ],
      learningPaths: [
        {
          id: 1,
          title: 'Vue.js 全栈开发',
          description: '从基础到进阶，掌握Vue.js生态系统',
          image: 'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=300&h=200&fit=crop',
          courses: 15,
          duration: 120
        },
        {
          id: 2,
          title: 'React 开发实战',
          description: '学习React核心概念和最佳实践',
          image: 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=300&h=200&fit=crop',
          courses: 12,
          duration: 100
        },
        {
          id: 3,
          title: 'Node.js 后端开发',
          description: '构建高性能的后端服务',
          image: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=300&h=200&fit=crop',
          courses: 18,
          duration: 150
        }
      ],
      techStacks: [
        {
          id: 1,
          name: 'JavaScript',
          description: '现代Web开发的核心语言',
          logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg',
          popularity: '9.8',
          students: '12500'
        },
        {
          id: 2,
          name: 'Python',
          description: '简洁强大的编程语言',
          logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
          popularity: '9.5',
          students: '9800'
        },
        {
          id: 3,
          name: 'Java',
          description: '企业级应用开发首选',
          logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg',
          popularity: '9.2',
          students: '11200'
        },
        {
          id: 4,
          name: 'TypeScript',
          description: 'JavaScript的超集',
          logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg',
          popularity: '9.0',
          students: '8500'
        }
      ],
      challenges: [
        {
          id: 1,
          title: '两数之和',
          description: '在数组中找到两个数，使它们的和等于目标值',
          difficulty: 'easy'
        },
        {
          id: 2,
          title: '最长回文子串',
          description: '找出字符串中最长的回文子串',
          difficulty: 'medium'
        },
        {
          id: 3,
          title: '合并K个有序链表',
          description: '将K个有序链表合并成一个有序链表',
          difficulty: 'hard'
        }
      ],
      moreChallenges: [
        {
          id: 4,
          title: '二叉树遍历',
          description: '实现二叉树的前序、中序、后序遍历'
        },
        {
          id: 5,
          title: '动态规划基础',
          description: '学习动态规划的基本思想'
        }
      ],
      discussions: [],
      discussionsLoading: false,
      learningProgress: [
        {
          id: 1,
          course: 'Vue.js 基础教程',
          percentage: 75,
          description: '已完成 15/20 章节'
        },
        {
          id: 2,
          course: 'JavaScript 进阶',
          percentage: 45,
          description: '已完成 9/20 章节'
        },
        {
          id: 3,
          course: '算法与数据结构',
          percentage: 30,
          description: '已完成 6/20 章节'
        }
      ],
      quickExercises: [
        {
          id: 1,
          icon: '💻',
          title: 'JavaScript练习',
          description: '基础语法练习'
        },
        {
          id: 2,
          icon: '🐍',
          title: 'Python练习',
          description: 'Python编程练习'
        },
        {
          id: 3,
          icon: '⚛️',
          title: 'React练习',
          description: 'React组件开发'
        },
        {
          id: 4,
          icon: '🎯',
          title: '算法练习',
          description: '算法题练习'
        }
      ]
    }
  },
  computed: {
    // 计算属性：过滤技术栈
    filteredTechStacks() {
      if (!this.searchKeyword) {
        return this.techStacks
      }
      return this.techStacks.filter(tech => 
        tech.name.toLowerCase().includes(this.searchKeyword.toLowerCase()) ||
        tech.description.toLowerCase().includes(this.searchKeyword.toLowerCase())
      )
    }
  },
  mounted() {
    this.startCarousel()
    this.startCountdown()
    this.loadHotDiscussions()
  },
  beforeUnmount() {
    if (this.carouselTimer) {
      clearInterval(this.carouselTimer)
    }
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer)
    }
  },
  methods: {
    startCarousel() {
      if (typeof window !== 'undefined' && window.setInterval) {
        // 预加载所有轮播图图片
        this.preloadCarouselImages()
        
        this.carouselTimer = setInterval(() => {
          this.nextSlide()
        }, 5000)
      }
    },
    preloadCarouselImages() {
      this.carouselSlides.forEach((slide, index) => {
        const img = new Image()
        img.onload = () => {
          console.log(`轮播图第${index + 1}张图片预加载成功`)
        }
        img.onerror = () => {
          console.warn(`轮播图第${index + 1}张图片预加载失败`)
          this.carouselSlides[index].imageError = true
        }
        img.src = slide.image
      })
    },
    nextSlide() {
      this.currentSlide = (this.currentSlide + 1) % this.carouselSlides.length
    },
    prevSlide() {
      this.currentSlide = this.currentSlide === 0 ? this.carouselSlides.length - 1 : this.currentSlide - 1
    },
    goToSlide(index) {
      this.currentSlide = index
    },
    handleSlideClick(slide) {
      if (slide.chapterId) {
        this.$router.push({
          path: '/course',
          query: { chapterId: slide.chapterId }
        })
      } else {
        this.$router.push('/course')
      }
    },
    handleImageError(event, index) {
      console.warn(`轮播图第${index + 1}张图片加载失败`)
      this.carouselSlides[index].imageError = true
      event.target.style.display = 'none'
    },
    startCountdown() {
      if (typeof window !== 'undefined' && window.setInterval) {
        let totalSeconds = 7 * 24 * 60 * 60 // 7天
        this.countdownTimer = setInterval(() => {
          const days = Math.floor(totalSeconds / (24 * 60 * 60))
          const hours = Math.floor((totalSeconds % (24 * 60 * 60)) / (60 * 60))
          const minutes = Math.floor((totalSeconds % (60 * 60)) / 60)
          const seconds = totalSeconds % 60
          this.countdown = `${String(days).padStart(2, '0')}:${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
          totalSeconds--
          if (totalSeconds < 0) {
            clearInterval(this.countdownTimer)
          }
        }, 1000)
      }
    },
    handleSearch() {
      // 搜索功能已在计算属性中实现
    },
    startPath(path) {
      this.showToast(`开始学习：${path.title}`, 'success')
      this.$router.push('/course')
    },
    viewTechDetail(tech) {
      this.showToast(`查看详情：${tech.name}`, 'info')
    },
    joinChallenge(challenge) {
      this.showToast(`参与挑战：${challenge.title}`, 'success')
      this.$router.push('/lab')
    },
    toggleShowMore() {
      this.showMoreChallenges = !this.showMoreChallenges
    },
    startExercise(exercise) {
      this.showToast(`开始练习：${exercise.title}`, 'success')
      this.$router.push('/lab')
    },
    showToast(message, type = 'info') {
      if (this.$parent && this.$parent.$toast) {
        this.$parent.$toast.show(message, type)
      } else if (this.$root && this.$root.$toast) {
        this.$root.$toast.show(message, type)
      }
    },
    changeRandomImage() {
      const codeImages = [
        'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&h=400&fit=crop',
        'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=400&fit=crop',
        'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&h=400&fit=crop',
        'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=800&h=400&fit=crop',
        'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=400&fit=crop',
        'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=800&h=400&fit=crop'
      ]
      const randomIndex = Math.floor(Math.random() * codeImages.length)
      this.currentRandomImage = codeImages[randomIndex]
    },
    goToDiscussion(discussion) {
      this.showToast(`查看讨论：${discussion.title}`, 'info')
      // 跳转到课程页面并传递讨论ID参数
      this.$router.push({
        path: '/course',
        query: { discussionId: discussion.id }
      })
    },
    async loadHotDiscussions() {
      this.discussionsLoading = true
      try {
        const { discussionAPI } = await import('../utils/api.js')
        const result = await discussionAPI.getHot(5)
        this.discussions = (result.discussions || []).map(d => ({
          ...d,
          replies: d.replyCount || d.replies?.length || 0
        }))
      } catch (error) {
        console.error('加载热门讨论失败:', error)
        // 失败时使用默认数据（与后端数据保持一致）
        this.discussions = [
          {
            id: 3,
            title: 'TypeScript类型系统深入理解',
            content: '深入探讨TypeScript的类型系统，包括泛型、条件类型、映射类型等高级特性...',
            author: '王同学',
            avatar: 'https://ui-avatars.com/api/?name=王同学&background=FF9800&color=fff&size=50',
            replies: 1,
            likes: 150,
            time: '1天前'
          },
          {
            id: 4,
            title: 'Vue3 Composition API 最佳实践',
            content: '分享一些使用Composition API的经验和最佳实践...',
            author: '张同学',
            avatar: 'https://ui-avatars.com/api/?name=张同学&background=4CAF50&color=fff&size=50',
            replies: 1,
            likes: 120,
            time: '2小时前'
          },
          {
            id: 5,
            title: '如何优化React应用性能',
            content: '讨论React性能优化的几种方法：memo、useMemo、useCallback...',
            author: '李老师',
            avatar: 'https://ui-avatars.com/api/?name=李老师&background=2196F3&color=fff&size=50',
            replies: 0,
            likes: 95,
            time: '5小时前'
          }
        ]
      } finally {
        this.discussionsLoading = false
      }
    }
  }
}
</script>

<style scoped>
.home-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

/* 轮播图样式 */
.carousel-container {
  position: relative;
  width: 100%;
  height: 500px;
  overflow: hidden;
  border-radius: 10px;
  margin-bottom: 40px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}

.carousel-wrapper {
  display: flex;
  width: 500%;
  height: 100%;
  transition: transform 0.5s ease;
}

.carousel-slide {
  position: relative;
  flex-shrink: 0;
  height: 100%;
}

.slide-image-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
}

.carousel-slide img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.slide-fallback {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 24px;
  gap: 20px;
}

.fallback-icon {
  font-size: 64px;
}

.slide-content {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(to top, rgba(0,0,0,0.8), transparent);
  color: white;
  padding: 40px;
}

.slide-content h2 {
  font-size: 32px;
  margin-bottom: 10px;
}

.carousel-dots {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
}

.dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: rgba(255,255,255,0.5);
  cursor: pointer;
  transition: all 0.3s;
}

.dot.active {
  background: white;
  width: 30px;
  border-radius: 6px;
}

.carousel-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(255,255,255,0.3);
  border: none;
  color: white;
  font-size: 40px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.3s;
  z-index: 10;
}

.carousel-btn:hover {
  background: rgba(255,255,255,0.5);
}

.carousel-btn.prev {
  left: 20px;
}

.carousel-btn.next {
  right: 20px;
}

/* 通用section样式 */
.section {
  margin-bottom: 50px;
}

.section-title {
  font-size: 28px;
  margin-bottom: 30px;
  color: #333;
  border-left: 4px solid #4CAF50;
  padding-left: 15px;
}

.dark-theme .section-title {
  color: #e0e0e0;
}

/* 学习路径 */
.path-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.path-card {
  display: flex;
  gap: 20px;
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  transition: transform 0.3s;
}

.dark-theme .path-card {
  background: #2d2d2d;
}

.path-card:hover {
  transform: translateY(-5px);
}

.path-card.even-row {
  background: #f9f9f9;
}

.dark-theme .path-card.even-row {
  background: #252525;
}

.path-image {
  width: 200px;
  height: 150px;
  object-fit: cover;
  border-radius: 8px;
}

.path-content {
  flex: 1;
}

.path-stats {
  display: flex;
  gap: 20px;
  margin: 15px 0;
  color: #666;
}

/* 搜索框 */
.search-container {
  margin-bottom: 20px;
}

.search-input {
  max-width: 400px;
}

/* 技术栈网格 */
.tech-stack-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
}

.tech-card {
  background: white;
  border-radius: 10px;
  padding: 20px;
  text-align: center;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  cursor: pointer;
  transition: all 0.3s;
}

.dark-theme .tech-card {
  background: #2d2d2d;
}

.tech-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 20px rgba(0,0,0,0.15);
}

.tech-logo {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  margin: 0 auto 15px;
}

.tech-stats {
  display: flex;
  justify-content: space-around;
  margin-top: 15px;
  color: #666;
}

/* 挑战赛 */
.challenge-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40px;
  border-radius: 10px;
  color: white;
}

.challenge-container {
  background: rgba(255,255,255,0.1);
  border-radius: 10px;
  padding: 30px;
}

.challenge-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.countdown {
  font-size: 18px;
  font-weight: bold;
}

.time {
  color: #ffd700;
}

.challenge-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-bottom: 20px;
}

.challenge-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(255,255,255,0.1);
  padding: 15px;
  border-radius: 5px;
}

.challenge-item.even-row {
  background: rgba(255,255,255,0.15);
}

.challenge-info h4 {
  margin-bottom: 5px;
}

.difficulty {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 3px;
  font-size: 12px;
  margin-top: 5px;
}

.difficulty.easy {
  background: #4CAF50;
}

.difficulty.medium {
  background: #ff9800;
}

.difficulty.hard {
  background: #f44336;
}

.show-more-btn {
  width: 100%;
  margin-top: 10px;
}

.more-challenges {
  margin-top: 20px;
}

/* 讨论列表 */
.discussion-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.discussion-item {
  display: flex;
  gap: 15px;
  background: white;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.dark-theme .discussion-item {
  background: #2d2d2d;
}

.discussion-item.even-row {
  background: #f9f9f9;
}

.dark-theme .discussion-item.even-row {
  background: #252525;
}

.discussion-avatar img {
  width: 50px;
  height: 50px;
  border-radius: 50%;
}

.discussion-content {
  flex: 1;
}

.discussion-meta {
  display: flex;
  gap: 15px;
  margin-top: 10px;
  font-size: 14px;
  color: #666;
}

/* 学习进度 */
.progress-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.progress-item {
  background: white;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.dark-theme .progress-item {
  background: #2d2d2d;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.progress-bar {
  width: 100%;
  height: 10px;
  background: #f0f0f0;
  border-radius: 5px;
  overflow: hidden;
  margin-bottom: 10px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4CAF50, #45a049);
  transition: width 0.3s;
}

/* 快速练习 */
.quick-start-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
}

.exercise-card {
  background: white;
  padding: 30px;
  border-radius: 10px;
  text-align: center;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  cursor: pointer;
  transition: all 0.3s;
}

.dark-theme .exercise-card {
  background: #2d2d2d;
}

.exercise-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 20px rgba(0,0,0,0.15);
}

.exercise-icon {
  font-size: 48px;
  margin-bottom: 15px;
}

/* 随机图片 */
.random-image-container {
  text-align: center;
}

.random-image {
  width: 100%;
  max-width: 800px;
  height: 400px;
  object-fit: cover;
  border-radius: 10px;
  cursor: pointer;
  transition: transform 0.3s;
}

.random-image:hover {
  transform: scale(1.02);
}

.image-tip {
  margin-top: 10px;
  color: #666;
}

.no-results {
  text-align: center;
  padding: 40px;
  color: #999;
}

.loading-placeholder,
.empty-placeholder {
  text-align: center;
  padding: 40px;
  color: #999;
}

.discussion-item {
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.discussion-item:hover {
  transform: translateX(5px);
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}
</style>
