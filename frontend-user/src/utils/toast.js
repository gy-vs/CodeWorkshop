// Toast工具函数
let toastInstance = null

export function setToastInstance(instance) {
  toastInstance = instance
}

export function toast(message, type = 'info', duration = 3000) {
  if (toastInstance && typeof toastInstance.show === 'function') {
    return toastInstance.show(message, type, duration)
  }
  // 降级到console（仅在开发环境）
  if (typeof console !== 'undefined' && console.log) {
    console.log(`[${type.toUpperCase()}] ${message}`)
  }
}

export const toastSuccess = (msg) => toast(msg, 'success')
export const toastError = (msg) => toast(msg, 'error')
export const toastWarning = (msg) => toast(msg, 'warning')
export const toastInfo = (msg) => toast(msg, 'info')
