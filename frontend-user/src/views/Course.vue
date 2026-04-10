<template>
  <div class="course-container">
    <div class="course-header">
      <h1>课程学习</h1>
      <p>系统化学习编程知识</p>
    </div>

    <div class="course-layout">
      <!-- 左侧：课程章节导航 -->
      <div class="course-sidebar">
        <div class="course-info">
          <img :src="currentCourse.image" :alt="currentCourse.title" class="course-cover" />
          <h2>{{ currentCourse.title }}</h2>
          <p class="course-desc">{{ currentCourse.description }}</p>
          <div class="course-stats">
            <span>📚 {{ currentCourse.chapters }} 章节</span>
            <span>⏱️ {{ currentCourse.duration }} 小时</span>
            <span>👥 {{ currentCourse.students }} 学员</span>
          </div>
        </div>

        <div class="chapter-nav">
          <h3>课程章节</h3>
          <div class="search-box">
            <input 
              type="text" 
              v-model="chapterSearchKeyword"
              class="input"
              placeholder="搜索章节..."
            />
          </div>
          <div class="chapter-list">
            <div 
              v-for="(chapter, index) in filteredChapters"
              :key="chapter.id"
              class="chapter-item"
              :class="{ 
                active: currentChapter.id === chapter.id,
                'even-row': index % 2 === 1,
                completed: chapter.completed
              }"
              @click="selectChapter(chapter)"
            >
              <span class="chapter-number">{{ index + 1 }}</span>
              <div class="chapter-content">
                <h4>{{ chapter.title }}</h4>
                <p>{{ chapter.description }}</p>
                <div class="chapter-progress">
                  <div class="progress-bar">
                    <div 
                      class="progress-fill" 
                      :style="{ width: chapter.progress + '%' }"
                    ></div>
                  </div>
                  <span>{{ chapter.progress }}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 中间：主要内容区 -->
      <div class="course-main">
        <div class="lesson-header">
          <h2>{{ currentChapter.title }}</h2>
          <div class="lesson-actions">
            <button class="btn btn-secondary" @click="prevChapter">上一章</button>
            <button class="btn btn-secondary" @click="nextChapter">下一章</button>
            <button class="btn btn-primary" @click="toggleNote">{{ showNote ? '隐藏笔记' : '显示笔记' }}</button>
          </div>
        </div>

        <!-- 视频教程 -->
        <div class="video-section">
          <div class="video-wrapper">
            <div v-if="!videoLoaded" class="video-placeholder" @click="loadVideo">
              <div class="video-thumbnail">
                <img :src="getVideoThumbnail()" :alt="currentChapter.title" />
                <div class="play-button-overlay">
                  <span class="play-icon">▶</span>
                </div>
                <div class="video-duration-badge">{{ currentChapter.videoDuration || '15:30' }}</div>
              </div>
              <div class="video-info-overlay">
                <h4>{{ currentChapter.title }}</h4>
                <p>点击播放视频教程</p>
              </div>
            </div>
            <iframe 
              v-else
              :src="currentChapter.videoUrl + '?autoplay=1&rel=0'" 
              frameborder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
              class="video-player"
            ></iframe>
          </div>
          <div class="video-controls">
            <div class="control-left">
              <button class="btn btn-secondary" @click="toggleVideo">
                {{ videoLoaded ? '🔄 重新加载' : '▶️ 播放视频' }}
              </button>
              <span class="video-time">时长：{{ currentChapter.videoDuration || '15:30' }}</span>
            </div>
            <div class="control-right">
              <span class="video-quality">HD 1080p</span>
              <button class="btn btn-icon" @click="toggleFullscreen" title="全屏">🔲</button>
            </div>
          </div>
        </div>

        <!-- 知识点卡片 -->
        <div class="knowledge-cards">
          <h3>知识点</h3>
          <div class="cards-grid">
            <div 
              v-for="(card, index) in currentChapter.knowledgePoints"
              :key="card.id"
              class="knowledge-card"
              :class="{ 'even-row': index % 2 === 1 }"
              @click="viewCardDetail(card)"
            >
              <div class="card-icon">{{ card.icon }}</div>
              <h4>{{ card.title }}</h4>
              <p>{{ card.description }}</p>
            </div>
          </div>
        </div>

        <!-- 示例代码 -->
        <div class="code-examples">
          <h3>代码示例</h3>
          <div class="example-tabs">
            <button 
              v-for="example in codeExamples"
              :key="example.id"
              class="example-tab"
              :class="{ active: currentExample.id === example.id }"
              @click="selectExample(example)"
            >
              {{ example.title }}
            </button>
          </div>
          <div class="example-content">
            <pre><code>{{ currentExample.code }}</code></pre>
            <button class="btn btn-primary" @click="runExample">运行示例</button>
          </div>
        </div>

        <!-- 章节练习题 -->
        <div class="exercises-section">
          <h3>章节练习</h3>
          <div class="exercises-list">
            <div 
              v-for="(exercise, index) in currentChapter.exercises"
              :key="exercise.id"
              class="exercise-item"
              :class="{ 'even-row': index % 2 === 1 }"
            >
              <div class="exercise-info">
                <h4>{{ exercise.title }}</h4>
                <p>{{ exercise.description }}</p>
                <span class="exercise-difficulty" :class="exercise.difficulty">
                  {{ exercise.difficulty === 'easy' ? '简单' : exercise.difficulty === 'medium' ? '中等' : '困难' }}
                </span>
              </div>
              <button class="btn btn-primary" @click="startExercise(exercise)">开始练习</button>
            </div>
          </div>
        </div>

        <!-- 学习笔记 -->
        <div v-show="showNote" class="notes-section">
          <h3>我的笔记</h3>
          <textarea 
            v-model="currentNote"
            class="note-editor"
            placeholder="在这里记录你的学习笔记..."
          ></textarea>
          <div class="note-actions">
            <button class="btn btn-primary" @click="saveNote">保存笔记</button>
            <button class="btn btn-secondary" @click="clearNote">清空</button>
          </div>
        </div>
      </div>

      <!-- 右侧：讨论区 -->
      <div class="course-discussion">
        <div class="discussion-header">
          <h3>讨论区</h3>
          <button class="btn btn-primary" @click="showPostModal = true">发布讨论</button>
        </div>

        <!-- 加载状态 -->
        <div v-if="discussionsLoading" class="loading-state">
          <span>加载中...</span>
        </div>

        <!-- 讨论列表 -->
        <div v-else class="discussion-list">
          <div v-if="discussions.length === 0" class="empty-state">
            <p>暂无讨论，来发起第一个话题吧！</p>
          </div>
          <div 
            v-for="(post, index) in discussions"
            :key="post.id"
            class="discussion-post"
            :class="{ 'even-row': index % 2 === 1 }"
          >
            <div class="post-header">
              <img :src="post.avatar" :alt="post.author" class="post-avatar" />
              <div class="post-author-info">
                <h4>{{ post.author }}</h4>
                <span class="post-time">{{ post.time }}</span>
              </div>
            </div>
            <div class="post-content">
              <h5>{{ post.title }}</h5>
              <p>{{ post.content }}</p>
            </div>
            <div class="post-actions">
              <button 
                class="action-btn like-btn" 
                :class="{ 'liked': post.isLiked }"
                @click="likePost(post)"
                :disabled="post.liking"
                :title="post.isLiked ? '取消点赞' : '点赞'"
              >
                <span class="like-icon">👍</span>
                <span class="like-count">{{ post.likes }}</span>
              </button>
              <button class="action-btn" @click="openReplyModal(post)">
                💬 {{ post.replyCount || post.replies?.length || 0 }}
              </button>
            </div>
            
            <!-- 显示回复预览 -->
            <div v-if="post.replies && post.replies.length > 0" class="replies-preview">
              <div 
                v-for="reply in post.replies.slice(0, 2)" 
                :key="reply.id"
                class="reply-item"
              >
                <strong>{{ reply.author }}：</strong>{{ reply.content }}
              </div>
              <button 
                v-if="post.replies.length > 2" 
                class="view-more-btn"
                @click="openReplyModal(post)"
              >
                查看全部 {{ post.replies.length }} 条回复
              </button>
            </div>
          </div>
          
          <!-- 加载更多 -->
          <button 
            v-if="hasMoreDiscussions" 
            class="btn btn-secondary load-more-btn"
            @click="loadMoreDiscussions"
            :disabled="loadingMore"
          >
            {{ loadingMore ? '加载中...' : '加载更多' }}
          </button>
        </div>

        <!-- 时间轴展示 -->
        <div class="timeline-section">
          <h3>学习时间轴</h3>
          <div class="timeline">
            <div 
              v-for="(event, index) in timelineEvents"
              :key="event.id"
              class="timeline-item"
              :class="{ 'even-row': index % 2 === 1 }"
            >
              <div class="timeline-dot"></div>
              <div class="timeline-content">
                <h4>{{ event.title }}</h4>
                <p>{{ event.description }}</p>
                <span class="timeline-time">{{ event.time }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 发布讨论模态框 -->
    <Modal v-if="showPostModal" title="发布讨论" @close="showPostModal = false">
      <div class="post-form">
        <div class="form-group">
          <label>标题</label>
          <input 
            type="text" 
            v-model="newPost.title"
            class="input"
            placeholder="请输入讨论标题"
          />
        </div>
        <div class="form-group">
          <label>内容</label>
          <textarea 
            v-model="newPost.content"
            class="input"
            rows="5"
            placeholder="详细描述你的问题或想法..."
          ></textarea>
        </div>
        <button 
          class="btn btn-primary" 
          @click="submitPost"
          :disabled="submittingPost"
        >
          {{ submittingPost ? '发布中...' : '发布讨论' }}
        </button>
      </div>
    </Modal>

    <!-- 回复模态框 -->
    <Modal v-if="showReplyModal" :title="'回复：' + (currentReplyPost?.title || '')" @close="closeReplyModal">
      <div class="reply-modal-content">
        <!-- 原帖内容 -->
        <div class="original-post">
          <div class="post-author">
            <img :src="currentReplyPost?.avatar" class="small-avatar" />
            <span>{{ currentReplyPost?.author }}</span>
          </div>
          <p>{{ currentReplyPost?.content }}</p>
        </div>

        <!-- 回复列表 -->
        <div class="replies-section">
          <h4>全部回复 ({{ currentReplyPost?.replies?.length || 0 }})</h4>
          <div class="replies-list">
            <div v-if="!currentReplyPost?.replies?.length" class="no-replies">
              暂无回复，来发表第一条评论吧！
            </div>
            <div 
              v-for="reply in currentReplyPost?.replies" 
              :key="reply.id"
              class="reply-detail"
            >
              <div class="reply-header">
                <img :src="reply.avatar" class="small-avatar" />
                <span class="reply-author">{{ reply.author }}</span>
                <span class="reply-time">{{ reply.time }}</span>
              </div>
              <p class="reply-content">{{ reply.content }}</p>
            </div>
          </div>
        </div>

        <!-- 发表回复 -->
        <div class="reply-input-section">
          <textarea 
            v-model="replyContent"
            class="input"
            rows="3"
            placeholder="写下你的回复..."
          ></textarea>
          <button 
            class="btn btn-primary"
            @click="submitReply"
            :disabled="submittingReply || !replyContent.trim()"
          >
            {{ submittingReply ? '发送中...' : '发送回复' }}
          </button>
        </div>
      </div>
    </Modal>
  </div>
</template>

<script>
import Modal from '../components/Modal.vue'

export default {
  name: 'Course',
  components: {
    Modal
  },
  data() {
    return {
      showNote: false,
      showPostModal: false,
      isPlaying: false,
      videoLoaded: false,
      videoTime: '00:00 / 15:30',
      chapterSearchKeyword: '',
      currentNote: '',
      currentCourse: {
        title: 'Vue.js 全栈开发',
        description: '从零开始学习Vue.js，掌握现代前端开发技术',
        image: 'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=300&h=200&fit=crop',
        chapters: 15,
        duration: 120,
        students: 12500
      },
      currentChapter: {
        id: 1,
        title: 'Vue.js 基础入门',
        description: '学习Vue.js的核心概念和基本用法',
        videoUrl: 'https://www.youtube.com/embed/YrxBCBibVo0',
        videoDuration: '15:30',
        knowledgePoints: [
          { id: 1, icon: '📦', title: '组件系统', description: '理解Vue组件的基本概念' },
          { id: 2, icon: '🔄', title: '响应式数据', description: '掌握数据绑定的原理' },
          { id: 3, icon: '⚡', title: '指令系统', description: '学习常用指令的使用' }
        ],
        exercises: [
          {
            id: 1,
            title: '创建第一个组件',
            description: '练习创建和使用Vue组件',
            difficulty: 'easy'
          },
          {
            id: 2,
            title: '实现数据绑定',
            description: '练习使用v-model实现双向绑定',
            difficulty: 'medium'
          }
        ]
      },
      chapters: [
        {
          id: 1,
          title: 'Vue.js 基础入门',
          description: '学习Vue.js的核心概念',
          progress: 80,
          completed: false,
          videoUrl: 'https://www.youtube.com/embed/YrxBCBibVo0',
          videoDuration: '15:30',
          knowledgePoints: [
            { id: 1, icon: '📦', title: '组件系统', description: '理解Vue组件的基本概念' },
            { id: 2, icon: '🔄', title: '响应式数据', description: '掌握数据绑定的原理' },
            { id: 3, icon: '⚡', title: '指令系统', description: '学习常用指令的使用' }
          ],
          exercises: [
            { id: 1, title: '创建第一个组件', description: '练习创建和使用Vue组件', difficulty: 'easy' },
            { id: 2, title: '实现数据绑定', description: '练习使用v-model实现双向绑定', difficulty: 'medium' }
          ]
        },
        {
          id: 2,
          title: '组件开发',
          description: '深入学习组件系统',
          progress: 60,
          completed: false,
          videoUrl: 'https://www.youtube.com/embed/bzlFvd0b65c',
          videoDuration: '22:45',
          knowledgePoints: [
            { id: 1, icon: '🧩', title: 'Props属性', description: '父组件向子组件传递数据' },
            { id: 2, icon: '📤', title: 'Emit事件', description: '子组件向父组件发送消息' },
            { id: 3, icon: '🔌', title: 'Slots插槽', description: '实现组件内容分发' }
          ],
          exercises: [
            { id: 1, title: '组件通信', description: '实现父子组件数据传递', difficulty: 'medium' },
            { id: 2, title: '插槽应用', description: '使用具名插槽实现布局', difficulty: 'medium' }
          ]
        },
        {
          id: 3,
          title: '路由管理',
          description: '使用Vue Router进行路由管理',
          progress: 40,
          completed: false,
          videoUrl: 'https://www.youtube.com/embed/juocv4AtrHo',
          videoDuration: '18:20',
          knowledgePoints: [
            { id: 1, icon: '🛤️', title: '路由配置', description: '定义应用路由规则' },
            { id: 2, icon: '🔀', title: '动态路由', description: '实现带参数的路由' },
            { id: 3, icon: '🛡️', title: '路由守卫', description: '保护路由访问权限' }
          ],
          exercises: [
            { id: 1, title: '基础路由', description: '配置多页面路由', difficulty: 'easy' },
            { id: 2, title: '路由守卫', description: '实现登录验证', difficulty: 'hard' }
          ]
        },
        {
          id: 4,
          title: '状态管理',
          description: '使用Vuex/Pinia管理应用状态',
          progress: 20,
          completed: false,
          videoUrl: 'https://www.youtube.com/embed/5lVQgZzLMHc',
          videoDuration: '25:10',
          knowledgePoints: [
            { id: 1, icon: '📊', title: 'State状态', description: '定义全局状态数据' },
            { id: 2, icon: '🔄', title: 'Mutations', description: '同步修改状态' },
            { id: 3, icon: '⚡', title: 'Actions', description: '异步操作处理' }
          ],
          exercises: [
            { id: 1, title: '全局状态', description: '实现用户登录状态管理', difficulty: 'medium' },
            { id: 2, title: '模块化', description: '使用模块组织状态', difficulty: 'hard' }
          ]
        },
        {
          id: 5,
          title: '项目实战',
          description: '综合项目实战练习',
          progress: 0,
          completed: false,
          videoUrl: 'https://www.youtube.com/embed/qZXt1Aom3Cs',
          videoDuration: '45:30',
          knowledgePoints: [
            { id: 1, icon: '🏗️', title: '项目架构', description: '设计合理的项目结构' },
            { id: 2, icon: '🔧', title: '最佳实践', description: '遵循Vue开发规范' },
            { id: 3, icon: '🚀', title: '性能优化', description: '提升应用性能' }
          ],
          exercises: [
            { id: 1, title: '待办应用', description: '实现完整的Todo应用', difficulty: 'medium' },
            { id: 2, title: '电商首页', description: '开发电商网站首页', difficulty: 'hard' }
          ]
        }
      ],
      codeExamples: [
        {
          id: 1,
          title: '基础示例',
          code: 'const app = Vue.createApp({\n  data() {\n    return {\n      message: "Hello Vue!"\n    }\n  }\n})'
        },
        {
          id: 2,
          title: '组件示例',
          code: 'Vue.component("my-component", {\n  template: "<div>My Component</div>"\n})'
        }
      ],
      currentExample: {
        id: 1,
        title: '基础示例',
        code: 'const app = Vue.createApp({\n  data() {\n    return {\n      message: "Hello Vue!"\n    }\n  }\n})'
      },
      discussions: [],
      discussionsLoading: false,
      discussionPage: 1,
      hasMoreDiscussions: false,
      loadingMore: false,
      submittingPost: false,
      showReplyModal: false,
      currentReplyPost: null,
      replyContent: '',
      submittingReply: false,
      timelineEvents: [
        {
          id: 1,
          title: '开始学习',
          description: '开始学习Vue.js基础入门',
          time: '2024-01-15 09:00'
        },
        {
          id: 2,
          title: '完成第一章',
          description: '完成了Vue.js基础入门的学习',
          time: '2024-01-15 11:30'
        },
        {
          id: 3,
          title: '开始第二章',
          description: '开始学习组件开发',
          time: '2024-01-16 10:00'
        }
      ],
      newPost: {
        title: '',
        content: ''
      }
    }
  },
  computed: {
    // 计算属性：过滤章节
    filteredChapters() {
      if (!this.chapterSearchKeyword) {
        return this.chapters
      }
      return this.chapters.filter(chapter =>
        chapter.title.toLowerCase().includes(this.chapterSearchKeyword.toLowerCase()) ||
        chapter.description.toLowerCase().includes(this.chapterSearchKeyword.toLowerCase())
      )
    }
  },
  methods: {
    selectChapter(chapter) {
      const fullChapter = this.chapters.find(c => c.id === chapter.id)
      this.currentChapter = {
        ...chapter,
        videoUrl: fullChapter?.videoUrl || chapter.videoUrl,
        videoDuration: fullChapter?.videoDuration || '15:00',
        knowledgePoints: fullChapter?.knowledgePoints || [
          { id: 1, icon: '📦', title: '知识点1', description: '描述1' },
          { id: 2, icon: '🔄', title: '知识点2', description: '描述2' }
        ],
        exercises: fullChapter?.exercises || [
          { id: 1, title: '练习1', description: '练习描述1', difficulty: 'easy' },
          { id: 2, title: '练习2', description: '练习描述2', difficulty: 'medium' }
        ]
      }
      this.videoTime = `00:00 / ${this.currentChapter.videoDuration}`
      this.isPlaying = false
      this.videoLoaded = false
      
      // 先从本地加载笔记
      if (typeof window !== 'undefined' && window.localStorage) {
        this.currentNote = localStorage.getItem(`note_${chapter.id}`) || ''
      } else {
        this.currentNote = ''
      }
      
      // 如果已登录，从后端加载
      this.loadNoteFromBackend(chapter.id)
    },
    prevChapter() {
      const currentIndex = this.chapters.findIndex(c => c.id === this.currentChapter.id)
      if (currentIndex > 0) {
        this.selectChapter(this.chapters[currentIndex - 1])
      }
    },
    nextChapter() {
      const currentIndex = this.chapters.findIndex(c => c.id === this.currentChapter.id)
      if (currentIndex < this.chapters.length - 1) {
        this.selectChapter(this.chapters[currentIndex + 1])
      }
    },
    toggleNote() {
      this.showNote = !this.showNote
    },
    async saveNote() {
      // 本地保存
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(`note_${this.currentChapter.id}`, this.currentNote)
      }
      
      // 如果已登录，保存到后端
      try {
        const api = await import('../utils/api.js')
        const userId = api.getCurrentUserId()
        if (userId && this.currentChapter && this.currentChapter.id) {
          await api.noteAPI.save(userId, this.currentChapter.id, this.currentNote)
        }
      } catch (error) {
        console.warn('保存笔记到后端失败:', error)
      }
      
      this.showToast('笔记保存成功！', 'success')
    },
    clearNote() {
      this.currentNote = ''
    },
    viewCardDetail(card) {
      this.showToast(`查看知识点：${card.title}`, 'info')
    },
    selectExample(example) {
      this.currentExample = example
    },
    runExample() {
      this.showToast('运行代码示例', 'info')
    },
    startExercise(exercise) {
      this.showToast(`开始练习：${exercise.title}`, 'success')
      this.$router.push('/lab')
    },
    async loadDiscussions() {
      this.discussionsLoading = true
      try {
        const { discussionAPI } = await import('../utils/api.js')
        const result = await discussionAPI.getList({
          courseId: 1,
          page: 1,
          limit: 10
        })
        this.discussions = result.discussions || []
        this.hasMoreDiscussions = result.page < result.totalPages
        this.discussionPage = 1
      } catch (error) {
        console.error('加载讨论失败:', error)
        this.showToast('加载讨论失败', 'error')
      } finally {
        this.discussionsLoading = false
      }
    },
    
    checkUrlForChapter() {
      const urlParams = new URLSearchParams(window.location.search)
      const chapterId = urlParams.get('chapterId')
      
      if (chapterId) {
        const targetChapter = this.chapters.find(c => c.id === parseInt(chapterId))
        
        if (targetChapter) {
          this.selectChapter(targetChapter)
          this.showToast(`已跳转到：${targetChapter.title}`, 'success')
        }
        
        // 清除URL参数
        const newUrl = window.location.pathname
        window.history.replaceState({}, '', newUrl)
      }
    },
    
    checkUrlForDiscussion() {
      const urlParams = new URLSearchParams(window.location.search)
      const discussionId = urlParams.get('discussionId')
      
      if (discussionId) {
        // 查找对应的讨论
        const targetDiscussion = this.discussions.find(d => d.id === parseInt(discussionId))
        
        if (targetDiscussion) {
          // 找到了，打开回复模态框显示详情
          this.$nextTick(() => {
            this.openReplyModal(targetDiscussion)
            // 滚动到讨论区
            const discussionSection = document.querySelector('.course-discussion')
            if (discussionSection) {
              discussionSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
          })
        } else {
          // 没找到，提示用户
          this.showToast('该讨论不存在或已被删除', 'warning')
        }
        
        // 清除URL参数，避免刷新时重复打开
        const newUrl = window.location.pathname
        window.history.replaceState({}, '', newUrl)
      }
    },
    
    async loadMoreDiscussions() {
      if (this.loadingMore) return
      this.loadingMore = true
      try {
        const { discussionAPI } = await import('../utils/api.js')
        const result = await discussionAPI.getList({
          courseId: 1,
          page: this.discussionPage + 1,
          limit: 10
        })
        this.discussions.push(...(result.discussions || []))
        this.discussionPage++
        this.hasMoreDiscussions = result.page < result.totalPages
      } catch (error) {
        console.error('加载更多讨论失败:', error)
        this.showToast('加载失败', 'error')
      } finally {
        this.loadingMore = false
      }
    },
    
    async likePost(post) {
      if (post.liking) return
      post.liking = true
      
      try {
        const { discussionAPI, getCurrentUserId } = await import('../utils/api.js')
        const userId = getCurrentUserId()
        const result = await discussionAPI.toggleLike(post.id, userId)
        
        post.likes = result.likes
        post.isLiked = result.liked
        this.showToast(result.liked ? '已点赞' : '已取消点赞', 'success')
      } catch (error) {
        console.error('点赞失败:', error)
        this.showToast('操作失败', 'error')
      } finally {
        post.liking = false
      }
    },
    
    openReplyModal(post) {
      this.currentReplyPost = post
      this.replyContent = ''
      this.showReplyModal = true
    },
    
    closeReplyModal() {
      this.showReplyModal = false
      this.currentReplyPost = null
      this.replyContent = ''
    },
    
    async submitReply() {
      if (!this.replyContent.trim() || this.submittingReply) return
      
      this.submittingReply = true
      try {
        const { discussionAPI, getCurrentUserId } = await import('../utils/api.js')
        const userId = getCurrentUserId()
        
        const result = await discussionAPI.reply(this.currentReplyPost.id, {
          content: this.replyContent.trim(),
          userId
        })
        
        // 更新本地数据
        if (!this.currentReplyPost.replies) {
          this.currentReplyPost.replies = []
        }
        this.currentReplyPost.replies.push(result.reply)
        this.currentReplyPost.replyCount = result.replyCount
        
        this.replyContent = ''
        this.showToast('回复成功！', 'success')
      } catch (error) {
        console.error('回复失败:', error)
        this.showToast('回复失败', 'error')
      } finally {
        this.submittingReply = false
      }
    },
    
    async submitPost() {
      if (!this.newPost.title || !this.newPost.content) {
        this.showToast('请填写完整信息', 'warning')
        return
      }
      
      this.submittingPost = true
      try {
        const { discussionAPI, getCurrentUserId } = await import('../utils/api.js')
        const userId = getCurrentUserId()
        
        const result = await discussionAPI.create({
          title: this.newPost.title,
          content: this.newPost.content,
          courseId: 1,
          userId
        })
        
        // 添加到列表顶部
        this.discussions.unshift(result.discussion)
        
        this.newPost = { title: '', content: '' }
        this.showPostModal = false
        this.showToast('发布成功！', 'success')
      } catch (error) {
        console.error('发布失败:', error)
        this.showToast('发布失败', 'error')
      } finally {
        this.submittingPost = false
      }
    },
    async loadNoteFromBackend(chapterId) {
      try {
        const api = await import('../utils/api.js')
        const userId = api.getCurrentUserId()
        if (userId && chapterId) {
          const result = await api.noteAPI.get(userId, chapterId)
          if (result.note && result.note.content) {
            this.currentNote = result.note.content
          }
        }
      } catch (error) {
        console.warn('从后端加载笔记失败:', error)
      }
    },
    showToast(message, type = 'info') {
      if (this.$parent && this.$parent.$toast) {
        this.$parent.$toast.show(message, type)
      } else if (this.$root && this.$root.$toast) {
        this.$root.$toast.show(message, type)
      }
    },
    togglePlayPause() {
      this.isPlaying = !this.isPlaying
    },
    loadVideo() {
      this.videoLoaded = true
      this.isPlaying = true
    },
    toggleVideo() {
      if (this.videoLoaded) {
        this.videoLoaded = false
        this.isPlaying = false
      } else {
        this.loadVideo()
      }
    },
    toggleFullscreen() {
      const videoWrapper = this.$el.querySelector('.video-wrapper')
      if (videoWrapper) {
        if (document.fullscreenElement) {
          document.exitFullscreen()
        } else {
          videoWrapper.requestFullscreen()
        }
      }
    },
    getVideoThumbnail() {
      const thumbnails = {
        1: 'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=800&h=450&fit=crop',
        2: 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=800&h=450&fit=crop',
        3: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&h=450&fit=crop',
        4: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=450&fit=crop',
        5: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=450&fit=crop'
      }
      return thumbnails[this.currentChapter.id] || thumbnails[1]
    }
  },
  mounted() {
    // 检查URL参数，自动选择对应章节
    this.checkUrlForChapter()
    
    // 加载保存的笔记
    if (typeof window !== 'undefined' && window.localStorage) {
      this.currentNote = localStorage.getItem(`note_${this.currentChapter.id}`) || ''
    } else {
      this.currentNote = ''
    }
    
    // 加载讨论列表，然后检查URL参数
    this.loadDiscussions().then(() => {
      this.checkUrlForDiscussion()
    })
  }
}
</script>

<style scoped>
.course-container {
  max-width: 1600px;
  margin: 0 auto;
  padding: 20px;
}

.course-header {
  text-align: center;
  margin-bottom: 30px;
}

.course-layout {
  display: grid;
  grid-template-columns: 300px 1fr 350px;
  gap: 20px;
}

/* 左侧边栏 */
.course-sidebar {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.course-info {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  text-align: center;
}

.dark-theme .course-info {
  background: #2d2d2d;
}

.course-cover {
  width: 100%;
  height: 150px;
  object-fit: cover;
  border-radius: 8px;
  margin-bottom: 15px;
}

.course-stats {
  display: flex;
  justify-content: space-around;
  margin-top: 15px;
  font-size: 14px;
  color: #666;
}

.chapter-nav {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.dark-theme .chapter-nav {
  background: #2d2d2d;
}

.chapter-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 15px;
}

.chapter-item {
  display: flex;
  gap: 10px;
  padding: 15px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  background: #f9f9f9;
}

.dark-theme .chapter-item {
  background: #252525;
}

.chapter-item:hover {
  background: #e8f5e9;
}

.dark-theme .chapter-item:hover {
  background: #2d4a2d;
}

.chapter-item.active {
  background: #4CAF50;
  color: white;
}

.chapter-item.completed::before {
  content: '✓';
  color: #4CAF50;
  font-weight: bold;
  margin-right: 5px;
}

.chapter-item.even-row {
  background: #f0f0f0;
}

.dark-theme .chapter-item.even-row {
  background: #1f1f1f;
}

.chapter-number {
  font-weight: bold;
  min-width: 30px;
}

.chapter-content {
  flex: 1;
}

.chapter-content h4 {
  margin-bottom: 5px;
}

.chapter-progress {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
}

.progress-bar {
  flex: 1;
  height: 6px;
  background: #f0f0f0;
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #4CAF50;
  transition: width 0.3s;
}

/* 中间主内容 */
.course-main {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.lesson-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.lesson-actions {
  display: flex;
  gap: 10px;
}

.video-section {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.dark-theme .video-section {
  background: #2d2d2d;
}

.video-wrapper {
  position: relative;
  padding-bottom: 56.25%;
  height: 0;
  overflow: hidden;
  border-radius: 8px;
  margin-bottom: 15px;
  background: #000;
}

.video-placeholder {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
  overflow: hidden;
}

.video-thumbnail {
  position: relative;
  width: 100%;
  height: 100%;
}

.video-thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.video-placeholder:hover .video-thumbnail img {
  transform: scale(1.05);
}

.play-button-overlay {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 80px;
  height: 80px;
  background: rgba(76, 175, 80, 0.9);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
}

.video-placeholder:hover .play-button-overlay {
  background: rgba(76, 175, 80, 1);
  transform: translate(-50%, -50%) scale(1.1);
}

.play-icon {
  font-size: 32px;
  color: white;
  margin-left: 5px;
}

.video-duration-badge {
  position: absolute;
  bottom: 10px;
  right: 10px;
  background: rgba(0,0,0,0.8);
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.video-info-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(to top, rgba(0,0,0,0.8), transparent);
  color: white;
  padding: 40px 20px 20px;
}

.video-info-overlay h4 {
  margin: 0 0 5px 0;
  font-size: 18px;
}

.video-info-overlay p {
  margin: 0;
  font-size: 14px;
  opacity: 0.8;
}

.video-player {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.video-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.control-left, .control-right {
  display: flex;
  align-items: center;
  gap: 15px;
}

.video-quality {
  background: #4CAF50;
  color: white;
  padding: 3px 8px;
  border-radius: 3px;
  font-size: 11px;
  font-weight: 500;
}

.btn-icon {
  background: none;
  border: 1px solid #ddd;
  padding: 5px 10px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  transition: all 0.2s;
}

.btn-icon:hover {
  background: #f0f0f0;
}

.dark-theme .btn-icon {
  border-color: #555;
}

.dark-theme .btn-icon:hover {
  background: #3d3d3d;
}

.knowledge-cards {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.dark-theme .knowledge-cards {
  background: #2d2d2d;
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 15px;
  margin-top: 15px;
}

.knowledge-card {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
}

.dark-theme .knowledge-card {
  background: #252525;
}

.knowledge-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}

.knowledge-card.even-row {
  background: #f0f0f0;
}

.dark-theme .knowledge-card.even-row {
  background: #1f1f1f;
}

.card-icon {
  font-size: 48px;
  margin-bottom: 10px;
}

.code-examples {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.code-examples h3 {
  margin: 0 0 16px 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.dark-theme .code-examples h3 {
  color: #e0e0e0;
}

.dark-theme .code-examples {
  background: #2d2d2d;
}

.example-tabs {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.example-tab {
  padding: 10px 24px;
  border: 1px solid #e0e0e0;
  background: #f8f9fa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 14px;
  font-weight: 500;
  color: #555;
}

.example-tab:hover {
  background: #e8f5e9;
  border-color: #4CAF50;
  color: #4CAF50;
}

.dark-theme .example-tab {
  background: #3d3d3d;
  border-color: #555;
  color: #ccc;
}

.dark-theme .example-tab:hover {
  background: #2d4a2d;
  border-color: #4CAF50;
  color: #4CAF50;
}

.example-tab.active {
  background: #4CAF50;
  color: white;
  border-color: #4CAF50;
}

.example-tab.active:hover {
  background: #45a049;
  color: white;
}

.example-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.example-content pre {
  background: #1e1e1e;
  padding: 20px 24px;
  border-radius: 10px;
  overflow-x: auto;
  color: #d4d4d4;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.6;
  margin: 0;
}

.example-content pre code {
  white-space: pre-wrap;
  word-break: break-word;
}

.example-content .btn {
  align-self: flex-start;
}

.exercises-section {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.dark-theme .exercises-section {
  background: #2d2d2d;
}

.exercises-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-top: 15px;
}

.exercise-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #f9f9f9;
  border-radius: 8px;
}

.dark-theme .exercise-item {
  background: #252525;
}

.exercise-item.even-row {
  background: #f0f0f0;
}

.dark-theme .exercise-item.even-row {
  background: #1f1f1f;
}

.exercise-difficulty {
  padding: 3px 10px;
  border-radius: 3px;
  font-size: 12px;
  margin-top: 5px;
  display: inline-block;
}

.exercise-difficulty.easy {
  background: #4CAF50;
  color: white;
}

.exercise-difficulty.medium {
  background: #ff9800;
  color: white;
}

.exercise-difficulty.hard {
  background: #f44336;
  color: white;
}

.notes-section {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.dark-theme .notes-section {
  background: #2d2d2d;
}

.note-editor {
  width: 100%;
  min-height: 200px;
  padding: 15px;
  border: 1px solid #ddd;
  border-radius: 5px;
  font-size: 14px;
  margin-bottom: 15px;
  resize: vertical;
}

.note-actions {
  display: flex;
  gap: 10px;
}

/* 右侧讨论区 */
.course-discussion {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.discussion-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.dark-theme .discussion-header {
  background: #2d2d2d;
}

.discussion-list {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.dark-theme .discussion-list {
  background: #2d2d2d;
}

.discussion-post {
  padding: 15px;
  border-bottom: 1px solid #eee;
  margin-bottom: 15px;
}

.dark-theme .discussion-post {
  border-bottom-color: #555;
}

.discussion-post:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.discussion-post.even-row {
  background: #f9f9f9;
  border-radius: 5px;
  padding: 15px;
}

.dark-theme .discussion-post.even-row {
  background: #252525;
}

.post-header {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}

.post-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
}

.post-author-info h4 {
  margin: 0;
  font-size: 14px;
}

.post-time {
  font-size: 12px;
  color: #999;
}

.post-content h5 {
  margin: 10px 0 5px;
}

.post-actions {
  display: flex;
  gap: 15px;
  margin-top: 10px;
}

.action-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #666;
  font-size: 14px;
}

/* 时间轴 */
.timeline-section {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.dark-theme .timeline-section {
  background: #2d2d2d;
}

.timeline {
  position: relative;
  padding-left: 30px;
  margin-top: 20px;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 10px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: #ddd;
}

.timeline-item {
  position: relative;
  margin-bottom: 30px;
  padding: 15px;
  background: #f9f9f9;
  border-radius: 8px;
}

.dark-theme .timeline-item {
  background: #252525;
}

.timeline-item.even-row {
  background: #f0f0f0;
}

.dark-theme .timeline-item.even-row {
  background: #1f1f1f;
}

.timeline-dot {
  position: absolute;
  left: -25px;
  top: 20px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #4CAF50;
  border: 3px solid white;
}

.dark-theme .timeline-dot {
  border-color: #2d2d2d;
}

.timeline-content h4 {
  margin-bottom: 5px;
}

.timeline-time {
  font-size: 12px;
  color: #999;
}

.post-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

/* 讨论区增强样式 */
.loading-state,
.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #666;
}

.dark-theme .loading-state,
.dark-theme .empty-state {
  color: #999;
}

.like-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: all 0.2s ease;
}

.like-btn .like-icon {
  display: inline-block;
  transition: transform 0.2s ease;
}

.like-btn.liked {
  color: #4CAF50;
  font-weight: 600;
}

.like-btn.liked .like-icon {
  transform: scale(1.2);
}

.like-btn:hover:not(:disabled) {
  transform: scale(1.05);
}

.action-btn.liked {
  color: #4CAF50;
}

.replies-preview {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #eee;
  font-size: 13px;
}

.dark-theme .replies-preview {
  border-top-color: #444;
}

.reply-item {
  padding: 5px 0;
  color: #666;
}

.dark-theme .reply-item {
  color: #aaa;
}

.reply-item strong {
  color: #1976D2;
}

.view-more-btn {
  background: none;
  border: none;
  color: #1976D2;
  cursor: pointer;
  padding: 5px 0;
  font-size: 13px;
}

.view-more-btn:hover {
  text-decoration: underline;
}

.load-more-btn {
  width: 100%;
  margin-top: 15px;
}

/* 回复模态框样式 */
.reply-modal-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.original-post {
  padding: 15px;
  background: #f5f5f5;
  border-radius: 8px;
  border-left: 4px solid #4CAF50;
}

.dark-theme .original-post {
  background: #2d2d2d;
}

.post-author {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  font-weight: 500;
}

.small-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
}

.replies-section h4 {
  margin-bottom: 15px;
  color: #333;
}

.dark-theme .replies-section h4 {
  color: #e0e0e0;
}

.replies-list {
  max-height: none;
}

.no-replies {
  text-align: center;
  color: #999;
  padding: 20px;
}

.reply-detail {
  padding: 12px;
  margin-bottom: 10px;
  background: #fafafa;
  border-radius: 8px;
}

.dark-theme .reply-detail {
  background: #252525;
}

.reply-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.reply-author {
  font-weight: 500;
  color: #1976D2;
}

.reply-time {
  font-size: 12px;
  color: #999;
  margin-left: auto;
}

.reply-content {
  margin: 0;
  color: #333;
  line-height: 1.5;
}

.dark-theme .reply-content {
  color: #e0e0e0;
}

.reply-input-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.dark-theme .reply-input-section {
  border-top-color: #444;
}

@media (max-width: 1400px) {
  .course-layout {
    grid-template-columns: 250px 1fr 300px;
  }
}

@media (max-width: 1024px) {
  .course-layout {
    grid-template-columns: 1fr;
  }
}
</style>
