<template>
  <div class="code-editor-wrapper">
    <div class="editor-header">
      <span class="language-badge">{{ getLanguageLabel() }}</span>
      <div class="editor-actions">
        <button class="editor-btn" @click="formatCode" title="格式化代码">⚡</button>
        <button class="editor-btn" @click="toggleTheme" :title="isDark ? '切换到亮色' : '切换到暗色'">
          {{ isDark ? '☀️' : '🌙' }}
        </button>
      </div>
    </div>
    <div ref="editorContainer" class="editor-container" :class="{ 'dark-theme': isDark }"></div>
    <div class="editor-footer">
      <span class="editor-info">行 {{ cursorLine }} | 列 {{ cursorCol }} | {{ getLanguageLabel() }}</span>
      <span class="editor-hint">Ctrl+Space 触发自动补全</span>
    </div>
  </div>
</template>

<script>
import { EditorState } from '@codemirror/state'
import { EditorView, keymap, lineNumbers, highlightActiveLineGutter, highlightSpecialChars, drawSelection, dropCursor, rectangularSelection, crosshairCursor, highlightActiveLine } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { syntaxHighlighting, defaultHighlightStyle, indentOnInput, bracketMatching, foldGutter, foldKeymap } from '@codemirror/language'
import { autocompletion, completionKeymap, closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete'
import { javascript } from '@codemirror/lang-javascript'
import { python } from '@codemirror/lang-python'
import { java } from '@codemirror/lang-java'
import { cpp } from '@codemirror/lang-cpp'
import { oneDark } from '@codemirror/theme-one-dark'

export default {
  name: 'MonacoEditor',
  props: {
    modelValue: {
      type: String,
      default: ''
    },
    language: {
      type: String,
      default: 'javascript'
    },
    theme: {
      type: String,
      default: 'vs-dark'
    },
    options: {
      type: Object,
      default: () => ({})
    }
  },
  emits: ['update:modelValue', 'change', 'editor-mounted', 'theme-change'],
  data() {
    return {
      editorView: null,
      isDark: this.theme === 'vs-dark',
      cursorLine: 1,
      cursorCol: 1
    }
  },
  watch: {
    modelValue(newValue) {
      if (this.editorView && this.editorView.state.doc.toString() !== newValue) {
        this.editorView.dispatch({
          changes: {
            from: 0,
            to: this.editorView.state.doc.length,
            insert: newValue || ''
          }
        })
      }
    },
    language() {
      this.recreateEditor()
    },
    theme(newTheme) {
      this.isDark = newTheme === 'vs-dark'
      this.recreateEditor()
    }
  },
  mounted() {
    this.createEditor()
    this.$emit('editor-mounted', this)
  },
  beforeUnmount() {
    if (this.editorView) {
      this.editorView.destroy()
    }
  },
  methods: {
    getLanguageExtension() {
      const langMap = {
        javascript: javascript(),
        typescript: javascript({ typescript: true }),
        python: python(),
        java: java(),
        cpp: cpp()
      }
      return langMap[this.language] || javascript()
    },
    getAutocompletions() {
      const completions = {
        javascript: [
          { label: 'function', type: 'keyword', info: '声明函数' },
          { label: 'const', type: 'keyword', info: '常量声明' },
          { label: 'let', type: 'keyword', info: '变量声明' },
          { label: 'var', type: 'keyword', info: '变量声明（不推荐）' },
          { label: 'if', type: 'keyword', info: '条件语句' },
          { label: 'else', type: 'keyword', info: '否则' },
          { label: 'for', type: 'keyword', info: '循环语句' },
          { label: 'while', type: 'keyword', info: '循环语句' },
          { label: 'return', type: 'keyword', info: '返回值' },
          { label: 'console.log', type: 'function', info: '打印输出', apply: 'console.log()' },
          { label: 'Array.from', type: 'function', info: '从可迭代对象创建数组' },
          { label: 'Array.isArray', type: 'function', info: '判断是否为数组' },
          { label: 'Math.max', type: 'function', info: '返回最大值' },
          { label: 'Math.min', type: 'function', info: '返回最小值' },
          { label: 'Math.floor', type: 'function', info: '向下取整' },
          { label: 'Math.ceil', type: 'function', info: '向上取整' },
          { label: 'parseInt', type: 'function', info: '解析整数' },
          { label: 'parseFloat', type: 'function', info: '解析浮点数' },
          { label: 'JSON.parse', type: 'function', info: '解析JSON字符串' },
          { label: 'JSON.stringify', type: 'function', info: '转换为JSON字符串' },
          { label: '.map()', type: 'method', info: '数组映射', apply: '.map((item) => )' },
          { label: '.filter()', type: 'method', info: '数组过滤', apply: '.filter((item) => )' },
          { label: '.reduce()', type: 'method', info: '数组归约', apply: '.reduce((acc, item) => , initialValue)' },
          { label: '.forEach()', type: 'method', info: '数组遍历', apply: '.forEach((item) => )' },
          { label: '.find()', type: 'method', info: '查找元素', apply: '.find((item) => )' },
          { label: '.includes()', type: 'method', info: '是否包含元素' },
          { label: '.push()', type: 'method', info: '添加元素到数组末尾' },
          { label: '.pop()', type: 'method', info: '移除数组最后一个元素' },
          { label: '.shift()', type: 'method', info: '移除数组第一个元素' },
          { label: '.unshift()', type: 'method', info: '添加元素到数组开头' },
          { label: '.slice()', type: 'method', info: '截取数组' },
          { label: '.splice()', type: 'method', info: '修改数组' },
          { label: '.sort()', type: 'method', info: '数组排序', apply: '.sort((a, b) => a - b)' },
          { label: '.reverse()', type: 'method', info: '反转数组' },
          { label: '.join()', type: 'method', info: '数组转字符串' },
          { label: '.split()', type: 'method', info: '字符串转数组' },
          { label: '.length', type: 'property', info: '长度' },
          { label: '.toString()', type: 'method', info: '转为字符串' },
          { label: 'new Map()', type: 'class', info: '创建Map' },
          { label: 'new Set()', type: 'class', info: '创建Set' },
          { label: 'new Date()', type: 'class', info: '创建日期' },
          { label: 'Object.keys()', type: 'function', info: '获取对象键名数组' },
          { label: 'Object.values()', type: 'function', info: '获取对象值数组' },
          { label: 'Object.entries()', type: 'function', info: '获取对象键值对数组' }
        ],
        typescript: [
          { label: 'function', type: 'keyword' },
          { label: 'const', type: 'keyword' },
          { label: 'let', type: 'keyword' },
          { label: 'interface', type: 'keyword', info: '接口定义' },
          { label: 'type', type: 'keyword', info: '类型别名' },
          { label: 'class', type: 'keyword', info: '类定义' },
          { label: 'extends', type: 'keyword', info: '继承' },
          { label: 'implements', type: 'keyword', info: '实现接口' },
          { label: 'public', type: 'keyword', info: '公共成员' },
          { label: 'private', type: 'keyword', info: '私有成员' },
          { label: 'protected', type: 'keyword', info: '受保护成员' },
          { label: 'readonly', type: 'keyword', info: '只读属性' },
          { label: 'number', type: 'type', info: '数字类型' },
          { label: 'string', type: 'type', info: '字符串类型' },
          { label: 'boolean', type: 'type', info: '布尔类型' },
          { label: 'void', type: 'type', info: '无返回值' },
          { label: 'any', type: 'type', info: '任意类型' },
          { label: 'unknown', type: 'type', info: '未知类型' },
          { label: 'never', type: 'type', info: '永不类型' },
          { label: 'Array<T>', type: 'type', info: '数组类型' },
          { label: 'Record<K, V>', type: 'type', info: '记录类型' },
          { label: 'Partial<T>', type: 'type', info: '可选类型' },
          { label: 'Required<T>', type: 'type', info: '必选类型' },
          { label: 'Pick<T, K>', type: 'type', info: '选取类型' },
          { label: 'Omit<T, K>', type: 'type', info: '排除类型' }
        ],
        python: [
          { label: 'def', type: 'keyword', info: '定义函数' },
          { label: 'class', type: 'keyword', info: '定义类' },
          { label: 'if', type: 'keyword', info: '条件语句' },
          { label: 'elif', type: 'keyword', info: '否则如果' },
          { label: 'else', type: 'keyword', info: '否则' },
          { label: 'for', type: 'keyword', info: '循环语句' },
          { label: 'while', type: 'keyword', info: '循环语句' },
          { label: 'return', type: 'keyword', info: '返回值' },
          { label: 'import', type: 'keyword', info: '导入模块' },
          { label: 'from', type: 'keyword', info: '从模块导入' },
          { label: 'try', type: 'keyword', info: '尝试执行' },
          { label: 'except', type: 'keyword', info: '异常处理' },
          { label: 'finally', type: 'keyword', info: '最终执行' },
          { label: 'with', type: 'keyword', info: '上下文管理' },
          { label: 'lambda', type: 'keyword', info: '匿名函数' },
          { label: 'print()', type: 'function', info: '打印输出' },
          { label: 'len()', type: 'function', info: '获取长度' },
          { label: 'range()', type: 'function', info: '生成范围' },
          { label: 'enumerate()', type: 'function', info: '枚举迭代' },
          { label: 'zip()', type: 'function', info: '并行迭代' },
          { label: 'map()', type: 'function', info: '映射函数' },
          { label: 'filter()', type: 'function', info: '过滤函数' },
          { label: 'sorted()', type: 'function', info: '排序' },
          { label: 'reversed()', type: 'function', info: '反转' },
          { label: 'list()', type: 'function', info: '转为列表' },
          { label: 'dict()', type: 'function', info: '转为字典' },
          { label: 'set()', type: 'function', info: '转为集合' },
          { label: 'tuple()', type: 'function', info: '转为元组' },
          { label: 'str()', type: 'function', info: '转为字符串' },
          { label: 'int()', type: 'function', info: '转为整数' },
          { label: 'float()', type: 'function', info: '转为浮点数' },
          { label: 'bool()', type: 'function', info: '转为布尔值' },
          { label: 'input()', type: 'function', info: '获取输入' },
          { label: 'open()', type: 'function', info: '打开文件' },
          { label: '.append()', type: 'method', info: '添加元素' },
          { label: '.extend()', type: 'method', info: '扩展列表' },
          { label: '.pop()', type: 'method', info: '弹出元素' },
          { label: '.remove()', type: 'method', info: '移除元素' },
          { label: '.sort()', type: 'method', info: '排序' },
          { label: '.reverse()', type: 'method', info: '反转' },
          { label: '.split()', type: 'method', info: '分割字符串' },
          { label: '.join()', type: 'method', info: '连接字符串' },
          { label: '.strip()', type: 'method', info: '去除空白' },
          { label: '.replace()', type: 'method', info: '替换字符串' },
          { label: '.find()', type: 'method', info: '查找子串' },
          { label: '.count()', type: 'method', info: '计数' },
          { label: '.keys()', type: 'method', info: '字典键' },
          { label: '.values()', type: 'method', info: '字典值' },
          { label: '.items()', type: 'method', info: '字典项' },
          { label: '.get()', type: 'method', info: '获取值' },
          { label: '.update()', type: 'method', info: '更新字典' }
        ],
        java: [
          { label: 'public', type: 'keyword', info: '公共访问修饰符' },
          { label: 'private', type: 'keyword', info: '私有访问修饰符' },
          { label: 'protected', type: 'keyword', info: '受保护访问修饰符' },
          { label: 'static', type: 'keyword', info: '静态修饰符' },
          { label: 'final', type: 'keyword', info: '最终修饰符' },
          { label: 'class', type: 'keyword', info: '类定义' },
          { label: 'interface', type: 'keyword', info: '接口定义' },
          { label: 'extends', type: 'keyword', info: '继承' },
          { label: 'implements', type: 'keyword', info: '实现接口' },
          { label: 'new', type: 'keyword', info: '创建实例' },
          { label: 'return', type: 'keyword', info: '返回值' },
          { label: 'void', type: 'keyword', info: '无返回值' },
          { label: 'if', type: 'keyword', info: '条件语句' },
          { label: 'else', type: 'keyword', info: '否则' },
          { label: 'for', type: 'keyword', info: '循环语句' },
          { label: 'while', type: 'keyword', info: '循环语句' },
          { label: 'switch', type: 'keyword', info: '分支语句' },
          { label: 'case', type: 'keyword', info: '分支情况' },
          { label: 'try', type: 'keyword', info: '尝试执行' },
          { label: 'catch', type: 'keyword', info: '异常捕获' },
          { label: 'finally', type: 'keyword', info: '最终执行' },
          { label: 'throw', type: 'keyword', info: '抛出异常' },
          { label: 'throws', type: 'keyword', info: '声明异常' },
          { label: 'int', type: 'type', info: '整数类型' },
          { label: 'long', type: 'type', info: '长整数类型' },
          { label: 'double', type: 'type', info: '双精度浮点' },
          { label: 'float', type: 'type', info: '单精度浮点' },
          { label: 'boolean', type: 'type', info: '布尔类型' },
          { label: 'char', type: 'type', info: '字符类型' },
          { label: 'String', type: 'class', info: '字符串类' },
          { label: 'Integer', type: 'class', info: '整数包装类' },
          { label: 'ArrayList', type: 'class', info: '数组列表' },
          { label: 'HashMap', type: 'class', info: '哈希映射' },
          { label: 'HashSet', type: 'class', info: '哈希集合' },
          { label: 'System.out.println', type: 'function', info: '打印输出', apply: 'System.out.println()' },
          { label: '.length()', type: 'method', info: '字符串长度' },
          { label: '.size()', type: 'method', info: '集合大小' },
          { label: '.add()', type: 'method', info: '添加元素' },
          { label: '.get()', type: 'method', info: '获取元素' },
          { label: '.put()', type: 'method', info: '放入元素' },
          { label: '.remove()', type: 'method', info: '移除元素' },
          { label: '.contains()', type: 'method', info: '是否包含' },
          { label: '.isEmpty()', type: 'method', info: '是否为空' },
          { label: '.toString()', type: 'method', info: '转为字符串' },
          { label: '.equals()', type: 'method', info: '判断相等' }
        ],
        cpp: [
          { label: '#include', type: 'keyword', info: '包含头文件' },
          { label: 'using namespace', type: 'keyword', info: '使用命名空间' },
          { label: 'int', type: 'type', info: '整数类型' },
          { label: 'long', type: 'type', info: '长整数类型' },
          { label: 'double', type: 'type', info: '双精度浮点' },
          { label: 'float', type: 'type', info: '单精度浮点' },
          { label: 'char', type: 'type', info: '字符类型' },
          { label: 'bool', type: 'type', info: '布尔类型' },
          { label: 'void', type: 'type', info: '无返回值' },
          { label: 'string', type: 'class', info: '字符串类' },
          { label: 'vector', type: 'class', info: '动态数组' },
          { label: 'map', type: 'class', info: '映射容器' },
          { label: 'set', type: 'class', info: '集合容器' },
          { label: 'unordered_map', type: 'class', info: '哈希映射' },
          { label: 'unordered_set', type: 'class', info: '哈希集合' },
          { label: 'stack', type: 'class', info: '栈' },
          { label: 'queue', type: 'class', info: '队列' },
          { label: 'priority_queue', type: 'class', info: '优先队列' },
          { label: 'pair', type: 'class', info: '对' },
          { label: 'if', type: 'keyword', info: '条件语句' },
          { label: 'else', type: 'keyword', info: '否则' },
          { label: 'for', type: 'keyword', info: '循环语句' },
          { label: 'while', type: 'keyword', info: '循环语句' },
          { label: 'return', type: 'keyword', info: '返回值' },
          { label: 'class', type: 'keyword', info: '类定义' },
          { label: 'struct', type: 'keyword', info: '结构体定义' },
          { label: 'public:', type: 'keyword', info: '公共成员' },
          { label: 'private:', type: 'keyword', info: '私有成员' },
          { label: 'cout', type: 'variable', info: '标准输出', apply: 'cout << ' },
          { label: 'cin', type: 'variable', info: '标准输入', apply: 'cin >> ' },
          { label: 'endl', type: 'variable', info: '换行' },
          { label: '.push_back()', type: 'method', info: '添加到末尾' },
          { label: '.pop_back()', type: 'method', info: '移除末尾' },
          { label: '.size()', type: 'method', info: '大小' },
          { label: '.empty()', type: 'method', info: '是否为空' },
          { label: '.begin()', type: 'method', info: '起始迭代器' },
          { label: '.end()', type: 'method', info: '结束迭代器' },
          { label: '.find()', type: 'method', info: '查找' },
          { label: '.insert()', type: 'method', info: '插入' },
          { label: '.erase()', type: 'method', info: '删除' },
          { label: '.clear()', type: 'method', info: '清空' },
          { label: 'sort()', type: 'function', info: '排序' },
          { label: 'reverse()', type: 'function', info: '反转' },
          { label: 'max()', type: 'function', info: '最大值' },
          { label: 'min()', type: 'function', info: '最小值' },
          { label: 'swap()', type: 'function', info: '交换' }
        ]
      }
      return completions[this.language] || completions.javascript
    },
    createAutocomplete() {
      const completions = this.getAutocompletions()
      return autocompletion({
        override: [
          (context) => {
            const word = context.matchBefore(/[\w.]+/)
            if (!word || (word.from === word.to && !context.explicit)) {
              return null
            }
            return {
              from: word.from,
              options: completions.map(c => ({
                label: c.label,
                type: c.type,
                info: c.info,
                apply: c.apply
              }))
            }
          }
        ],
        activateOnTyping: true,
        maxRenderedOptions: 20
      })
    },
    createEditor() {
      if (this.editorView) {
        this.editorView.destroy()
      }

      const extensions = [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightSpecialChars(),
        history(),
        foldGutter(),
        drawSelection(),
        dropCursor(),
        EditorState.allowMultipleSelections.of(true),
        indentOnInput(),
        syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
        bracketMatching(),
        closeBrackets(),
        rectangularSelection(),
        crosshairCursor(),
        highlightActiveLine(),
        keymap.of([
          ...closeBracketsKeymap,
          ...defaultKeymap,
          ...historyKeymap,
          ...foldKeymap,
          ...completionKeymap,
          indentWithTab
        ]),
        this.getLanguageExtension(),
        this.createAutocomplete(),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            const value = update.state.doc.toString()
            this.$emit('update:modelValue', value)
            this.$emit('change', value)
          }
          if (update.selectionSet) {
            const pos = update.state.selection.main.head
            const line = update.state.doc.lineAt(pos)
            this.cursorLine = line.number
            this.cursorCol = pos - line.from + 1
          }
        }),
        EditorView.theme({
          '&': {
            height: '100%',
            fontSize: '14px'
          },
          '.cm-scroller': {
            fontFamily: "'Fira Code', 'Monaco', 'Menlo', 'Courier New', monospace",
            overflow: 'auto'
          },
          '.cm-content': {
            padding: '10px 0'
          },
          '.cm-gutters': {
            backgroundColor: this.isDark ? '#1e1e1e' : '#f5f5f5',
            borderRight: `1px solid ${this.isDark ? '#333' : '#ddd'}`
          },
          '.cm-activeLineGutter': {
            backgroundColor: this.isDark ? '#2d2d2d' : '#e8e8e8'
          },
          '.cm-activeLine': {
            backgroundColor: this.isDark ? '#2d2d2d40' : '#f0f0f040'
          },
          '.cm-tooltip': {
            backgroundColor: this.isDark ? '#252526' : '#fff',
            border: `1px solid ${this.isDark ? '#454545' : '#ddd'}`,
            borderRadius: '4px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
          },
          '.cm-tooltip-autocomplete': {
            '& > ul': {
              maxHeight: '200px'
            },
            '& > ul > li': {
              padding: '4px 8px'
            },
            '& > ul > li[aria-selected]': {
              backgroundColor: this.isDark ? '#094771' : '#d6ebff'
            }
          },
          '.cm-completionLabel': {
            color: this.isDark ? '#d4d4d4' : '#333'
          },
          '.cm-completionDetail': {
            color: this.isDark ? '#999' : '#666',
            marginLeft: '8px',
            fontStyle: 'italic'
          }
        })
      ]

      if (this.isDark) {
        extensions.push(oneDark)
      }

      const state = EditorState.create({
        doc: this.modelValue || '',
        extensions
      })

      this.editorView = new EditorView({
        state,
        parent: this.$refs.editorContainer
      })
    },
    recreateEditor() {
      const currentValue = this.editorView ? this.editorView.state.doc.toString() : this.modelValue
      this.createEditor()
      if (currentValue) {
        this.editorView.dispatch({
          changes: {
            from: 0,
            to: 0,
            insert: currentValue
          }
        })
      }
    },
    formatCode() {
      if (!this.editorView) return
      
      const code = this.editorView.state.doc.toString()
      const lines = code.split('\n')
      let formatted = []
      let indent = 0
      const indentSize = 2
      
      lines.forEach(line => {
        const trimmed = line.trim()
        if (!trimmed) {
          formatted.push('')
          return
        }
        
        if (trimmed.match(/^[}\])]/) || trimmed.startsWith('elif') || trimmed.startsWith('else') || trimmed.startsWith('except') || trimmed.startsWith('finally')) {
          indent = Math.max(0, indent - 1)
        }
        
          formatted.push(' '.repeat(indent * indentSize) + trimmed)
        
        if (trimmed.endsWith('{') || trimmed.endsWith('[') || trimmed.endsWith(':') || trimmed.endsWith('(')) {
          indent++
        }
      })
      
      const formattedCode = formatted.join('\n')
      this.editorView.dispatch({
        changes: {
          from: 0,
          to: this.editorView.state.doc.length,
          insert: formattedCode
        }
      })
      
      this.$emit('update:modelValue', formattedCode)
      this.showToast('代码已格式化', 'success')
    },
    toggleTheme() {
      this.isDark = !this.isDark
      this.$emit('theme-change', this.isDark ? 'vs-dark' : 'vs')
      this.recreateEditor()
    },
    getLanguageLabel() {
      const labels = {
        javascript: 'JavaScript',
        typescript: 'TypeScript',
        python: 'Python',
        java: 'Java',
        cpp: 'C++'
      }
      return labels[this.language] || this.language
    },
    setValue(value) {
      if (this.editorView) {
        this.editorView.dispatch({
          changes: {
            from: 0,
            to: this.editorView.state.doc.length,
            insert: value || ''
          }
        })
      }
    },
    getValue() {
      return this.editorView ? this.editorView.state.doc.toString() : ''
    },
    focus() {
      if (this.editorView) {
        this.editorView.focus()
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
.code-editor-wrapper {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 400px;
  max-height: 100%;
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
}

.dark-theme .code-editor-wrapper {
  background: #1e1e1e;
  border-color: #333;
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 15px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-bottom: 1px solid #ddd;
}

.dark-theme .editor-header {
  background: linear-gradient(135deg, #2d2d2d 0%, #252526 100%);
  border-bottom-color: #333;
}

.language-badge {
  padding: 4px 12px;
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
  color: white;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.editor-actions {
  display: flex;
  gap: 8px;
}

.editor-btn {
  background: none;
  border: 1px solid #ddd;
  padding: 4px 10px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}

.dark-theme .editor-btn {
  border-color: #555;
  color: #e0e0e0;
}

.editor-btn:hover {
  background: #e8e8e8;
  border-color: #ccc;
}

.dark-theme .editor-btn:hover {
  background: #3d3d3d;
  border-color: #666;
}

.editor-container {
  flex: 1;
  overflow: auto;
  position: relative;
  min-height: 0;
}

.editor-container :deep(.cm-editor) {
  height: 100%;
  min-height: 300px;
}

.editor-container :deep(.cm-scroller) {
  font-family: 'Fira Code', 'Monaco', 'Menlo', 'Courier New', monospace;
  overflow: auto !important;
}

.editor-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 15px;
  background: #f8f9fa;
  border-top: 1px solid #ddd;
  font-size: 12px;
  color: #666;
}

.dark-theme .editor-footer {
  background: #252526;
  border-top-color: #333;
  color: #999;
}

.editor-info {
  font-family: 'Fira Code', 'Monaco', monospace;
}

.editor-hint {
  color: #888;
  font-size: 11px;
}

.dark-theme .editor-hint {
  color: #666;
}
</style>
