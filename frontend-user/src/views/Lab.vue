<template>
  <div class="lab-container">
    <div class="lab-header">
      <h1>互动编程实验室</h1>
      <p>实时编写、运行和调试代码</p>
    </div>

    <div class="lab-layout">
      <!-- 左侧：题目说明 -->
      <div class="lab-sidebar">
        <div class="problem-section">
          <h2>题目说明</h2>
          <div class="problem-content">
            <h3>{{ currentProblem.title }}</h3>
            <p>{{ currentProblem.description }}</p>
            <div class="problem-examples">
              <h4>示例：</h4>
              <pre><code>{{ currentProblem.example }}</code></pre>
            </div>
            <div class="problem-constraints">
              <h4>约束条件：</h4>
              <ul>
                <li v-for="(constraint, index) in currentProblem.constraints" :key="index">
                  {{ constraint }}
                </li>
              </ul>
            </div>
          </div>
        </div>

        <!-- 题目列表 -->
        <div class="problem-list">
          <h3>题目列表</h3>
          <div class="search-box">
            <input 
              type="text" 
              v-model="problemSearchKeyword"
              class="input"
              placeholder="搜索题目..."
            />
          </div>
          <div class="problem-items">
            <div 
              v-for="(problem, index) in filteredProblems"
              :key="problem.id"
              class="problem-item"
              :class="{ 
                active: currentProblem.id === problem.id,
                'even-row': index % 2 === 1
              }"
              @click="selectProblem(problem)"
            >
              <span class="problem-number">{{ index + 1 }}</span>
              <span class="problem-title">{{ problem.title }}</span>
              <span class="problem-difficulty" :class="problem.difficulty">
                {{ problem.difficulty === 'easy' ? '简单' : problem.difficulty === 'medium' ? '中等' : '困难' }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 中间：代码编辑区 -->
      <div class="lab-main">
        <div class="editor-toolbar">
          <div class="language-select">
            <label>选择语言：</label>
            <select v-model="selectedLanguage" class="input">
              <option v-for="lang in languages" :key="lang.value" :value="lang.value">
                {{ lang.label }}
              </option>
            </select>
          </div>
          <div class="toolbar-actions">
            <button class="btn btn-secondary" @click="saveCode">💾 保存代码</button>
            <button class="btn btn-secondary" @click="showVersions = true">📚 版本历史</button>
            <button class="btn btn-primary" @click="runCode">▶️ 运行代码</button>
            <div v-if="collaborationMode" class="collaboration-indicator">
              <span class="live-dot"></span>
              <span>协作中 · {{ collaborationUsers.length }} 人在线</span>
            </div>
            <button 
              class="btn" 
              :class="collaborationMode ? 'btn-danger' : 'btn-secondary'"
              @click="toggleCollaboration"
            >
              {{ collaborationMode ? '🔴 退出协作' : '👥 协作编辑' }}
            </button>
          </div>
        </div>

        <div class="editor-container">
          <MonacoEditor
            v-model="code"
            :language="getMonacoLanguage(selectedLanguage)"
            :theme="isDarkTheme ? 'vs-dark' : 'vs'"
            :options="editorOptions"
            @editor-mounted="onEditorMounted"
          />
        </div>

        <!-- 代码版本管理 -->
        <div v-if="showVersions" class="versions-panel">
          <h3>代码版本历史</h3>
          <div class="version-list">
            <div 
              v-for="(version, index) in codeVersions" 
              :key="version.id"
              class="version-item"
              :class="{ 'even-row': index % 2 === 1 }"
              @click="loadVersion(version)"
            >
              <span class="version-time">{{ version.time }}</span>
              <span class="version-desc">{{ version.description }}</span>
              <button class="btn btn-secondary" @click.stop="deleteVersion(version.id)">删除</button>
            </div>
          </div>
          <button class="btn btn-primary" @click="showVersions = false">关闭</button>
        </div>
      </div>

      <!-- 右侧：运行结果 -->
      <div class="lab-output">
        <div class="output-header">
          <h2>运行结果</h2>
          <button class="btn btn-secondary" @click="clearOutput">清空</button>
        </div>
        <div class="output-content">
          <div v-if="output" class="output-text">{{ output }}</div>
          <div v-else class="output-placeholder">运行代码后，结果将显示在这里...</div>
        </div>

        <!-- 调试控制台 -->
        <div class="console-section">
          <h3>调试控制台</h3>
          <div class="console-content">
            <div 
              v-for="(log, index) in consoleLogs" 
              :key="index"
              class="console-log"
              :class="log.type"
            >
              <span class="log-time">{{ log.time }}</span>
              <span class="log-message">{{ log.message }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 协作编辑模态框 -->
    <Modal v-if="showCollaborationModal" title="实时协作编辑" @close="closeCollaborationModal">
      <div class="collaboration-modal-content">
        <!-- 连接状态 -->
        <div class="connection-status" :class="{ connected: wsConnected }">
          <span class="status-dot"></span>
          <span>{{ wsConnected ? '已连接' : '未连接' }}</span>
        </div>

        <!-- 创建或加入房间 -->
        <div v-if="!collaborationMode" class="room-actions">
          <div class="action-section">
            <h4>创建新房间</h4>
            <p>创建一个协作房间，与他人共同编辑代码</p>
            <button class="btn btn-primary" @click="createCollaborationRoom" :disabled="!wsConnected">
              🚀 创建房间
            </button>
          </div>
          
          <div class="divider">
            <span>或</span>
          </div>
          
          <div class="action-section">
            <h4>加入现有房间</h4>
            <div class="join-form">
              <input 
                type="text" 
                v-model="joinRoomId" 
                class="input"
                placeholder="输入房间ID"
              />
              <button class="btn btn-secondary" @click="joinCollaborationRoom" :disabled="!wsConnected || !joinRoomId">
                加入房间
              </button>
            </div>
          </div>
        </div>

        <!-- 协作中的状态 -->
        <div v-else class="collaboration-active">
          <div class="room-info">
            <h4>房间信息</h4>
            <div class="info-item">
              <span class="label">房间ID：</span>
              <code class="room-id">{{ collaborationId }}</code>
              <button class="btn-copy" @click="copyRoomLink" title="复制链接">📋</button>
            </div>
            <div class="info-item">
              <span class="label">协作链接：</span>
              <code class="room-link">{{ collaborationLink }}</code>
            </div>
          </div>

          <div class="online-users">
            <h4>在线用户 ({{ collaborationUsers.length }})</h4>
            <div class="user-list">
              <div 
                v-for="user in collaborationUsers" 
                :key="user.id"
                class="user-item"
              >
                <span class="user-avatar" :style="{ backgroundColor: user.color }">
                  {{ user.name ? user.name.charAt(0) : '?' }}
                </span>
                <span class="user-name">{{ user.name || '匿名用户' }}</span>
                <span v-if="user.id === currentUserId" class="user-tag">你</span>
              </div>
            </div>
          </div>

          <!-- 聊天区域 -->
          <div class="chat-section">
            <h4>协作聊天</h4>
            <div class="chat-messages" ref="chatMessages">
              <div 
                v-for="(msg, index) in chatMessages" 
                :key="index"
                class="chat-message"
                :class="{ 'own-message': msg.userId === currentUserId }"
              >
                <span class="msg-author">{{ msg.userName }}:</span>
                <span class="msg-content">{{ msg.message }}</span>
                <span class="msg-time">{{ formatTime(msg.timestamp) }}</span>
              </div>
              <div v-if="chatMessages.length === 0" class="no-messages">
                暂无消息，开始协作吧！
              </div>
            </div>
            <div class="chat-input">
              <input 
                type="text" 
                v-model="chatInput" 
                class="input"
                placeholder="输入消息..."
                @keyup.enter="sendChatMessage"
              />
              <button class="btn btn-primary" @click="sendChatMessage">发送</button>
            </div>
          </div>

          <button class="btn btn-danger" @click="leaveCollaborationRoom">
            退出协作
          </button>
        </div>
      </div>
    </Modal>
  </div>
</template>

<script>
import Modal from '../components/Modal.vue'
import MonacoEditor from '../components/MonacoEditor.vue'
import collaborationService from '../utils/collaboration.js'

export default {
  name: 'Lab',
  components: {
    Modal,
    MonacoEditor
  },
  data() {
    return {
      selectedLanguage: 'javascript',
      code: '',
      output: '',
      showVersions: false,
      collaborationMode: false,
      showCollaborationModal: false,
      collaborationId: '',
      collaborationUsers: [],
      problemSearchKeyword: '',
      // 协作相关
      wsConnected: false,
      joinRoomId: '',
      chatMessages: [],
      chatInput: '',
      currentUserId: null,
      currentUserName: '用户' + Math.floor(Math.random() * 1000),
      isReceivingUpdate: false,
      collaborationLink: '',
      languages: [
        { label: 'JavaScript', value: 'javascript' },
        { label: 'TypeScript', value: 'typescript' },
        { label: 'Python', value: 'python' },
        { label: 'Java', value: 'java' },
        { label: 'C++', value: 'cpp' }
      ],
      currentProblem: {
        id: 1,
        title: '两数之和',
        description: '给定一个整数数组 nums 和一个目标值 target，请你在该数组中找出和为目标值的那两个整数，并返回它们的数组下标。',
        example: '输入: nums = [2, 7, 11, 15], target = 9\n输出: [0, 1]\n解释: nums[0] + nums[1] = 2 + 7 = 9',
        constraints: [
          '数组长度 >= 2',
          '只会有一个有效答案',
          '不能使用同一个元素两次'
        ],
        difficulty: 'easy'
      },
      problems: [
        {
          id: 1,
          title: '两数之和',
          difficulty: 'easy'
        },
        {
          id: 2,
          title: '反转链表',
          difficulty: 'medium'
        },
        {
          id: 3,
          title: '合并K个有序链表',
          difficulty: 'hard'
        },
        {
          id: 4,
          title: '最长回文子串',
          difficulty: 'medium'
        },
        {
          id: 5,
          title: '三数之和',
          difficulty: 'medium'
        }
      ],
      codeVersions: [
        {
          id: 1,
          time: '2024-01-15 10:30:00',
          description: '初始版本'
        },
        {
          id: 2,
          time: '2024-01-15 11:00:00',
          description: '优化算法'
        },
        {
          id: 3,
          time: '2024-01-15 11:30:00',
          description: '修复bug'
        }
      ],
      consoleLogs: [],
      editorInstance: null,
      editorOptions: {
        fontSize: 14,
        minimap: { enabled: true },
        scrollBeyondLastLine: false,
        wordWrap: 'on',
        formatOnPaste: true,
        formatOnType: true
      }
    }
  },
  computed: {
    isDarkTheme() {
      if (typeof document === 'undefined') {
        return false
      }
      return document.documentElement.classList.contains('dark-theme') || 
             document.body.classList.contains('dark-theme')
    },
    // 计算属性：过滤题目
    filteredProblems() {
      if (!this.problemSearchKeyword) {
        return this.problems
      }
      return this.problems.filter(problem =>
        problem.title.toLowerCase().includes(this.problemSearchKeyword.toLowerCase())
      )
    },
    // 计算属性：获取当前语言名称
    getCurrentLanguageName() {
      const lang = this.languages.find(l => l.value === this.selectedLanguage)
      return lang ? lang.label : '代码'
    }
  },
  mounted() {
    this.updateCodeTemplate(this.selectedLanguage)
    this.addConsoleLog('info', '编程实验室已就绪')
    
    // 检查 URL 参数是否有房间 ID
    this.checkUrlForRoom()
  },
  beforeUnmount() {
    // 清理协作连接
    if (this.collaborationMode) {
      collaborationService.leaveRoom()
    }
    collaborationService.disconnect()
    collaborationService.clearListeners()
  },
  watch: {
    // 监听语言切换，更新代码模板
    selectedLanguage(newLang, oldLang) {
      this.handleLanguageChange(newLang, oldLang)
    },
    // 监听代码变化，发送协作更新
    code(newCode) {
      this.handleCodeChange(newCode)
    }
  },
  methods: {
    getCodeTemplates(problemId = 1) {
      const templates = {
        1: {
          javascript: `/**
 * 两数之和
 * @param {number[]} nums - 整数数组
 * @param {number} target - 目标值
 * @return {number[]} - 两个数的下标
 */
function solution(nums, target) {
  // 在这里编写你的代码
  
}

// 测试用例
const nums = [2, 7, 11, 15];
const target = 9;
console.log(solution(nums, target)); // 期望输出: [0, 1]
`,
          python: `"""
两数之和
给定一个整数数组 nums 和一个目标值 target，
找出数组中和为目标值的两个整数的下标。
"""

def solution(nums: list, target: int) -> list:
    # 在这里编写你的代码
    pass


# 测试用例
if __name__ == "__main__":
    nums = [2, 7, 11, 15]
    target = 9
    result = solution(nums, target)
    print(f"输出: {result}")  # 期望输出: [0, 1]
`,
          java: `/**
 * 两数之和
 */
public class Solution {
    public int[] solution(int[] nums, int target) {
        // 在这里编写你的代码
        
        return new int[] {};
    }
    
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[] nums = {2, 7, 11, 15};
        int target = 9;
        int[] result = sol.solution(nums, target);
        System.out.println("输出: [" + result[0] + ", " + result[1] + "]");
        // 期望输出: [0, 1]
    }
}
`,
          cpp: `#include <iostream>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> solution(vector<int>& nums, int target) {
        // 在这里编写你的代码
        
        return {};
    }
};

int main() {
    Solution sol;
    vector<int> nums = {2, 7, 11, 15};
    int target = 9;
    vector<int> result = sol.solution(nums, target);
    cout << "输出: [" << result[0] << ", " << result[1] << "]" << endl;
    // 期望输出: [0, 1]
    return 0;
}
`
        },
        2: {
          javascript: `/**
 * 反转链表
 * @param {ListNode} head - 链表头节点
 * @return {ListNode} - 反转后的链表头节点
 */
function ListNode(val, next) {
  this.val = (val === undefined ? 0 : val);
  this.next = (next === undefined ? null : next);
}

function solution(head) {
  // 在这里编写你的代码
  
}

// 测试用例
function createList(arr) {
  let dummy = new ListNode(0);
  let curr = dummy;
  for (let val of arr) {
    curr.next = new ListNode(val);
    curr = curr.next;
  }
  return dummy.next;
}

function printList(head) {
  let result = [];
  while (head) {
    result.push(head.val);
    head = head.next;
  }
  console.log(result);
}

const head = createList([1, 2, 3, 4, 5]);
const reversed = solution(head);
printList(reversed); // 期望输出: [5, 4, 3, 2, 1]
`,
          python: `"""
反转链表
给你单链表的头节点 head，请你反转链表，并返回反转后的链表。
"""

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def solution(head: ListNode) -> ListNode:
    # 在这里编写你的代码
    pass


# 测试用例
def create_list(arr):
    dummy = ListNode(0)
    curr = dummy
    for val in arr:
        curr.next = ListNode(val)
        curr = curr.next
    return dummy.next

def print_list(head):
    result = []
    while head:
        result.append(head.val)
        head = head.next
    print(result)

if __name__ == "__main__":
    head = create_list([1, 2, 3, 4, 5])
    reversed_head = solution(head)
    print_list(reversed_head)  # 期望输出: [5, 4, 3, 2, 1]
`,
          java: `/**
 * 反转链表
 */
class ListNode {
    int val;
    ListNode next;
    ListNode(int val) { this.val = val; }
}

public class Solution {
    public ListNode solution(ListNode head) {
        // 在这里编写你的代码
        
        return null;
    }
    
    public static void main(String[] args) {
        // 创建测试链表 [1, 2, 3, 4, 5]
        ListNode head = new ListNode(1);
        head.next = new ListNode(2);
        head.next.next = new ListNode(3);
        head.next.next.next = new ListNode(4);
        head.next.next.next.next = new ListNode(5);
        
        Solution sol = new Solution();
        ListNode reversed = sol.solution(head);
        
        // 打印结果
        while (reversed != null) {
            System.out.print(reversed.val + " ");
            reversed = reversed.next;
        }
        // 期望输出: 5 4 3 2 1
    }
}
`,
          cpp: `#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode *next;
    ListNode(int x) : val(x), next(nullptr) {}
};

class Solution {
public:
    ListNode* solution(ListNode* head) {
        // 在这里编写你的代码
        
        return nullptr;
    }
};

int main() {
    // 创建测试链表 [1, 2, 3, 4, 5]
    ListNode* head = new ListNode(1);
    head->next = new ListNode(2);
    head->next->next = new ListNode(3);
    head->next->next->next = new ListNode(4);
    head->next->next->next->next = new ListNode(5);
    
    Solution sol;
    ListNode* reversed = sol.solution(head);
    
    while (reversed) {
        cout << reversed->val << " ";
        reversed = reversed->next;
    }
    // 期望输出: 5 4 3 2 1
    return 0;
}
`
        },
        3: {
          javascript: `/**
 * 合并K个升序链表
 * @param {ListNode[]} lists - 链表数组
 * @return {ListNode} - 合并后的链表
 */
function ListNode(val, next) {
  this.val = (val === undefined ? 0 : val);
  this.next = (next === undefined ? null : next);
}

function solution(lists) {
  // 在这里编写你的代码
  
}

// 测试用例
function createList(arr) {
  let dummy = new ListNode(0);
  let curr = dummy;
  for (let val of arr) {
    curr.next = new ListNode(val);
    curr = curr.next;
  }
  return dummy.next;
}

function printList(head) {
  let result = [];
  while (head) {
    result.push(head.val);
    head = head.next;
  }
  console.log(result);
}

const lists = [
  createList([1, 4, 5]),
  createList([1, 3, 4]),
  createList([2, 6])
];
const merged = solution(lists);
printList(merged); // 期望输出: [1, 1, 2, 3, 4, 4, 5, 6]
`,
          python: `"""
合并K个升序链表
给你一个链表数组，每个链表都已经按升序排列。
请你将所有链表合并到一个升序链表中，返回合并后的链表。
"""

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def solution(lists: list) -> ListNode:
    # 在这里编写你的代码
    pass


# 测试用例
def create_list(arr):
    dummy = ListNode(0)
    curr = dummy
    for val in arr:
        curr.next = ListNode(val)
        curr = curr.next
    return dummy.next

def print_list(head):
    result = []
    while head:
        result.append(head.val)
        head = head.next
    print(result)

if __name__ == "__main__":
    lists = [
        create_list([1, 4, 5]),
        create_list([1, 3, 4]),
        create_list([2, 6])
    ]
    merged = solution(lists)
    print_list(merged)  # 期望输出: [1, 1, 2, 3, 4, 4, 5, 6]
`,
          java: `/**
 * 合并K个升序链表
 */
import java.util.*;

class ListNode {
    int val;
    ListNode next;
    ListNode(int val) { this.val = val; }
}

public class Solution {
    public ListNode solution(ListNode[] lists) {
        // 在这里编写你的代码
        
        return null;
    }
    
    public static void main(String[] args) {
        Solution sol = new Solution();
        // 创建测试数据
        System.out.println("合并K个升序链表");
        // 期望输出: [1, 1, 2, 3, 4, 4, 5, 6]
    }
}
`,
          cpp: `#include <iostream>
#include <vector>
using namespace std;

struct ListNode {
    int val;
    ListNode *next;
    ListNode(int x) : val(x), next(nullptr) {}
};

class Solution {
public:
    ListNode* solution(vector<ListNode*>& lists) {
        // 在这里编写你的代码
        
        return nullptr;
    }
};

int main() {
    Solution sol;
    cout << "合并K个升序链表" << endl;
    // 期望输出: [1, 1, 2, 3, 4, 4, 5, 6]
    return 0;
}
`
        },
        4: {
          javascript: `/**
 * 最长回文子串
 * @param {string} s - 输入字符串
 * @return {string} - 最长回文子串
 */
function solution(s) {
  // 在这里编写你的代码
  
}

// 测试用例
console.log(solution("babad")); // 期望输出: "bab" 或 "aba"
console.log(solution("cbbd"));  // 期望输出: "bb"
`,
          python: `"""
最长回文子串
给你一个字符串 s，找到 s 中最长的回文子串。
"""

def solution(s: str) -> str:
    # 在这里编写你的代码
    pass


# 测试用例
if __name__ == "__main__":
    print(solution("babad"))  # 期望输出: "bab" 或 "aba"
    print(solution("cbbd"))   # 期望输出: "bb"
`,
          java: `/**
 * 最长回文子串
 */
public class Solution {
    public String solution(String s) {
        // 在这里编写你的代码
        
        return "";
    }
    
    public static void main(String[] args) {
        Solution sol = new Solution();
        System.out.println(sol.solution("babad")); // 期望输出: "bab" 或 "aba"
        System.out.println(sol.solution("cbbd"));  // 期望输出: "bb"
    }
}
`,
          cpp: `#include <iostream>
#include <string>
using namespace std;

class Solution {
public:
    string solution(string s) {
        // 在这里编写你的代码
        
        return "";
    }
};

int main() {
    Solution sol;
    cout << sol.solution("babad") << endl; // 期望输出: "bab" 或 "aba"
    cout << sol.solution("cbbd") << endl;  // 期望输出: "bb"
    return 0;
}
`
        },
        5: {
          javascript: `/**
 * 三数之和
 * @param {number[]} nums - 整数数组
 * @return {number[][]} - 所有和为0的三元组
 */
function solution(nums) {
  // 在这里编写你的代码
  
}

// 测试用例
console.log(solution([-1, 0, 1, 2, -1, -4]));
// 期望输出: [[-1, -1, 2], [-1, 0, 1]]
`,
          python: `"""
三数之和
给你一个整数数组 nums，判断是否存在三元组满足 nums[i] + nums[j] + nums[k] == 0。
请你返回所有和为 0 且不重复的三元组。
"""

def solution(nums: list) -> list:
    # 在这里编写你的代码
    pass


# 测试用例
if __name__ == "__main__":
    print(solution([-1, 0, 1, 2, -1, -4]))
    # 期望输出: [[-1, -1, 2], [-1, 0, 1]]
`,
          java: `/**
 * 三数之和
 */
import java.util.*;

public class Solution {
    public List<List<Integer>> solution(int[] nums) {
        // 在这里编写你的代码
        
        return new ArrayList<>();
    }
    
    public static void main(String[] args) {
        Solution sol = new Solution();
        int[] nums = {-1, 0, 1, 2, -1, -4};
        System.out.println(sol.solution(nums));
        // 期望输出: [[-1, -1, 2], [-1, 0, 1]]
    }
}
`,
          cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

class Solution {
public:
    vector<vector<int>> solution(vector<int>& nums) {
        // 在这里编写你的代码
        
        return {};
    }
};

int main() {
    Solution sol;
    vector<int> nums = {-1, 0, 1, 2, -1, -4};
    vector<vector<int>> result = sol.solution(nums);
    
    for (auto& triplet : result) {
        cout << "[";
        for (int i = 0; i < triplet.size(); i++) {
            cout << triplet[i] << (i < triplet.size() - 1 ? ", " : "");
        }
        cout << "]" << endl;
    }
    // 期望输出: [[-1, -1, 2], [-1, 0, 1]]
    return 0;
}
`
        }
      }
      
      const problemTemplates = templates[problemId] || templates[1]
      return {
        javascript: problemTemplates.javascript || problemTemplates.javascript,
        typescript: problemTemplates.javascript || problemTemplates.javascript,
        python: problemTemplates.python || '',
        java: problemTemplates.java || '',
        cpp: problemTemplates.cpp || ''
      }
    },
    handleLanguageChange(newLang, oldLang) {
      const problemId = this.currentProblem?.id || 1
      const templates = this.getCodeTemplates(problemId)
      const oldTemplate = templates[oldLang] || ''
      const isDefaultCode = !this.code || 
                           this.code.trim() === '' || 
                           this.code === oldTemplate ||
                           this.isTemplateCode(this.code, oldLang)
      
      if (isDefaultCode) {
        this.code = templates[newLang] || ''
        this.addConsoleLog('info', `已切换到 ${this.getCurrentLanguageName} 模板`)
      } else {
        this.showLanguageChangeConfirm(newLang)
      }
    },
    isTemplateCode(code, lang) {
      const keywords = {
        javascript: ['function solution', '// 在这里编写你的代码'],
        typescript: ['function solution', '// 在这里编写你的代码'],
        python: ['def solution', '# 在这里编写你的代码'],
        java: ['public int[] solution', '// 在这里编写你的代码'],
        cpp: ['vector<int> solution', '// 在这里编写你的代码']
      }
      const langKeywords = keywords[lang] || []
      return langKeywords.some(kw => code.includes(kw))
    },
    showLanguageChangeConfirm(newLang) {
      const problemId = this.currentProblem?.id || 1
      const templates = this.getCodeTemplates(problemId)
      if (confirm(`切换到 ${this.getCurrentLanguageName} 会重置代码为新模板。\n\n是否继续？\n\n点击"确定"使用新模板，点击"取消"保留当前代码。`)) {
        this.code = templates[newLang] || ''
        this.addConsoleLog('info', `已切换到 ${this.getCurrentLanguageName} 模板`)
      } else {
        this.addConsoleLog('info', `语言已切换为 ${this.getCurrentLanguageName}，代码保持不变`)
      }
    },
    updateCodeTemplate(language) {
      const problemId = this.currentProblem?.id || 1
      const templates = this.getCodeTemplates(problemId)
      this.code = templates[language] || ''
    },
    async runCode() {
      if (!this.code || this.code.trim() === '') {
        this.showToast('请先输入代码', 'warning')
        return
      }
      
      this.addConsoleLog('info', '开始运行代码...')
      const startTime = performance.now()
      
      try {
        // JavaScript 在浏览器中直接执行
        if (this.selectedLanguage === 'javascript') {
          try {
            // 使用 Function 构造函数创建安全的执行环境
            const func = new Function(this.code)
            const result = func()
            
            const endTime = performance.now()
            const executionTime = (endTime - startTime).toFixed(2)
            
            this.output = `执行结果：\n${result !== undefined ? String(result) : 'undefined'}\n\n运行时间：${executionTime}ms`
            this.addConsoleLog('success', '代码执行完成')
          } catch (error) {
            const endTime = performance.now()
            const executionTime = (endTime - startTime).toFixed(2)
            this.output = `执行错误：\n${error.message}\n\n运行时间：${executionTime}ms`
            this.addConsoleLog('error', `执行失败: ${error.message}`)
          }
        } else {
          // 其他语言调用后端API
          const api = await import('../utils/api.js')
          const result = await api.codeAPI.execute(this.code, this.selectedLanguage)
          
          const endTime = performance.now()
          const executionTime = (endTime - startTime).toFixed(2)
          
          if (result.success) {
            this.output = `${result.output}\n\n运行时间：${executionTime}ms\n内存消耗：${result.memoryUsage}`
            this.addConsoleLog('success', '代码执行完成')
          } else {
            this.output = `${result.output}\n\n运行时间：${executionTime}ms`
            this.addConsoleLog('error', '代码执行失败')
          }
        }
      } catch (error) {
        this.output = `执行错误：\n${error.message}`
        this.addConsoleLog('error', `执行失败: ${error.message}`)
        this.showToast('代码执行失败', 'error')
      }
    },
    async saveCode() {
      if (!this.code || this.code.trim() === '') {
        this.showToast('代码不能为空', 'warning')
        return
      }
      
      const now = new Date()
      const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
      
      // 本地保存
      const version = {
        id: Date.now(),
        time: timeStr,
        description: '手动保存',
        code: this.code
      }
      
      this.codeVersions.unshift(version)
      
      // 如果已登录，保存到后端
      try {
        const api = await import('../utils/api.js')
        const userId = api.getCurrentUserId()
        if (userId && this.currentProblem && this.currentProblem.id) {
          await api.codeAPI.saveVersion(userId, this.currentProblem.id, this.code, '手动保存')
        }
      } catch (error) {
        console.warn('保存到后端失败:', error)
      }
      
      // 同时保存到 localStorage
      if (typeof window !== 'undefined' && window.localStorage) {
        const key = `code_${this.currentProblem.id || 'default'}`
        localStorage.setItem(key, this.code)
        localStorage.setItem(`${key}_versions`, JSON.stringify(this.codeVersions))
      }
      
      this.addConsoleLog('success', '代码已保存')
      this.showToast('代码保存成功！', 'success')
    },
    loadVersion(version) {
      // 如果版本包含代码，直接加载
      if (version.code) {
        this.code = version.code
      } else {
        // 否则从后端加载
        this.loadVersionFromBackend(version)
      }
      this.addConsoleLog('info', `已加载版本：${version.description}`)
      this.showVersions = false
    },
    async loadVersionFromBackend(version) {
      try {
        const api = await import('../utils/api.js')
        const userId = api.getCurrentUserId()
        if (userId && this.currentProblem && this.currentProblem.id) {
          const result = await api.codeAPI.getVersions(userId, this.currentProblem.id)
          const foundVersion = result.versions.find(v => v.id === version.id)
          if (foundVersion && foundVersion.code) {
            this.code = foundVersion.code
            return
          }
        }
      } catch (error) {
        console.warn('从后端加载版本失败:', error)
      }
      // 降级：使用默认代码
      this.code = `// 版本：${version.description}\n// 时间：${version.time}\nfunction solution(nums, target) {\n  // 已加载的代码\n}`
    },
    async deleteVersion(id) {
      const userId = api.getCurrentUserId()
      if (!userId || !this.currentProblem || !this.currentProblem.id) {
        this.showToast('无法删除版本', 'error')
        return
      }
      try {
        await api.codeAPI.deleteVersion(userId, this.currentProblem.id, id)
        this.codeVersions = this.codeVersions.filter(v => v.id !== id)
        this.addConsoleLog('info', '版本已删除')
        this.showToast('版本已删除', 'info')
      } catch (error) {
        this.addConsoleLog('error', `删除版本失败: ${error.message}`)
        this.showToast(`删除版本失败: ${error.message}`, 'error')
      }
    },
    clearOutput() {
      this.output = ''
      this.consoleLogs = []
    },
    selectProblem(problem) {
      const problemDetails = this.getProblemDetails(problem)
      this.currentProblem = {
        ...problem,
        ...problemDetails
      }
      this.code = ''
      this.output = ''
      this.consoleLogs = []
      this.updateCodeTemplate(this.selectedLanguage)
      this.addConsoleLog('info', `已加载题目：${problem.title}`)
    },
    getProblemDetails(problem) {
      const details = {
        1: {
          description: '给定一个整数数组 nums 和一个目标值 target，请你在该数组中找出和为目标值的那两个整数，并返回它们的数组下标。你可以假设每种输入只会对应一个答案，且同样的元素不能被重复利用。',
          example: '输入: nums = [2, 7, 11, 15], target = 9\n输出: [0, 1]\n解释: nums[0] + nums[1] = 2 + 7 = 9，返回 [0, 1]',
          constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', '-10^9 <= target <= 10^9', '只会存在一个有效答案']
        },
        2: {
          description: '给你单链表的头节点 head，请你反转链表，并返回反转后的链表。',
          example: '输入: head = [1,2,3,4,5]\n输出: [5,4,3,2,1]',
          constraints: ['链表中节点的数目范围是 [0, 5000]', '-5000 <= Node.val <= 5000']
        },
        3: {
          description: '给你一个链表数组，每个链表都已经按升序排列。请你将所有链表合并到一个升序链表中，返回合并后的链表。',
          example: '输入: lists = [[1,4,5],[1,3,4],[2,6]]\n输出: [1,1,2,3,4,4,5,6]',
          constraints: ['k == lists.length', '0 <= k <= 10^4', '0 <= lists[i].length <= 500', '-10^4 <= lists[i][j] <= 10^4', 'lists[i] 按升序排列']
        },
        4: {
          description: '给你一个字符串 s，找到 s 中最长的回文子串。回文串是正着读和倒着读都一样的字符串。',
          example: '输入: s = "babad"\n输出: "bab"\n解释: "aba" 同样是符合题意的答案。',
          constraints: ['1 <= s.length <= 1000', 's 仅由数字和英文字母组成']
        },
        5: {
          description: '给你一个整数数组 nums，判断是否存在三元组 [nums[i], nums[j], nums[k]] 满足 i != j、i != k 且 j != k，同时还满足 nums[i] + nums[j] + nums[k] == 0。请你返回所有和为 0 且不重复的三元组。',
          example: '输入: nums = [-1,0,1,2,-1,-4]\n输出: [[-1,-1,2],[-1,0,1]]\n解释: \nnums[0] + nums[1] + nums[2] = (-1) + 0 + 1 = 0\nnums[1] + nums[2] + nums[4] = 0 + 1 + (-1) = 0',
          constraints: ['3 <= nums.length <= 3000', '-10^5 <= nums[i] <= 10^5']
        }
      }
      return details[problem.id] || {
        description: `这是关于"${problem.title}"的详细描述...`,
        example: '示例输入和输出将显示在这里',
        constraints: ['约束条件待补充']
      }
    },
    toggleCollaboration() {
      if (this.collaborationMode) {
        this.leaveCollaborationRoom()
      } else {
        this.showCollaborationModal = true
        this.initCollaboration()
      }
    },
    
    async initCollaboration() {
      try {
        // 生成用户ID
        this.currentUserId = Date.now().toString()
        
        // 连接 WebSocket
        await collaborationService.connect()
        this.wsConnected = true
        
        // 设置事件监听
        this.setupCollaborationListeners()
        
        this.addConsoleLog('info', 'WebSocket 连接成功')
      } catch (error) {
        console.error('连接协作服务失败:', error)
        this.addConsoleLog('error', '连接协作服务失败: ' + error.message)
        this.showToast('连接协作服务失败，请检查网络', 'error')
      }
    },
    
    setupCollaborationListeners() {
      // 房间创建成功
      collaborationService.on('room_created', (data) => {
        this.collaborationId = data.roomId
        this.collaborationMode = true
        this.collaborationUsers = data.users || []
        this.collaborationLink = `${window.location.origin}${window.location.pathname}?room=${data.roomId}`
        this.addConsoleLog('success', `协作房间 ${data.roomId} 创建成功`)
        this.showToast('协作房间创建成功！', 'success')
      })
      
      // 加入房间成功
      collaborationService.on('room_joined', (data) => {
        this.collaborationId = data.roomId
        this.collaborationMode = true
        this.collaborationUsers = data.users || []
        this.collaborationLink = `${window.location.origin}${window.location.pathname}?room=${data.roomId}`
        
        // 同步代码
        if (data.code) {
          this.isReceivingUpdate = true
          this.code = data.code
          this.$nextTick(() => {
            this.isReceivingUpdate = false
          })
        }
        
        this.addConsoleLog('success', `已加入协作房间 ${data.roomId}`)
        this.showToast('已加入协作房间！', 'success')
      })
      
      // 用户加入
      collaborationService.on('user_joined', (data) => {
        this.collaborationUsers = data.users || []
        this.addConsoleLog('info', `${data.user?.name || '新用户'} 加入了房间`)
      })
      
      // 用户离开
      collaborationService.on('user_left', (data) => {
        this.collaborationUsers = data.users || []
        this.addConsoleLog('info', `${data.userName || '用户'} 离开了房间`)
      })
      
      // 代码更新
      collaborationService.on('code_update', (data) => {
        if (data.userId !== this.currentUserId) {
          this.isReceivingUpdate = true
          this.code = data.code
          this.$nextTick(() => {
            this.isReceivingUpdate = false
          })
        }
      })
      
      // 聊天消息
      collaborationService.on('chat_message', (data) => {
        this.chatMessages.push(data)
        this.$nextTick(() => {
          this.scrollChatToBottom()
        })
      })
      
      // 连接断开
      collaborationService.on('disconnected', () => {
        this.wsConnected = false
        this.addConsoleLog('warning', 'WebSocket 连接断开')
      })
      
      // 重连成功
      collaborationService.on('connected', () => {
        this.wsConnected = true
        this.addConsoleLog('info', 'WebSocket 重连成功')
      })
      
      // 错误处理
      collaborationService.on('error', (data) => {
        this.addConsoleLog('error', data.message || '协作服务错误')
        this.showToast(data.message || '协作服务错误', 'error')
      })
    },
    
    createCollaborationRoom() {
      if (!this.wsConnected) {
        this.showToast('请等待连接建立', 'warning')
        return
      }
      
      const roomId = collaborationService.createRoom(
        { id: this.currentUserId, name: this.currentUserName },
        this.code,
        this.selectedLanguage
      )
      
      this.collaborationId = roomId
    },
    
    joinCollaborationRoom() {
      if (!this.wsConnected) {
        this.showToast('请等待连接建立', 'warning')
        return
      }
      
      if (!this.joinRoomId) {
        this.showToast('请输入房间ID', 'warning')
        return
      }
      
      collaborationService.joinRoom(
        this.joinRoomId,
        { id: this.currentUserId, name: this.currentUserName }
      )
    },
    
    leaveCollaborationRoom() {
      collaborationService.leaveRoom()
      this.collaborationMode = false
      this.collaborationUsers = []
      this.collaborationId = ''
      this.chatMessages = []
      this.addConsoleLog('info', '已退出协作房间')
      this.showToast('已退出协作', 'info')
    },
    
    closeCollaborationModal() {
      this.showCollaborationModal = false
      if (!this.collaborationMode) {
        collaborationService.disconnect()
        this.wsConnected = false
      }
    },
    
    sendChatMessage() {
      if (!this.chatInput.trim()) return
      
      collaborationService.sendChatMessage(this.chatInput.trim())
      this.chatInput = ''
    },
    
    copyRoomLink() {
      const link = this.collaborationLink || `${window.location.origin}${window.location.pathname}?room=${this.collaborationId}`
      navigator.clipboard.writeText(link).then(() => {
        this.showToast('链接已复制到剪贴板', 'success')
      }).catch(() => {
        this.showToast('复制失败，请手动复制', 'error')
      })
    },
    
    scrollChatToBottom() {
      const chatContainer = this.$refs.chatMessages
      if (chatContainer) {
        chatContainer.scrollTop = chatContainer.scrollHeight
      }
    },
    
    formatTime(timestamp) {
      const date = new Date(timestamp)
      return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    },
    
    handleCodeChange(newCode) {
      // 如果是接收到的更新，不发送
      if (this.isReceivingUpdate) return
      
      // 如果在协作模式，发送代码变更
      if (this.collaborationMode && this.wsConnected) {
        collaborationService.sendCodeChange(newCode)
      }
    },
    
    async checkUrlForRoom() {
      const urlParams = new URLSearchParams(window.location.search)
      const roomId = urlParams.get('room')
      
      if (roomId) {
        this.joinRoomId = roomId
        this.showCollaborationModal = true
        
        // 自动连接并加入房间
        try {
          await this.initCollaboration()
          setTimeout(() => {
            this.joinCollaborationRoom()
          }, 500)
        } catch (error) {
          console.error('自动加入房间失败:', error)
        }
      }
    },
    addConsoleLog(type, message) {
      const now = new Date()
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
      this.consoleLogs.push({
        type,
        message,
        time: timeStr
      })
    },
    getMonacoLanguage(lang) {
      const langMap = {
        javascript: 'javascript',
        typescript: 'typescript',
        python: 'python',
        java: 'java',
        cpp: 'cpp'
      }
      return langMap[lang] || 'javascript'
    },
    async loadVersionsFromBackend() {
      try {
        const api = await import('../utils/api.js')
        const userId = api.getCurrentUserId()
        if (userId && this.currentProblem && this.currentProblem.id) {
          const result = await api.codeAPI.getVersions(userId, this.currentProblem.id)
          if (result.versions && result.versions.length > 0) {
            this.codeVersions = result.versions.map(v => ({
              id: v.id,
              time: new Date(v.time).toLocaleString('zh-CN'),
              description: v.description,
              code: v.code
            }))
          }
        }
      } catch (error) {
        console.warn('从后端加载版本失败:', error)
      }
    },
    onEditorMounted(editor) {
      this.editorInstance = editor
    },
    showToast(message, type = 'info') {
      if (this.$parent && this.$parent.$toast) {
        this.$parent.$toast.show(message, type)
      } else if (this.$root && this.$root.$toast) {
        this.$root.$toast.show(message, type)
      } else {
        // 降级到console
        console.log(`[${type.toUpperCase()}] ${message}`)
      }
    }
  }
}
</script>

<style scoped>
.lab-container {
  max-width: 1600px;
  margin: 0 auto;
  padding: 20px;
}

.lab-header {
  text-align: center;
  margin-bottom: 30px;
}

.lab-header h1 {
  font-size: 32px;
  margin-bottom: 10px;
}

.lab-layout {
  display: grid;
  grid-template-columns: 300px 1fr 350px;
  gap: 20px;
  min-height: calc(100vh - 200px);
}

/* 左侧边栏 */
.lab-sidebar {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.problem-section {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.dark-theme .problem-section {
  background: #2d2d2d;
}

.problem-content h3 {
  margin-bottom: 15px;
  color: #333;
}

.dark-theme .problem-content h3 {
  color: #e0e0e0;
}

.problem-examples, .problem-constraints {
  margin-top: 20px;
}

.problem-examples pre {
  background: #f5f5f5;
  padding: 15px;
  border-radius: 5px;
  overflow-x: auto;
}

.dark-theme .problem-examples pre {
  background: #1a1a1a;
}

.problem-list {
  background: white;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.dark-theme .problem-list {
  background: #2d2d2d;
}

.search-box {
  margin-bottom: 15px;
}

.problem-items {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: none;
}

.problem-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  border-radius: 5px;
  cursor: pointer;
  transition: all 0.3s;
  background: #f9f9f9;
}

.dark-theme .problem-item {
  background: #252525;
}

.problem-item:hover {
  background: #4CAF50;
  color: #ffffff;
}

.problem-item:hover .problem-difficulty {
  color: #ffffff;
}

.dark-theme .problem-item:hover {
  background: #4CAF50;
  color: #ffffff;
}

.dark-theme .problem-item:hover .problem-difficulty {
  color: #ffffff;
}

.problem-item.active,
.problem-item.even-row.active {
  background: #388E3C !important;
  color: white !important;
}

.problem-item.active .problem-difficulty,
.problem-item.even-row.active .problem-difficulty {
  color: #ffffff !important;
}

.problem-item.even-row {
  background: #f0f0f0;
}

.problem-item.even-row:hover {
  background: #4CAF50;
  color: #ffffff;
}

.problem-item.even-row:hover .problem-difficulty {
  color: #ffffff;
}

.dark-theme .problem-item.even-row {
  background: #1f1f1f;
}

.dark-theme .problem-item.even-row:hover {
  background: #4CAF50;
  color: #ffffff;
}

.dark-theme .problem-item.even-row:hover .problem-difficulty {
  color: #ffffff;
}

.problem-number {
  font-weight: bold;
  min-width: 30px;
}

.problem-title {
  flex: 1;
}

.problem-difficulty {
  padding: 3px 8px;
  border-radius: 3px;
  font-size: 12px;
}

.problem-difficulty.easy {
  background: #4CAF50;
  color: white;
}

.problem-difficulty.medium {
  background: #ff9800;
  color: white;
}

.problem-difficulty.hard {
  background: #f44336;
  color: white;
}

/* 中间编辑区 */
.lab-main {
  display: flex;
  flex-direction: column;
  background: white;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  overflow: hidden;
  min-height: 500px;
}

.dark-theme .lab-main {
  background: #2d2d2d;
}

.editor-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #f5f5f5;
  border-bottom: 1px solid #ddd;
}

.dark-theme .editor-toolbar {
  background: #1a1a1a;
  border-bottom-color: #555;
}

.language-select {
  display: flex;
  align-items: center;
  gap: 10px;
}

.language-select label {
  white-space: nowrap;
}

.toolbar-actions {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
}

.toolbar-actions .btn {
  padding: 8px 14px;
  font-size: 13px;
  white-space: nowrap;
}

.toolbar-actions .btn-danger {
  width: auto;
  padding: 8px 14px;
}

.editor-container {
  flex: 1;
  position: relative;
  min-height: 400px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.editor-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  min-height: 400px;
  color: #666;
}

.versions-panel {
  padding: 20px;
  background: #f9f9f9;
  border-top: 1px solid #ddd;
  max-height: 200px;
  overflow-y: auto;
}

.dark-theme .versions-panel {
  background: #252525;
  border-top-color: #555;
}

.version-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 15px;
}

.version-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  background: white;
  border-radius: 5px;
  cursor: pointer;
  transition: all 0.3s;
}

.dark-theme .version-item {
  background: #2d2d2d;
}

.version-item:hover {
  background: #e8f5e9;
}

.dark-theme .version-item:hover {
  background: #2d4a2d;
}

.version-item.even-row {
  background: #f0f0f0;
}

.dark-theme .version-item.even-row {
  background: #1f1f1f;
}

/* 右侧输出区 */
.lab-output {
  display: flex;
  flex-direction: column;
  background: white;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.dark-theme .lab-output {
  background: #2d2d2d;
}

.output-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #f5f5f5;
  border-bottom: 1px solid #ddd;
}

.dark-theme .output-header {
  background: #1a1a1a;
  border-bottom-color: #555;
}

.output-content {
  flex: 1;
  padding: 20px;
  min-height: 200px;
  max-height: 300px;
  overflow-y: auto;
  background: #1e1e1e;
  color: #d4d4d4;
  font-family: 'Courier New', monospace;
  white-space: pre-wrap;
}

.output-placeholder {
  color: #666;
  text-align: center;
  padding: 40px;
}

.console-section {
  border-top: 1px solid #ddd;
  padding: 15px;
  display: flex;
  flex-direction: column;
}

.dark-theme .console-section {
  border-top-color: #555;
}

.console-section h3 {
  margin-bottom: 10px;
  font-size: 16px;
}

.console-content {
  flex: 1;
  min-height: 80px;
  max-height: 150px;
  overflow-y: auto;
  background: #1e1e1e;
  padding: 10px;
  border-radius: 5px;
}

.console-log {
  display: flex;
  gap: 10px;
  padding: 5px 0;
  font-size: 12px;
  font-family: 'Courier New', monospace;
}

.console-log.info {
  color: #4CAF50;
}

.console-log.success {
  color: #2196F3;
}

.console-log.error {
  color: #f44336;
}

.log-time {
  color: #999;
}

/* 协作编辑模态框样式 */
.collaboration-modal-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 450px;
  max-width: 550px;
  width: 100%;
}

.connection-status {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  background: #ffebee;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
}

.connection-status.connected {
  background: #e8f5e9;
}

.status-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #f44336;
}

.connection-status.connected .status-dot {
  background: #4CAF50;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.room-actions {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.room-actions {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.action-section {
  padding: 24px;
  background: #f9f9f9;
  border-radius: 12px;
  border: 1px solid #e8e8e8;
}

.dark-theme .action-section {
  background: #252525;
  border-color: #333;
}

.action-section h4 {
  margin: 0 0 12px 0;
  font-size: 17px;
  font-weight: 600;
  color: #333;
}

.dark-theme .action-section h4 {
  color: #e0e0e0;
}

.action-section p {
  margin: 0 0 18px 0;
  color: #666;
  font-size: 14px;
  line-height: 1.5;
}

.dark-theme .action-section p {
  color: #999;
}

.divider {
  display: flex;
  align-items: center;
  text-align: center;
  color: #999;
  margin: 8px 0;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  border-bottom: 1px solid #ddd;
}

.dark-theme .divider::before,
.dark-theme .divider::after {
  border-bottom-color: #444;
}

.divider span {
  padding: 0 20px;
  font-size: 14px;
}

.join-form {
  display: flex;
  gap: 12px;
  align-items: center;
}

.join-form .input {
  flex: 1;
  padding: 12px 16px;
  font-size: 14px;
  border-radius: 8px;
}

.join-form .btn {
  white-space: nowrap;
  padding: 12px 20px;
}

.collaboration-active {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.room-info {
  padding: 16px;
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  border-radius: 10px;
  border: 1px solid #90caf9;
}

.dark-theme .room-info {
  background: linear-gradient(135deg, #1a237e 0%, #283593 100%);
  border-color: #3949ab;
}

.room-info h4 {
  margin: 0 0 16px 0;
  color: #1565C0;
  font-size: 16px;
  font-weight: 600;
}

.dark-theme .room-info h4 {
  color: #90caf9;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.info-item:last-child {
  margin-bottom: 0;
}

.info-item .label {
  font-weight: 500;
  min-width: 80px;
  color: #1565C0;
}

.dark-theme .info-item .label {
  color: #90caf9;
}

.room-id {
  font-family: 'Courier New', monospace;
  background: #fff;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 16px;
  font-weight: bold;
  color: #1976D2;
}

.dark-theme .room-id {
  background: #1e1e1e;
  color: #90caf9;
}

.room-link {
  font-family: 'Courier New', monospace;
  background: #fff;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  word-break: break-all;
}

.dark-theme .room-link {
  background: #1e1e1e;
}

.btn-copy {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 16px;
  padding: 4px;
  transition: transform 0.2s;
}

.btn-copy:hover {
  transform: scale(1.2);
}

.online-users {
  padding: 14px;
  background: #f9f9f9;
  border-radius: 10px;
  border: 1px solid #e8e8e8;
}

.dark-theme .online-users {
  background: #252525;
  border-color: #333;
}

.online-users h4 {
  margin: 0 0 12px 0;
  font-size: 15px;
  font-weight: 600;
}

.user-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.user-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #fff;
  border-radius: 10px;
  border: 1px solid #e8e8e8;
  transition: background 0.2s, border-color 0.2s;
  flex-shrink: 0;
}

.dark-theme .user-item {
  background: #2d2d2d;
  border-color: #444;
}

.user-item:hover {
  background: #f5f5f5;
  border-color: #4CAF50;
}

.dark-theme .user-item:hover {
  background: #383838;
  border-color: #4CAF50;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 16px;
}

.user-name {
  flex: 1;
  font-weight: 500;
}

.user-tag {
  background: #4CAF50;
  color: white;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 11px;
}

.chat-section {
  padding: 14px;
  background: #f9f9f9;
  border-radius: 10px;
  border: 1px solid #e8e8e8;
}

.dark-theme .chat-section {
  background: #252525;
  border-color: #333;
}

.chat-section h4 {
  margin: 0 0 12px 0;
  font-size: 15px;
  font-weight: 600;
}

.chat-messages {
  height: 140px;
  overflow-y: auto;
  background: #fff;
  border-radius: 8px;
  padding: 10px;
  margin-bottom: 10px;
  border: 1px solid #e0e0e0;
}

.dark-theme .chat-messages {
  background: #1e1e1e;
  border-color: #333;
}

.chat-message {
  padding: 10px 12px;
  margin-bottom: 10px;
  border-radius: 10px;
  background: #e8f5e9;
  font-size: 13px;
  line-height: 1.4;
}

.dark-theme .chat-message {
  background: #2d3d2d;
}

.chat-message.own-message {
  background: #e3f2fd;
  margin-left: 20px;
}

.dark-theme .chat-message.own-message {
  background: #1a237e;
}

.msg-author {
  font-weight: 600;
  color: #1976D2;
  margin-right: 8px;
}

.msg-content {
  word-break: break-word;
}

.msg-time {
  float: right;
  font-size: 11px;
  color: #999;
}

.no-messages {
  text-align: center;
  color: #999;
  padding: 30px;
}

.chat-input {
  display: flex;
  gap: 10px;
}

.chat-input .input {
  flex: 1;
}

.btn-danger {
  background: #f44336;
  color: white;
  border: none;
  padding: 8px 14px;
  border-radius: 5px;
  cursor: pointer;
  font-size: 13px;
  transition: background 0.3s;
}

.btn-danger:hover {
  background: #d32f2f;
}

.collaboration-active > .btn-danger {
  width: 100%;
  padding: 12px 24px;
  font-size: 14px;
  margin-top: 8px;
}

/* 协作状态指示器 */
.collaboration-indicator {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%);
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  color: #2e7d32;
  white-space: nowrap;
  border: 1px solid #a5d6a7;
}

.dark-theme .collaboration-indicator {
  background: linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%);
  color: #a5d6a7;
  border-color: #388e3c;
}

