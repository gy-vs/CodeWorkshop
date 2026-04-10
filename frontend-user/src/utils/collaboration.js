/**
 * 实时协作编辑服务
 * 基于 WebSocket 实现代码实时同步
 */

class CollaborationService {
  constructor() {
    this.ws = null
    this.roomId = null
    this.userId = null
    this.userName = null
    this.isConnected = false
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
    this.reconnectDelay = 1000
    this.listeners = new Map()
    this.pendingMessages = []
  }

  /**
   * 获取 WebSocket 服务器地址
   */
  getWsUrl() {
    const hostname = window.location.hostname
    const wsPort = 3001
    return `ws://${hostname}:${wsPort}`
  }

  /**
   * 连接到 WebSocket 服务器
   */
  connect() {
    return new Promise((resolve, reject) => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        resolve()
        return
      }

      const wsUrl = this.getWsUrl()
      console.log('连接 WebSocket:', wsUrl)

      try {
        this.ws = new WebSocket(wsUrl)

        this.ws.onopen = () => {
          console.log('WebSocket 连接成功')
          this.isConnected = true
          this.reconnectAttempts = 0
          this.emit('connected')
          
          // 发送待处理的消息
          while (this.pendingMessages.length > 0) {
            const msg = this.pendingMessages.shift()
            this.send(msg)
          }
          
          resolve()
        }

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data)
            this.handleMessage(data)
          } catch (error) {
            console.error('解析 WebSocket 消息错误:', error)
          }
        }

        this.ws.onclose = () => {
          console.log('WebSocket 连接关闭')
          this.isConnected = false
          this.emit('disconnected')
          this.attemptReconnect()
        }

        this.ws.onerror = (error) => {
          console.error('WebSocket 错误:', error)
          this.emit('error', error)
          reject(error)
        }
      } catch (error) {
        console.error('创建 WebSocket 连接失败:', error)
        reject(error)
      }
    })
  }

  /**
   * 尝试重新连接
   */
  attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('达到最大重连次数，停止重连')
      this.emit('reconnect_failed')
      return
    }

    this.reconnectAttempts++
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1)
    
    console.log(`${delay}ms 后尝试第 ${this.reconnectAttempts} 次重连...`)
    
    setTimeout(() => {
      if (!this.isConnected) {
        this.connect().catch(() => {})
      }
    }, delay)
  }

  /**
   * 断开连接
   */
  disconnect() {
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.isConnected = false
    this.roomId = null
  }

  /**
   * 发送消息
   */
  send(data) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data))
    } else {
      // 如果连接未建立，将消息加入待处理队列
      this.pendingMessages.push(data)
    }
  }

  /**
   * 处理接收到的消息
   */
  handleMessage(data) {
    console.log('收到消息:', data.type)
    
    switch (data.type) {
      case 'room_created':
        this.roomId = data.roomId
        this.emit('room_created', data)
        break
        
      case 'room_joined':
        this.roomId = data.roomId
        this.emit('room_joined', data)
        break
        
      case 'user_joined':
        this.emit('user_joined', data)
        break
        
      case 'user_left':
        this.emit('user_left', data)
        break
        
      case 'code_update':
        this.emit('code_update', data)
        break
        
      case 'cursor_update':
        this.emit('cursor_update', data)
        break
        
      case 'selection_update':
        this.emit('selection_update', data)
        break
        
      case 'chat_message':
        this.emit('chat_message', data)
        break
        
      case 'error':
        this.emit('error', data)
        break
        
      default:
        console.log('未知消息类型:', data.type)
    }
  }

  /**
   * 创建协作房间
   */
  createRoom(user, code = '', language = 'javascript') {
    this.userId = user.id
    this.userName = user.name
    
    const roomId = this.generateRoomId()
    
    this.send({
      type: 'create_room',
      roomId,
      user: {
        id: user.id,
        name: user.name
      },
      code,
      language
    })
    
    return roomId
  }

  /**
   * 加入协作房间
   */
  joinRoom(roomId, user) {
    this.userId = user.id
    this.userName = user.name
    
    this.send({
      type: 'join_room',
      roomId,
      user: {
        id: user.id,
        name: user.name
      }
    })
  }

  /**
   * 离开协作房间
   */
  leaveRoom() {
    if (this.roomId) {
      this.send({
        type: 'leave_room',
        roomId: this.roomId,
        userId: this.userId
      })
      this.roomId = null
    }
  }

  /**
   * 发送代码变更
   */
  sendCodeChange(code, changes = null) {
    if (!this.roomId) return
    
    this.send({
      type: 'code_change',
      roomId: this.roomId,
      userId: this.userId,
      code,
      changes
    })
  }

  /**
   * 发送光标位置
   */
  sendCursorMove(cursor) {
    if (!this.roomId) return
    
    this.send({
      type: 'cursor_move',
      roomId: this.roomId,
      userId: this.userId,
      cursor
    })
  }

  /**
   * 发送选择区域
   */
  sendSelectionChange(selection) {
    if (!this.roomId) return
    
    this.send({
      type: 'selection_change',
      roomId: this.roomId,
      userId: this.userId,
      selection
    })
  }

  /**
   * 发送聊天消息
   */
  sendChatMessage(message) {
    if (!this.roomId) return
    
    this.send({
      type: 'chat_message',
      roomId: this.roomId,
      userId: this.userId,
      message
    })
  }

  /**
   * 生成房间ID
   */
  generateRoomId() {
    return Math.random().toString(36).substring(2, 10)
  }

  /**
   * 添加事件监听器
   */
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, [])
    }
    this.listeners.get(event).push(callback)
  }

  /**
   * 移除事件监听器
   */
  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event)
      const index = callbacks.indexOf(callback)
      if (index > -1) {
        callbacks.splice(index, 1)
      }
    }
  }

  /**
   * 触发事件
   */
  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data)
        } catch (error) {
          console.error('事件回调错误:', error)
        }
      })
    }
  }

  /**
   * 清除所有事件监听器
   */
  clearListeners() {
    this.listeners.clear()
  }
}

// 创建单例实例
const collaborationService = new CollaborationService()

export default collaborationService
