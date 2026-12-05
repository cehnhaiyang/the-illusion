import { GoogleGenAI } from "@google/genai";
import { Role } from '../../meta/type';
import { Message, GameStatus } from '../../meta/interface';
import { SYSTEM_PROMPT } from '../../constants/prompt';

/**
 * 辅助函数：优化上下文状态
 * 剔除庞大的 worldMap 以及所有视觉资产字段(Prompts/URLs)，只保留逻辑状态
 * 大幅节省 Token 并防止 Base64 溢出
 */
function getOptimizedStateContext(status: GameStatus): string {
  // 1. 获取当前地点的数据实体
  const rawLocation = status.worldMap[status.currentLocation];

  // 2. 解构并移除大数据字段 (worldMap 本身不需要发回给 AI，节省 Token)
  const { worldMap, ...baseStatus } = status;

  // 3. 深度清洗当前地点
  let cleanLocation: any = status.currentLocation; // 默认为 ID

  if (rawLocation) {
    // 移除地点的主视觉 Prompt 和 URL，只保留逻辑和描述
    const { visualPrompt, imageUrl, interactables, ...locRest } = rawLocation;

    // 移除交互物体的视觉 Prompt 和 URL
    const cleanInteractables = interactables?.map(item => {
      const { modelPrompt, modelUrl, ...itemRest } = item;
      return itemRest;
    });

    cleanLocation = {
      ...locRest,
      interactables: cleanInteractables
    };
  }

  const optimizedStatus = {
    ...baseStatus,
    currentLocation: cleanLocation
  };

  return JSON.stringify(optimizedStatus);
}

/**
 * 辅助函数：基于预估 Token (字符数) 和条数双重限制，动态裁剪历史记录
 * 防止长程游戏爆 Token 或 HTTP 400 Payload Too Large
 */
function getTokenOptimizedHistory(messages: { role: string, content: string }[], maxChars = 20000, maxConfiguredMsgs = 60) {
  // 1. 先进行基础条数截断 (保留最近的)
  const optimized = messages.slice(-maxConfiguredMsgs);

  // 2. 预估字符数，如果超出则从最旧的消息开始丢弃
  let totalChars = 0;
  const keptMessages = [];

  // 从后往前遍历，确保必定保留最新的消息
  for (let i = optimized.length - 1; i >= 0; i--) {
    const msg = optimized[i];
    const msgLen = msg.content.length;

    // 允许最后一条消息（玩家当前输入或紧接的上一条）超出限制，但尽量不超
    if (totalChars + msgLen > maxChars && keptMessages.length > 2) {
      break; // 超出容量，丢弃更早的消息
    }

    totalChars += msgLen;
    keptMessages.unshift(msg); // 放入头部，保持原有时间顺序
  }

  return keptMessages;
}

export async function sendToTextModel(
  messages: Message[],
  gameStatus: GameStatus,
  modelId: string,
  apiKeys: string[],
  provider?: string
): Promise<string> {
  const activeProvider = (provider || (modelId.includes('gemini') ? 'google' : 'agent2api')).toLowerCase();

  if (activeProvider === 'google') {
    return sendToGoogleWithRotation(messages, gameStatus, apiKeys, modelId);
  } else if (activeProvider === 'groq') {
    return sendToOpenAICompatibleWithRotation({
      providerLabel: 'Groq',
      chatUrl: 'https://api.groq.com/openai/v1/chat/completions',
      allowEmptyKey: false,
      messages,
      gameStatus,
      apiKeys,
      modelId
    });
  } else {
    return sendToOpenAICompatibleWithRotation({
      providerLabel: 'Agent2API',
      chatUrl: 'http://127.0.0.1:3065/v1/chat/completions',
      allowEmptyKey: true,
      messages,
      gameStatus,
      apiKeys,
      modelId
    });
  }
}

interface ChatCompletionResult {
  ok: boolean;
  status: number;
  data: any;
  rawError?: string;
}

