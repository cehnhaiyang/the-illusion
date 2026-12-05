import { useState, useCallback } from 'react';
import { useConfig } from './useConfig';
import { useGameStateSync, INITIAL_STATUS } from './useGameStateSync';
import { useAsset } from './useAsset';
import { useAiGeneration } from './useAiGeneration';
import { useRender } from './useRender';
import { UseInteraction } from './useInteraction';
import { SaveData, Scenario, GameStatus, Message, LocationExit, ActionLog } from '../meta/interface';
import { Role } from '../meta/type';
import { AiService, AudioService } from '../services';
import { parseAiResponse } from '../utils/aiHelper';
import { generateId } from '../utils/uuid';
import { exportSaveAsZip, importSaveFromZip } from '../utils/saveManager';

/**
 * 统一 Hook 入口
 * 聚合所有业务 Hook 并作为跨 Hook 协调者
 */
export function useHooks() {
  // ==========================================
  // 子 Hooks 初始化
  // ==========================================
  const configHook = useConfig();
  const stateSyncHook = useGameStateSync();

  const assetHook = useAsset({
    gameStatus: stateSyncHook.gameStatus,
    updateStatus: stateSyncHook.updateStatus,
    setMessages: stateSyncHook.setMessages,
    getActiveImageKey: configHook.getActiveImageKey,
    getActive3DKey: configHook.getActive3DKey
  });

  const aiGenerationHook = useAiGeneration({
    updateStatus: stateSyncHook.updateStatus,
    generateCurrentLocationImage: assetHook.generateCurrentLocationImage,
    generateInteractableImage: assetHook.generateInteractableImage,
    generateInteractableModel: assetHook.generateInteractableModel
  });

  const [isLoading, setIsLoading] = useState(false);
  const [localLogs, setLocalLogs] = useState<ActionLog[]>([]);

  // ==========================================
  // 渲染相关
  // ==========================================
  const renderHook = useRender({
    hp: stateSyncHook.gameStatus.hp,
    hasStarted: stateSyncHook.hasStarted,
    worldMap: stateSyncHook.gameStatus.worldMap,
    initialSidebarWidth: 380
  });

  // ==========================================
  // 交互处理
  // ==========================================
  const interactionHook = UseInteraction({
    gameStatus: stateSyncHook.gameStatus,
    updateStatus: stateSyncHook.updateStatus,
    isDead: renderHook.isDead,
    setLocalLogs,
    upsertLocalSyncMessage: stateSyncHook.upsertLocalSyncMessage
  });

  // ==========================================
  // AI 交互核心逻辑
  // ==========================================

  /**
   * 核心流程：发送请求 -> 处理响应 -> 更新消息与状态
   */
  const processAiResponse = useCallback(async (
    history: Message[],
    currentStatus: GameStatus | null
  ) => {
    setIsLoading(true);

    try {
      const networkHistory = history.filter((msg: Message) => !msg.isError);
      const statusForAi = currentStatus || INITIAL_STATUS;

      if (!currentStatus) {
        console.log("[Engine] AI 从零生成世界状态（自定义剧本初始化）");
      }

      const rawResponse = await AiService.sendToTextModel(
        networkHistory,
        statusForAi,
        configHook.getActiveTextModel(),
        configHook.getActiveTextKeys(),
        configHook.settings.text.activeProvider
      );

      const parsed = parseAiResponse(rawResponse);
      const { payload } = await aiGenerationHook.handleAiParsingResult(parsed, statusForAi);

      const aiMsg: Message = {
        id: generateId(),
        role: Role.ASSISTANT,
        content: parsed.displayContent,
        thinking: parsed.thinkingContent,
        dice: parsed.diceResult,
        timestamp: Date.now(),
        statePayload: payload
      };

      AudioService.playMessageIncoming();
      stateSyncHook.addMessage(aiMsg);

      // 增量更新需要基于完整历史重构状态
      if (payload?.type === 'DELTA') {
        const nextState = stateSyncHook.reconstructState([...stateSyncHook.messages, aiMsg]);
        stateSyncHook.setGameStatus(nextState);
      }

    } catch (error: any) {
      console.error(`[Engine] 请求失败:`, error);
      aiGenerationHook.clearPendingMove();

      const errorMsg: Message = {
        id: generateId(),
        role: Role.SYSTEM,
        content: `系统异常: ${error?.message || '未知错误'}`,
        timestamp: Date.now(),
        isError: true,
      };
      stateSyncHook.addMessage(errorMsg);
      AudioService.playCheckResult(false);
    } finally {
      setIsLoading(false);
    }
  }, [
    configHook,
    aiGenerationHook,
    stateSyncHook
  ]);

  /** 发送用户消息并触发 AI 响应 */
  const sendMessage = useCallback(async (text: string) => {
    if (!stateSyncHook.hasStarted) {
      stateSyncHook.setHasStarted(true);
    }
    AudioService.init();

    const userMsg: Message = {
      id: generateId(),
      role: Role.USER,
      content: text,
      timestamp: Date.now()
    };
    stateSyncHook.addMessage(userMsg);

    const tempHistory = [...stateSyncHook.messages, userMsg];
    await processAiResponse(tempHistory, stateSyncHook.gameStatus);

  }, [
    stateSyncHook,
    processAiResponse
  ]);

  /**
   * 处理玩家移动
   * 缓存命中时直接切换地点（不调用 AI），缓存未命中时发送 AI 请求
   */
  const handleMove = useCallback(async (
    direction: string,
    exit?: LocationExit,
    onLocalLog?: (msg: string) => void,
    onLocalMove?: (fromName: string, toName: string, targetId: string) => void
  ) => {
    AudioService.playClick();

    const currentLoc = stateSyncHook.gameStatus.worldMap[stateSyncHook.gameStatus.currentLocation];

    // 缓存命中：目标地点已在 worldMap 中
    if (exit?.target.id && stateSyncHook.gameStatus.worldMap[exit.target.id]) {
      const targetLoc = stateSyncHook.gameStatus.worldMap[exit.target.id];
      const fromName = currentLoc?.name || "未知地点";
      console.log(`[Move] 缓存命中: ${targetLoc?.name} (${targetLoc?.id})`);

      stateSyncHook.updateStatus({ currentLocation: targetLoc.id });

      onLocalLog?.(`你穿过${direction}，回到了 ${targetLoc.name}。`);
      onLocalMove?.(fromName, targetLoc.name, targetLoc.id);
      return;
    }

    // 缓存未命中：记录待处理移动，发送 AI 请求
    aiGenerationHook.setPendingMove({
      fromId: stateSyncHook.gameStatus.currentLocation,
      viaExitDirection: direction,
      viaExitName: exit ? exit.target.name : ''
    });

    await sendMessage(`前往 ${direction}`);

  }, [
    stateSyncHook,
    aiGenerationHook,
    sendMessage
  ]);

  /** 重新生成最后一条 AI 响应 */
  const regenerateResponse = useCallback(async () => {
    if (stateSyncHook.messages.length === 0) return;

    const lastMsg = stateSyncHook.messages[stateSyncHook.messages.length - 1];

    if (lastMsg.role === Role.ASSISTANT || lastMsg.role === Role.SYSTEM) {
      const newHistory = stateSyncHook.messages.slice(0, -1);
      stateSyncHook.setMessages(newHistory);
      AudioService.playClick();

      const statusToRestore = stateSyncHook.reconstructState(newHistory);
      console.log("[Engine] 重新生成: 基于历史重构状态");
      stateSyncHook.setGameStatus(statusToRestore);

      await processAiResponse(newHistory, statusToRestore);
    }
  }, [
    stateSyncHook,
    processAiResponse
  ]);

  // ==========================================
  // 存档管理
  // ==========================================

  /** 应用资产补丁到世界地图 */
  const applyAssetPatches = useCallback((
    worldMap: Record<string, any>,
    assets: any[]
  ): Record<string, any> => {
    const updatedWorldMap = { ...worldMap };
    let hasPatched = false;

    assets.forEach(asset => {
      if (asset.type === 'location' && asset.assetType === '2d') {
        const loc = updatedWorldMap[asset.targetId];
        if (loc) {
          updatedWorldMap[asset.targetId] = { ...loc, imageUrl: asset.url };
          hasPatched = true;
        }
      } else if (asset.type === 'interactable') {
        for (const locId of Object.keys(updatedWorldMap)) {
          const loc = updatedWorldMap[locId];
          if (!loc.interactables) continue;

          const updatedInteractables = loc.interactables.map((obj: any) => {
            if (obj.id !== asset.targetId) return obj;
            hasPatched = true;
            return {
              ...obj,
              imageUrl: asset.assetType === '2d' ? asset.url : obj.imageUrl,
              modelUrl: asset.assetType === '3d' ? asset.url : obj.modelUrl
            };
          });
          updatedWorldMap[locId] = { ...loc, interactables: updatedInteractables };
        }
      }
    });

    return hasPatched ? updatedWorldMap : worldMap;
  }, []);

  /**
   * 加载存档数据
   * 执行 Event Sourcing 回放 + 资产补丁，恢复完整游戏状态
   */
  const loadSaveData = useCallback((data: SaveData, isCustomScenario: boolean = false) => {
    try {
      if (!data.history) {
        throw new Error("无效的存档格式: 缺少历史记录");
      }

      const baseState = data.initialState || INITIAL_STATUS;

      // 1. 设置剧本上下文和会话初始状态
      stateSyncHook.setScenarioId(data.scenarioId || 'custom');
      stateSyncHook.setSessionInitialState(baseState);

      // 2. 基于基准状态 + 历史记录重放出当前状态
      console.log("[Load] 执行 Event Replay...");
      let finalState = stateSyncHook.reconstructState(data.history, baseState);

      // 3. 加载历史消息
      stateSyncHook.setMessages(data.history);

      // 4. 应用资产补丁
      if (data.assets) {
        assetHook.setAssets(data.assets);
        finalState.worldMap = applyAssetPatches(finalState.worldMap, data.assets);
      }

      // 5. 应用最终状态
      stateSyncHook.setGameStatus(finalState);

      // 6. 更新启动状态（自定义剧本延迟到 AI 响应后）
      if (!isCustomScenario) {
        stateSyncHook.setHasStarted(true);
      }

      AudioService.playCheckResult(true);
    } catch (e) {
      console.error("导入存档失败", e);
      alert("存档文件损坏或格式不兼容");
      AudioService.playCheckResult(false);
    }
  }, [
    stateSyncHook,
    assetHook,
    applyAssetPatches
  ]);

  /** 开始游戏：将剧本视为内置存档进行加载 */
  const startGame = useCallback(async (scenario?: Scenario) => {
    AudioService.init();
    if (!scenario) {
      console.warn("[Game] 未提供剧本");
      return;
    }

    console.log(`[Game] 加载剧本: ${scenario.name}`);
    const isCustomScenario = !scenario.data.initialState;
    loadSaveData(scenario.data, isCustomScenario);

    // 如果存档最后一条是用户消息（如自定义启动），自动触发 AI 响应
    const lastMsg = scenario.data.history[scenario.data.history.length - 1];
    if (lastMsg && lastMsg.role === 'user') {
      if (isCustomScenario) {
        console.log("[Game] 自定义剧本初始化：AI 从零生成世界状态");
        await processAiResponse(scenario.data.history, null as any);
        stateSyncHook.setHasStarted(true);
      } else {
        const baseState = scenario.data.initialState;
        const currentStatus = stateSyncHook.reconstructState(scenario.data.history, baseState);
        await processAiResponse(scenario.data.history, currentStatus);
      }
    }
  }, [
    loadSaveData,
    processAiResponse,
    stateSyncHook
  ]);

  /** 生成存档数据快照 */
  const generateSaveData = useCallback((): SaveData => {
    const exportableMessages = stateSyncHook.messages.filter((m: Message) => !m.isError);

    return {
      scenarioId: stateSyncHook.currentScenarioId,
      initialState: stateSyncHook.sessionInitialState,
      history: exportableMessages,
      assets: assetHook.assets
    };
  }, [
    stateSyncHook.messages,
    stateSyncHook.currentScenarioId,
    stateSyncHook.sessionInitialState,
    assetHook.assets
  ]);

  const exportSave = useCallback(async () => {
    try {
      const saveData = generateSaveData();
      await exportSaveAsZip(saveData);
      AudioService.playCheckResult(true);
    } catch (e) {
      console.error("导出存档失败", e);
      alert("导出失败");
      AudioService.playCheckResult(false);
    }
  }, [generateSaveData]);

  const importSave = useCallback(async (file: File) => {
    try {
      const saveData = await importSaveFromZip(file);
      loadSaveData(saveData);
    } catch (e) {
      console.error("导入存档失败", e);
      alert("导入失败：存档文件损坏或格式不兼容");
      AudioService.playCheckResult(false);
    }
  }, [loadSaveData]);

  // ==========================================
  // 游戏控制
  // ==========================================

  /** 回退到指定消息，基于截断后的历史重构状态 */
  const rewindTo = useCallback((id: string) => {
    const index = stateSyncHook.messages.findIndex((m: Message) => m.id === id);
    if (index === -1) return;

    const rolledBackMessages = stateSyncHook.rollbackMessages(id);
    const restoredState = stateSyncHook.reconstructState(rolledBackMessages);
    stateSyncHook.setGameStatus(restoredState);
    AudioService.playClick();

    console.log(`[Rewind] 回退到消息 ${id}，状态已重构`);
  }, [
    stateSyncHook
  ]);

  /** 重置游戏：清空所有状态 */
  const resetGame = useCallback(() => {
    stateSyncHook.resetMessages();
    stateSyncHook.resetStatus();
    assetHook.clearAssets();
    configHook.resetSettings();
    AudioService.playClick();
  }, [
    stateSyncHook,
    assetHook,
    configHook
  ]);

  const editMessage = useCallback((id: string, newContent: string) => {
    stateSyncHook.editMessageContent(id, newContent);
  }, [stateSyncHook]);

  const deleteMessage = useCallback((id: string) => {
    stateSyncHook.removeMessage(id);
    AudioService.playClick();
  }, [stateSyncHook]);

  // ==========================================
  // 返回聚合接口
  // ==========================================

  return {
    // 配置
    ...configHook,

    // 状态与消息
    ...stateSyncHook,
    ...assetHook,

    // AI 生成
    ...aiGenerationHook,

    // 渲染
    ...renderHook,
    localLogs,
    setLocalLogs,

    // 交互
    ...interactionHook,

    // 引擎核心
    isLoading: isLoading || assetHook.isGenerating,
    sendMessage,
    handleMove,
    regenerateResponse,
    processAiResponse,

    // 游戏控制
    startGame,
    resetGame,
    rewindTo,

    // 存档管理
    generateSaveData,
    exportSave,
    importSave,
    loadSaveData,

    // 消息编辑
    editMessage,
    deleteMessage,

    // 设置（向后兼容）
    onUpdateSettings: configHook.updateSettings
  };
}
