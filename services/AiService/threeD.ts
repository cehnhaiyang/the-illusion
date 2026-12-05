
// ==========================================
// 3D Model Generation Service
// 使用 Tripo API
// 文档: https://platform.tripo3d.ai/docs
// ==========================================

/**
 * 主入口：生成 3D 模型
 * 委托给 Electron 主进程处理以避免 CORS 问题
 */
export async function generate3DModel(prompt: string, apiKey?: string): Promise<string> {
  const finalApiKey = apiKey || '';

  if (!finalApiKey) {
    throw new Error("请先在设置中配置 Tripo API Key");
  }

  // 检查是否在 Electron 环境中
  // @ts-ignore
  if (window.electronAPI && window.electronAPI.generateTripoModel) {
    try {
      console.log("[Tripo] Delegating generation to Main Process...");
      // @ts-ignore
      const result = await window.electronAPI.generateTripoModel(finalApiKey, prompt);
      
      if (result.success) {
        console.log(`[Tripo] Generation complete: ${result.url}`);
        return result.url;
      } else {
        throw new Error(result.error || "Unknown Error in Main Process");
      }
    } catch (error: any) {
      console.error("[Tripo] IPC Error:", error);
      throw error;
    }
  } else {
    // 纯浏览器环境 Fallback (通常会失败，但保留代码结构)
    console.warn("[Tripo] Warning: Running in browser mode. CORS errors expected.");
    throw new Error("Tripo API 必须在 Electron 客户端环境中运行以避免 CORS 问题。");
  }
}
