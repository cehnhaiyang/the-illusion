const { contextBridge, ipcRenderer } = require('electron');

// 将 API 暴露给渲染进程 (window.electronAPI)
contextBridge.exposeInMainWorld('electronAPI', {
  // 基础信息
  nodeVersion: () => process.versions.node,
  chromeVersion: () => process.versions.chrome,
  electronVersion: () => process.versions.electron,
  
  // AI 文本对话请求桥接（由主进程发起，避免 CORS 限制）
  chatCompletions: (url, apiKey, payload) => ipcRenderer.invoke('ai:chat-completions', { url, apiKey, payload }),

  // Tripo 3D 生成桥接
  generateTripoModel: (apiKey, prompt) => ipcRenderer.invoke('tripo:generate', { apiKey, prompt }),

  // 代理同步桥接
  setProxy: (proxyUrlOrPort) => ipcRenderer.send('set-proxy', proxyUrlOrPort)
});