.collaboration-indicator .live-dot {
  width: 8px;
  height: 8px;
  background: #4CAF50;
  border-radius: 50%;
  animation: pulse 1.5s infinite;
  flex-shrink: 0;
}

@media (max-width: 1400px) {
  .lab-layout {
    grid-template-columns: 250px 1fr 300px;
  }
}

@media (max-width: 1024px) {
  .lab-layout {
    grid-template-columns: 1fr;
  }
  
  .lab-main {
    min-height: 500px;
  }
  
  .editor-toolbar {
    flex-direction: column;
    gap: 10px;
    align-items: stretch;
  }
  
  .toolbar-actions {
    flex-wrap: wrap;
    justify-content: flex-end;
  }
  
  .toolbar-actions .btn {
    flex: 0 0 auto;
  }
}

@media (max-width: 768px) {
  .lab-container {
    padding: 10px;
  }
  
  .lab-header h1 {
    font-size: 24px;
  }
  
  .lab-layout {
    gap: 15px;
  }
  
  .problem-section,
  .problem-list {
    padding: 15px;
  }
  
  .lab-main {
    min-height: 450px;
  }
  
  .editor-container {
    min-height: 300px;
  }
  
  .lab-output {
    min-height: 200px;
  }
  
  .output-content {
    padding: 15px;
    font-size: 12px;
  }
  
  .language-select {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 8px;
  }
  
  .language-select label {
    font-size: 14px;
    white-space: nowrap;
  }
}

@media (max-width: 480px) {
  .lab-header {
    padding: 10px 0;
  }
  
  .lab-header h1 {
    font-size: 20px;
  }
  
  .lab-header p {
    font-size: 14px;
  }
  
  .problem-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
  
  .problem-difficulty {
    align-self: flex-end;
  }
  
  .toolbar-actions .btn {
    font-size: 12px;
    padding: 8px 12px;
  }
}
</style>