/**
 * 发起 OpenAI 兼容 Chat Completions 请求
 * 在 Electron 环境下交由主进程发起，彻底规避渲染进程 CORS 限制
 */
async function postChatCompletions(
  url: string,
  apiKey: string,
  payload: Record<string, unknown>
): Promise<ChatCompletionResult> {
  const electronAPI = (window as any).electronAPI;
  if (electronAPI?.chatCompletions) {
    return await electronAPI.chatCompletions(url, apiKey, payload);
  }

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json().catch(() => null);
  return {
    ok: response.ok,
    status: response.status,
    data,
    rawError: !response.ok ? (data?.error?.message || '未知错误') : undefined
  };
}

// 记录各 OpenAI 兼容服务商上次成功使用的 Key 索引，实现跨请求的均衡轮询
const lastUsedOpenAIKeyIndex: Record<string, number> = {};

interface OpenAICompatibleRequest {
  providerLabel: string;
  chatUrl: string;
  allowEmptyKey: boolean;
  messages: Message[];
  gameStatus: GameStatus;
  apiKeys: string[];
  modelId: string;
}

/**
 * OpenAI 兼容接口统一实现（Agent2API / Groq，带多 Key 轮询）
 */
async function sendToOpenAICompatibleWithRotation({
  providerLabel,
  chatUrl,
  allowEmptyKey,
  messages,
  gameStatus,
  apiKeys,
  modelId
}: OpenAICompatibleRequest): Promise<string> {
  const validKeys = apiKeys.filter(k => k.trim());

  if (validKeys.length === 0 && !allowEmptyKey) {
    throw new Error(`${providerLabel} API Key 未配置，请在设置中添加至少一个 Key`);
  }

  const activeKeys = validKeys.length > 0 ? validKeys : ["sk-no-key-required-for-local"];

  if (messages.length === 0) {
    throw new Error("消息队列为空");
  }

  // 1. 提取当前玩家输入 (最后一条消息)
  const currentInputMsg = messages[messages.length - 1];

  // 2. 提取并优化上下文历史
  const historyMsgs = messages.slice(0, -1);
  const cleanHistory = historyMsgs
    .filter(msg => !msg.isError)
    .map(msg => ({
      role: msg.role === Role.USER ? "user" : "assistant",
      content: msg.content
    }));

  const recentHistory = getTokenOptimizedHistory(cleanHistory, 25000, 60);

  // 3. 构建当前世界状态上下文 (已优化)
  const stateContext = {
    role: "system",
    content: `[Current World State / Memory Block]\n${getOptimizedStateContext(gameStatus)}`
  };

  // 4. 组装 Payload
  const payload = {
    model: modelId,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      ...recentHistory,
      stateContext,
      { role: "user", content: currentInputMsg.content }
    ],
    temperature: 0.7,
    max_tokens: 4096,
    stream: false,
    top_p: 0.95
  };

  // 从上次成功的 Key 的下一个位置开始轮询
  const prevIndex = lastUsedOpenAIKeyIndex[providerLabel] ?? 0;
  const startIndex = prevIndex % activeKeys.length;
  const errors: string[] = [];

  for (let attempt = 0; attempt < activeKeys.length; attempt++) {
    const keyIndex = (startIndex + attempt) % activeKeys.length;
    const currentKey = activeKeys[keyIndex];

    try {
      const result = await postChatCompletions(chatUrl, currentKey, payload);

      if (!result.ok) {
        if (result.status === 0) throw new Error(result.rawError || '网络连接失败');
        if (result.status === 401) throw new Error(`${providerLabel} 密钥无效或已过期`);
        if (result.status === 429) throw new Error("请求过于频繁 (Rate Limit)，请稍后重试");
        if (result.status === 503) throw new Error("模型服务暂时不可用，请切换模型重试");

        throw new Error(`${providerLabel} 请求失败: ${result.status} - ${result.rawError || '未知错误'}`);
      }

      const data = result.data;

      // 成功：记录当前索引+1，均衡轮询
      lastUsedOpenAIKeyIndex[providerLabel] = (keyIndex + 1) % activeKeys.length;
      console.log(`[${providerLabel}] Key #${keyIndex + 1}/${activeKeys.length} 请求成功`);

      return data.choices[0]?.message?.content || "（无声的回应...）";

    } catch (error: any) {
      const errMsg = error.message || String(error);
      console.warn(`[${providerLabel}] Key #${keyIndex + 1}/${activeKeys.length} 失败: ${errMsg}`);
      errors.push(`Key #${keyIndex + 1}: ${errMsg}`);
    }
  }

  // 所有 Key 都失败
  throw new Error(
    `所有 ${activeKeys.length} 个 ${providerLabel} 密钥均请求失败:\n${errors.join('\n')}`
  );
}

