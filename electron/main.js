import { app, BrowserWindow, ipcMain, session } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';

// 构建 ESM 环境下的 __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow = null;

const createWindow = () => {
  // 创建浏览器窗口
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    backgroundColor: '#030712', // 与 index.html 背景色一致，防止加载时闪白
    webPreferences: {
      nodeIntegration: false, // 安全性最佳实践
      contextIsolation: true, // 开启上下文隔离
      preload: path.join(__dirname, 'preload.js') // 加载预处理脚本
    },
    // 隐藏默认菜单栏（可选，根据需求开启或关闭）
    autoHideMenuBar: true
  });

  // 判断当前运行环境
  if (process.env.NODE_ENV === 'development' || !app.isPackaged) {
    // 开发环境：加载 Vite 服务 URL
    mainWindow.loadURL('http://localhost:5173');
    // 开发环境自动打开控制台
    mainWindow.webContents.openDevTools();
  } else {
    // 生产环境：加载打包后的 index.html
    // 注意：main.js 在 electron/ 目录下，dist 在根目录下，所以需要 ../dist
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
};

// ==========================================
// Tripo API Handler (Server Side)
// ==========================================

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function handleTripoGeneration(apiKey, prompt) {
  console.log(`[Main] Starting Tripo generation with prompt: "${prompt.slice(0, 50)}..."`);
  
  const headers = {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json'
  };

  // 1. 发起任务
  try {
    const initResp = await fetch('https://api.tripo3d.ai/v2/openapi/task', {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        type: "text_to_model",
        prompt: prompt
      })
    });

    if (!initResp.ok) {
      const errText = await initResp.text();
      console.error(`[Main] Tripo Init Failed: ${initResp.status}`, errText);
      throw new Error(`Tripo 初始化失败 (${initResp.status}): ${errText.slice(0, 200)}`);
    }

    const initData = await initResp.json();
    console.log('[Main] Tripo Init Response:', JSON.stringify(initData));
    
    if (initData.code !== 0) {
      throw new Error(`Tripo API 错误: ${initData.message || '未知错误'}`);
    }
    
    const taskId = initData.data.task_id;
    console.log(`[Main] Tripo Task Started: ${taskId}`);

    // 2. 轮询状态
    const MAX_RETRIES = 60; // 120s timeout
    const INTERVAL = 2000;

    for (let i = 0; i < MAX_RETRIES; i++) {
      await delay(INTERVAL);

      const pollResp = await fetch(`https://api.tripo3d.ai/v2/openapi/task/${taskId}`, {
        method: 'GET',
        headers: headers
      });

      if (!pollResp.ok) {
        console.warn(`[Main] Poll retry ${i + 1}/${MAX_RETRIES}, status: ${pollResp.status}`);
        continue;
      }

      const pollData = await pollResp.json();
      const taskData = pollData.data;
      console.log(`[Main] Tripo Status [${i + 1}/${MAX_RETRIES}]: ${taskData.status}`);

      if (taskData.status === 'success') {
        console.log(`[Main] Tripo Task Data:`, JSON.stringify(taskData, null, 2));
        console.log(`[Main] Tripo Output:`, JSON.stringify(taskData.output, null, 2));
        
        // output.pbr_model 直接就是 URL 字符串
        const modelUrl = taskData.output?.pbr_model || 
                        taskData.result?.pbr_model?.url;
        
        console.log(`[Main] Extracted Model URL: ${modelUrl}`);
        
        if (!modelUrl) {
          console.error('[Main] Warning: Model URL not found in response!');
        }
        
        return modelUrl;
      } else if (taskData.status === 'failed' || taskData.status === 'cancelled') {
        throw new Error(`Tripo 任务失败: ${taskData.status}`);
      }
      // status: 'queued' or 'running', continue loop
    }

    throw new Error("Tripo 生成超时 (120秒)");
  } catch (error) {
    console.error('[Main] Tripo Generation Error:', error);
    throw error;
  }
}

// 注册 IPC 监听
ipcMain.handle('ai:chat-completions', async (event, { url, apiKey, payload }) => {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload)
    });

    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }

    return {
      ok: response.ok,
      status: response.status,
      data,
      rawError: !response.ok ? (data?.error?.message || text.slice(0, 300) || '未知错误') : undefined
    };
  } catch (error) {
    console.error('[Main] AI Chat Completions Error:', error);
    return {
      ok: false,
      status: 0,
      data: null,
      rawError: error?.message || String(error)
    };
  }
});

ipcMain.handle('tripo:generate', async (event, { apiKey, prompt }) => {
  try {
    const modelUrl = await handleTripoGeneration(apiKey, prompt);
    return { success: true, url: modelUrl };
  } catch (error) {
    console.error("[Main] Tripo Error:", error);
    return { success: false, error: error.message };
  }
});

// 监听渲染进程发送的代理设置
ipcMain.on('set-proxy', (event, proxyUrlOrPort) => {
  if (proxyUrlOrPort && String(proxyUrlOrPort).trim()) {
    let proxyRules = String(proxyUrlOrPort).trim();
    // 如果是纯数字，代表是端口，补齐为 http://127.0.0.1:端口
    if (/^\d+$/.test(proxyRules)) {
      proxyRules = `http://127.0.0.1:${proxyRules}`;
    }
    // 如果没有指定协议，默认补齐 http:// 协议
    else if (!/^https?:\/\//i.test(proxyRules)) {
      proxyRules = `http://${proxyRules}`;
    }

    session.defaultSession.setProxy({
      proxyRules: proxyRules
    }).then(() => {
      console.log(`[Main] Proxy successfully set to: ${proxyRules}`);
    }).catch(err => {
      console.error(`[Main] Failed to set proxy to ${proxyRules}:`, err);
    });
  } else {
    // 为空或未指定，则重置为直连（使用系统配置）
    session.defaultSession.setProxy({
      useSystemConfiguration: true
    }).then(() => {
      console.log(`[Main] Proxy successfully reset (using system configuration)`);
    });
  }
});

// ==========================================
// App Lifecycle
// ==========================================

// 应用准备就绪时创建窗口
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    // macOS 常见行为：点击 Dock 图标且没有窗口时重建窗口
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// 所有窗口关闭时退出应用 (macOS 除外)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});