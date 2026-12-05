import { GameStatus, DiceResult, GameUpdate, ParsedAiResponse } from '../meta/interface';

/**
 * 通用提取器：提取指定标签内的内容
 */
const extractTagContent = (text: string, tagName: string): string | null => {
  const regex = new RegExp(`<${tagName}(?:\\s+[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'gi');
  const matches = [...text.matchAll(regex)];

  if (matches.length === 0) return null;
  return matches.map(m => m[1].trim()).join('\n\n');
};

/**
 * 解析 AI 返回的原始文本
 * JSON 解析失败时不再尝试补全/清理/重试，直接将 AI 原始输出完整展示在会话栏中
 */
export const parseAiResponse = (rawResponse: string): ParsedAiResponse => {
  let displayContent = "";
  let thinkingContent: string | undefined = undefined;
  let diceResult: DiceResult | undefined = undefined;
  let newGameStatus: Partial<GameStatus> | null = null;
  let gameUpdate: GameUpdate | null = null;

  // 1. 提取 <think>
  const thinkRaw = extractTagContent(rawResponse, 'think') || extractTagContent(rawResponse, 'thinking');
  if (thinkRaw) thinkingContent = thinkRaw;

  // 2. 提取 <dice>
  const diceMatch = rawResponse.match(/<dice\s+reason="([^"]+)"\s+rolled="(\d+)"\s+threshold="(\d+)"\s+success="(true|false)"\s*\/?>/i);
  if (diceMatch) {
    diceResult = {
      reason: diceMatch[1],
      rolled: parseInt(diceMatch[2]),
      threshold: parseInt(diceMatch[3]),
      success: diceMatch[4] === 'true'
    };
  }

  // 3. 提取 <text>
  const textRaw = extractTagContent(rawResponse, 'text');
  if (textRaw) {
    displayContent = textRaw;
  } else {
    // 兜底：如果只有结构化数据没有文本，尝试清理标签显示剩余内容
    const hasStructure = rawResponse.includes('<gamestate>') || rawResponse.includes('<update>');
    if (!hasStructure && rawResponse.trim().length > 0) {
      displayContent = rawResponse.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
    }
  }

  // 4. 提取 <gamestate> (全量模式) — 直接解析，失败则将原始输出完整暴露
  const gamestateRaw = extractTagContent(rawResponse, 'gamestate');
  if (gamestateRaw) {
    try {
      newGameStatus = JSON.parse(gamestateRaw);
    } catch (e: any) {
      console.error(`[Parser] <gamestate> JSON 解析失败:`, e);
      console.error(`[Parser] 提取到的原始内容:`, gamestateRaw);
      displayContent = `[解析错误: <gamestate> JSON 无效]\n错误原因: ${e.message}\n\n--- 提取到的 JSON 片段 ---\n${gamestateRaw}\n\n--- AI 完整原始输出 ---\n${rawResponse}`;
    }
  }

  // 5. 提取 <update> (增量模式) — 直接解析，失败则将原始输出完整暴露
  const updateRaw = extractTagContent(rawResponse, 'update');
  if (updateRaw) {
    try {
      gameUpdate = JSON.parse(updateRaw);
    } catch (e: any) {
      console.error(`[Parser] <update> JSON 解析失败:`, e);
      console.error(`[Parser] 提取到的原始内容:`, updateRaw);
      displayContent = `[解析错误: <update> JSON 无效]\n错误原因: ${e.message}\n\n--- 提取到的 JSON 片段 ---\n${updateRaw}\n\n--- AI 完整原始输出 ---\n${rawResponse}`;
    }
  }

  // 兜底修正
  if (!displayContent && thinkingContent && !newGameStatus && !gameUpdate) {
    displayContent = `(思维流泄露): ${thinkingContent}`;
  }

  return {
    displayContent,
    thinkingContent,
    newGameStatus,
    gameUpdate,
    diceResult
  };
};