// 记录上次成功使用的 Google Key 索引，实现跨请求的均衡轮询
let lastUsedKeyIndex = 0;

/**
 * Google Gemini 实现（带多 Key 轮询）
 * 废弃所有反代代码，直接发起纯净的官方请求，支持多 Key 自动容灾轮询
 */
async function sendToGoogleWithRotation(
  messages: Message[],
  gameStatus: GameStatus,
  apiKeys: string[],
  modelId: string
): Promise<string> {
  // 过滤空 Key
  const validKeys = apiKeys.filter(k => k.trim());

  if (validKeys.length === 0) {
    throw new Error("未配置任何 Gemini API Key，请在设置中添加至少一个 Key");
  }

  // 预先构建请求参数（所有 Key 共用，避免重复计算）
  const historyMsgs = messages.slice(0, -1);
  const historyMsgsProcessed = historyMsgs
    .filter(msg => !msg.isError)
    .slice(-60)
    .map(msg => ({
      role: msg.role === Role.USER ? 'user' : 'model',
      content: msg.content // 暂存为统一格式给优化函数计算
    }));

  // 经过动态长度优化的历史记录，再转换回 Gemini 接受的 parts 格式
  const recentHistory = getTokenOptimizedHistory(historyMsgsProcessed, 25000, 60).map(msg => ({
    role: msg.role as 'user' | 'model',
    parts: [{ text: msg.content }]
  }));

  const currentInputMsg = messages[messages.length - 1];
  const systemInstruction = `${SYSTEM_PROMPT}\n\n[Current World State / Memory Block]\n${getOptimizedStateContext(gameStatus)}`;

  const requestContents = [
    ...recentHistory,
    { role: 'user' as const, parts: [{ text: currentInputMsg.content }] }
  ];

  const requestConfig = {
    systemInstruction,
    temperature: 0.7,
    topP: 0.95,
    maxOutputTokens: 4096,
  };

  // 从上次成功的 Key 的下一个位置开始轮询
  const startIndex = lastUsedKeyIndex % validKeys.length;
  const errors: string[] = [];

  for (let attempt = 0; attempt < validKeys.length; attempt++) {
    const keyIndex = (startIndex + attempt) % validKeys.length;
    const currentKey = validKeys[keyIndex];

    try {
      // 废弃所有反代 baseUrl，直连官方服务
      const ai = new GoogleGenAI({
        apiKey: currentKey
      });

      const response = await ai.models.generateContent({
        model: modelId,
        contents: requestContents,
        config: requestConfig
      });

      // 成功：记录当前索引+1，均衡轮询
      lastUsedKeyIndex = (keyIndex + 1) % validKeys.length;
      console.log(`[Gemini] Key #${keyIndex + 1}/${validKeys.length} 请求成功`);

      return response.text || "（无声的回应...）";

    } catch (error: any) {
      const errMsg = error.message || String(error);
      console.warn(`[Gemini] Key #${keyIndex + 1}/${validKeys.length} 失败: ${errMsg}`);
      errors.push(`Key #${keyIndex + 1}: ${errMsg}`);
    }
  }

  // 所有 Key 都失败
  throw new Error(
    `所有 ${validKeys.length} 个 Gemini API Key 均请求失败:\n${errors.join('\n')}`
  );
}