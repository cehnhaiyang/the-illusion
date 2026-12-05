import { useState, useEffect, useCallback, useRef } from 'react';
import { GameStatus, LocationData, GameUpdate, Interactable, Message, Item } from '../meta/interface';
import { Role } from '../meta/type';
import { SCENARIOS } from '../constants/scenarios';
import { applyTheme, resetTheme } from '../utils/theme';
import { generateId } from '../utils/uuid';
import { STORAGE_KEY_MESSAGES, LOCAL_SYNC_MSG_ID } from '../constants/config';

/** 初始状态空对象，防止 UI 初始化崩溃 */
export const INITIAL_STATUS: GameStatus = {
  hp: 0,
  maxHp: 100,
  currentLocation: '',
  time: 'SYSTEM_BOOTING...',
  inventory: [],
  goal: 'AWAITING_INITIALIZATION...',
  statusEffects: [],
  stats: { str: 0, dex: 0, int: 0, cha: 0 },
  worldMap: {},
};

// ==========================================
// 纯函数 Reducers
// ==========================================

/**
 * 智能合并地点数据
 * 保留旧地点的关键状态（如已交互过的物体），但信任新生成的描述
 */
function mergeLocation(oldLoc: LocationData, newLoc: Partial<LocationData>): LocationData {
  let mergedInteractables: Interactable[] = [];

  if (newLoc.interactables) {
    mergedInteractables = newLoc.interactables.map(newItem => {
      const oldItem = oldLoc.interactables?.find(o => o.id === newItem.id);
      if (oldItem) {
        return { ...newItem, state: oldItem.state };
      }
      return newItem;
    });
  } else {
    mergedInteractables = oldLoc.interactables || [];
  }

  return {
    ...oldLoc,
    ...newLoc,
    items: newLoc.items !== undefined ? newLoc.items : (oldLoc.items || []),
    interactables: mergedInteractables,
    exits: newLoc.exits !== undefined ? newLoc.exits : (oldLoc.exits || []),
  } as LocationData;
}

/**
 * 应用全量更新 (Scene Switch / Full Sync)
 */
function applyFullUpdate(prev: GameStatus, updates: Partial<GameStatus>): GameStatus {
  const nextWorldMap = { ...prev.worldMap };

  if (updates.worldMap) {
    Object.assign(nextWorldMap, updates.worldMap);
  }

  const nextStatus: GameStatus = {
    ...prev,
    ...updates,
    hp: updates.hp !== undefined ? Math.max(0, updates.hp) : prev.hp,
    stats: updates.stats ? { ...prev.stats, ...updates.stats } : prev.stats,
    worldMap: nextWorldMap,
    currentLocation: typeof updates.currentLocation === 'string'
      ? updates.currentLocation
      : (updates.currentLocation as any)?.id || prev.currentLocation
  };

  if (updates.currentLocation && typeof updates.currentLocation === 'object') {
    const newLocRaw = updates.currentLocation as unknown as LocationData;
    const existingLoc = nextStatus.worldMap[newLocRaw.id];

    const finalNewLoc = existingLoc
      ? mergeLocation(existingLoc, newLocRaw)
      : newLocRaw;

    nextStatus.worldMap[finalNewLoc.id] = finalNewLoc;
    nextStatus.currentLocation = finalNewLoc.id;
  }

  return nextStatus;
}

/**
 * 纯函数：在 Item[] 上应用一组加/减操作，数值安全化，自动裁剪非正项
 * 既用于玩家背包，也用于地面物品
 */
function applyItemOps(
  source: Item[] | undefined,
  toAdd?: Item[],
  toRemove?: Item[]
): Item[] {
  const next: Item[] = (source || []).map(it => ({ ...it }));

  if (toRemove?.length) {
    toRemove.forEach(item => {
      const itemName = Object.keys(item)[0];
      if (!itemName) return;
      const removeCount = Number(item[itemName]) || 0;
      if (removeCount <= 0) return;
      const idx = next.findIndex(inv => Object.keys(inv).includes(itemName));
      if (idx === -1) return;
      const currentCount = Number(next[idx][itemName]) || 0;
      if (currentCount > removeCount) {
        next[idx] = { [itemName]: currentCount - removeCount };
      } else {
        next.splice(idx, 1);
      }
    });
  }

  if (toAdd?.length) {
    toAdd.forEach(item => {
      const itemName = Object.keys(item)[0];
      if (!itemName) return;
      const addCount = Number(item[itemName]) || 0;
      if (addCount <= 0) return;
      const idx = next.findIndex(inv => Object.keys(inv).includes(itemName));
      if (idx !== -1) {
        const currentCount = Number(next[idx][itemName]) || 0;
        next[idx] = { [itemName]: currentCount + addCount };
      } else {
        next.push({ [itemName]: addCount });
      }
    });
  }

  return next;
}

/**
 * 应用增量更新 (Delta / Partial Update)
 */
function applyDeltaUpdate(currentStatus: GameStatus, update: GameUpdate): GameStatus {
  const nextStatus: GameStatus = { ...currentStatus };
  const curLocRaw = nextStatus.worldMap[nextStatus.currentLocation];

  if (!curLocRaw?.id) {
    console.error("[DeltaUpdate] 无法定位当前地点数据", nextStatus.currentLocation);
    return nextStatus;
  }
  const curLoc: LocationData = { ...curLocRaw };

  // HP — 使用 maxHp 安全上限（若 maxHp 未初始化则回退为 100，避免钳位为 0）
  if (update.hpChange !== undefined && update.hpChange !== 0) {
    const cap = nextStatus.maxHp > 0 ? nextStatus.maxHp : 100;
    nextStatus.hp = Math.max(0, Math.min(cap, nextStatus.hp + update.hpChange));
  }

  // 背包
  nextStatus.inventory = applyItemOps(nextStatus.inventory, update.itemsToAdd, update.itemsToRemove);

  // 地面物品
  curLoc.items = applyItemOps(curLoc.items, update.locationItemsToAdd, update.locationItemsToRemove);

  // 状态效果
  let nextEffects = [...(nextStatus.statusEffects || [])];
  if (update.effectsToRemove?.length) {
    nextEffects = nextEffects.filter(ef => !update.effectsToRemove!.includes(ef));
  }
  if (update.effectsToAdd?.length) {
    const existing = new Set(nextEffects);
    update.effectsToAdd.forEach(ef => existing.add(ef));
    nextEffects = Array.from(existing);
  }
  nextStatus.statusEffects = nextEffects;

  // 简单字段
  if (update.goalUpdate) nextStatus.goal = update.goalUpdate;
  if (update.newTime) nextStatus.time = update.newTime;

  // 出口更新
  if (update.exitsUpdate?.length) {
    let nextExits = [...(curLoc.exits || [])];
    update.exitsUpdate.forEach(eu => {
      const idx = nextExits.findIndex(e => e.direction === eu.direction);
      if (idx >= 0) {
        const oldExit = nextExits[idx];
        const updatedExit = { ...oldExit };

        if (eu.target) {
          updatedExit.target = { ...oldExit.target, ...eu.target };
        }

        if (eu.unlock === null) {
          delete (updatedExit as any).unlock;
          nextExits[idx] = updatedExit;
        } else if (eu.unlock) {
          updatedExit.unlock = eu.unlock;
          nextExits[idx] = updatedExit;
        } else {
          nextExits[idx] = updatedExit;
        }
      }
    });
    curLoc.exits = nextExits;
  }

  nextStatus.worldMap = { ...nextStatus.worldMap, [curLoc.id]: curLoc };

  // 地点切换
  if (update.setCurrentLocationId && update.setCurrentLocationId !== curLoc.id) {
    if (nextStatus.worldMap[update.setCurrentLocationId]) {
      nextStatus.currentLocation = update.setCurrentLocationId;
      console.log(`[DeltaUpdate] 地点切换: ${update.setCurrentLocationId}`);
    } else {
      console.warn(`[DeltaUpdate] 目标地点 '${update.setCurrentLocationId}' 不在缓存中`);
    }
  }

  // 轨迹
  if (update.localMoveTrail) nextStatus.localMoveTrail = update.localMoveTrail;
  if (update.localInteractTrail) nextStatus.localInteractTrail = update.localInteractTrail;

  return nextStatus;
}

/**
 * 格式化本地轨迹为可读文本
 */
function formatLocalSyncContent(
  moveTrail: { from: string; to: string }[],
  interactTrail: { object: string; action: string }[]
): string {
  const parts: string[] = ['[本地状态概要]'];

  if (moveTrail.length > 0) {
    const moveStr = moveTrail.map(m => `从「${m.from}」去往「${m.to}」`).join('，');
    parts.push(`移动轨迹：${moveStr}`);
  }

  if (interactTrail.length > 0) {
    const interactStr = interactTrail
      .map(t => `与「${t.object}」进行了「${t.action}」交互`)
      .join('，');
    parts.push(`交互记录：${interactStr}`);
  }

  return parts.join('\n');
}

/**
 * 累积合并 Delta 载荷（用于事件溯源重放）
 * 补齐所有 GameUpdate 字段，避免 upsert 时丢失 locationItems/goal/newTime 等
 */
function mergeDelta(existing: GameUpdate | undefined, incoming: GameUpdate): GameUpdate {
  return {
    hpChange: (existing?.hpChange || 0) + (incoming.hpChange || 0),
    itemsToAdd: [...(existing?.itemsToAdd || []), ...(incoming.itemsToAdd || [])],
    itemsToRemove: [...(existing?.itemsToRemove || []), ...(incoming.itemsToRemove || [])],
    locationItemsToAdd: [...(existing?.locationItemsToAdd || []), ...(incoming.locationItemsToAdd || [])],
    locationItemsToRemove: [...(existing?.locationItemsToRemove || []), ...(incoming.locationItemsToRemove || [])],
    effectsToAdd: [...(existing?.effectsToAdd || []), ...(incoming.effectsToAdd || [])],
    effectsToRemove: [...(existing?.effectsToRemove || []), ...(incoming.effectsToRemove || [])],
    exitsUpdate: [...(existing?.exitsUpdate || []), ...(incoming.exitsUpdate || [])],
    goalUpdate: incoming.goalUpdate ?? existing?.goalUpdate,
    newTime: incoming.newTime ?? existing?.newTime,
    setCurrentLocationId: incoming.setCurrentLocationId ?? existing?.setCurrentLocationId,
    localMoveTrail: incoming.localMoveTrail ?? existing?.localMoveTrail,
    localInteractTrail: incoming.localInteractTrail ?? existing?.localInteractTrail,
  };
}

// ==========================================
// Hook 实现
// ==========================================

interface UseGameStateSyncReturn {
  // 游戏状态
  gameStatus: GameStatus;
  currentScenarioId: string;
  sessionInitialState: GameStatus;
  setGameStatus: (status: GameStatus) => void;
  setScenarioId: (id: string) => void;
  setSessionInitialState: (state: GameStatus) => void;
  updateStatus: (updates: Partial<GameStatus>) => GameStatus;
  resetStatus: () => void;
  reconstructState: (history: Message[], baseState?: GameStatus) => GameStatus;

  // 消息状态
  messages: Message[];
  hasStarted: boolean;
  addMessage: (msg: Message) => void;
  setMessages: (msgs: Message[] | ((prev: Message[]) => Message[])) => void;
  editMessageContent: (id: string, newContent: string) => void;
  removeMessage: (id: string) => void;
  rollbackMessages: (targetId: string) => Message[];
  resetMessages: () => void;
  getLastMessage: () => Message | undefined;
  setHasStarted: (started: boolean) => void;
  upsertLocalSyncMessage: (
    moveTrail: { from: string; to: string }[],
    interactTrail: { object: string; action: string }[],
    newDelta: GameUpdate
  ) => void;
}

export function useGameStateSync(): UseGameStateSyncReturn {
  // ==========================================
  // 游戏状态
  // ==========================================
  const [gameStatus, setStatus] = useState<GameStatus>(INITIAL_STATUS);
  const [currentScenarioId, setCurrentScenarioId] = useState<string>("");
  const [sessionInitialState, setSessionInitialState] = useState<GameStatus>(INITIAL_STATUS);
  const scenarioIdRef = useRef<string>("");

  // ==========================================
  // 消息状态
  // ==========================================
  const [messages, setMsgs] = useState<Message[]>([]);
  const [hasStarted, setStarted] = useState(false);
  const isInitialized = useRef(false);

  // ==========================================
  // 初始化与持久化
  // ==========================================

  // 主题色监听
  useEffect(() => {
    if (gameStatus.theme?.primaryColor) {
      applyTheme(gameStatus.theme.primaryColor);
    } else {
      resetTheme();
    }
  }, [gameStatus.theme]);

  // 游戏状态缓存
  useEffect(() => {
    try {
      localStorage.setItem('illusion_status_cache', JSON.stringify(gameStatus));
    } catch {
      console.warn("[GameStateSync] 缓存写入失败");
    }
  }, [gameStatus]);

  // 消息持久化
  useEffect(() => {
    if (!isInitialized.current) return;
    if (messages.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages));
      } catch (e) {
        console.warn("[GameStateSync] 存储空间不足，消息保存失败", e);
      }
    } else {
      localStorage.removeItem(STORAGE_KEY_MESSAGES);
    }
  }, [messages]);

  // 初始化加载
  useEffect(() => {
    if (isInitialized.current) return;
    isInitialized.current = true;

    try {
      // 加载游戏状态
      const cachedStatus = localStorage.getItem('illusion_status_cache');
      if (cachedStatus) {
        const parsed = JSON.parse(cachedStatus);
        if (parsed?.currentLocation) {
          setStatus(prev => ({ ...prev, ...parsed }));
        }
      }

      // 加载剧本 ID
      const cachedScenarioId = localStorage.getItem('illusion_scenario_id');
      if (cachedScenarioId) {
        setCurrentScenarioId(cachedScenarioId);
        scenarioIdRef.current = cachedScenarioId;
      }

      // 加载消息
      const savedMessages = localStorage.getItem(STORAGE_KEY_MESSAGES);
      if (savedMessages) {
        const parsed = JSON.parse(savedMessages);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMsgs(parsed);
          setStarted(false);
        }
      }
    } catch (e) {
      console.error("[GameStateSync] 缓存加载失败", e);
    }
  }, []);

  // ==========================================
  // 游戏状态方法
  // ==========================================

  const setGameStatus = useCallback((status: GameStatus) => {
    setStatus(status);
  }, []);

  const setScenarioId = useCallback((id: string) => {
    setCurrentScenarioId(id);
    scenarioIdRef.current = id;
    localStorage.setItem('illusion_scenario_id', id);
  }, []);

  /**
   * 原子更新：基于最新 prev 计算 nextState（即便在 StrictMode / 并发模式下，
   * reducer 也会以最终承诺的 prev 为基准执行），返回值用于需要同步拿到新状态的调用方。
   */
  const updateStatus = useCallback((updates: Partial<GameStatus>): GameStatus => {
    let nextState!: GameStatus;
    setStatus(prev => {
      nextState = applyFullUpdate(prev, updates);
      return nextState;
    });
    return nextState;
  }, []);

  const resetStatus = useCallback(() => {
    setStatus(INITIAL_STATUS);
    setSessionInitialState(INITIAL_STATUS);
    setCurrentScenarioId("");
    scenarioIdRef.current = "";
    localStorage.removeItem('illusion_status_cache');
    localStorage.removeItem('illusion_scenario_id');
  }, []);

  /**
   * 状态重构引擎 (Event Sourcing Core)
   * 基于 baseState（或当前剧本的 initialState，再或 INITIAL_STATUS 作为最终兜底）
   * 按时序重放所有 statePayload，返回稳定的最终 GameStatus 快照。
   */
  const reconstructState = useCallback((history: Message[], baseState?: GameStatus): GameStatus => {
    // 解析起点状态，优先级：显式 baseState > 当前剧本 initialState > INITIAL_STATUS
    let seed: GameStatus;
    if (baseState) {
      seed = baseState;
      console.log(`[EventSourcing] 从提供的基准状态重放`);
    } else {
      const activeScenarioId = scenarioIdRef.current;
      const activeScenario = SCENARIOS.find(s => s.id === activeScenarioId);
      seed = activeScenario?.data.initialState ?? INITIAL_STATUS;
      console.log(`[EventSourcing] 从剧本默认状态重放: ${activeScenarioId || '(none)'}`);
    }

    // 深克隆隔离，防止重放过程污染种子状态
    let currentState: GameStatus = JSON.parse(JSON.stringify(seed));

    console.log(`[EventSourcing] 处理 ${history.length} 条事件...`);

    for (const msg of history) {
      if (!msg?.statePayload) continue;
      const { type, data } = msg.statePayload;
      if (!data) continue;

      try {
        switch (type) {
          case 'FULL':
          case 'MANUAL':
            currentState = applyFullUpdate(currentState, data as Partial<GameStatus>);
            break;
          case 'DELTA':
            currentState = applyDeltaUpdate(currentState, data as GameUpdate);
            break;
        }
      } catch (e) {
        console.error(`[ReplayError] 消息 ${msg.id} 重放失败，已跳过`, e);
      }
    }
    return currentState;
  }, []);

  // ==========================================
  // 消息方法
  // ==========================================

  const addMessage = useCallback((msg: Message) => {
    const safeMsg = { ...msg, id: msg.id || generateId() };
    setMsgs(prev => {
      if (prev.length > 0 && prev[prev.length - 1].id === safeMsg.id) {
        return prev;
      }
      return [...prev, safeMsg];
    });
  }, []);

  const setMessages = useCallback((msgs: Message[] | ((prev: Message[]) => Message[])) => {
    setMsgs(msgs);
  }, []);

  const editMessageContent = useCallback((id: string, newContent: string) => {
    setMsgs(prev => prev.map(msg =>
      msg.id === id ? { ...msg, content: newContent } : msg
    ));
  }, []);

  const removeMessage = useCallback((id: string) => {
    setMsgs(prev => prev.filter(msg => msg.id !== id));
  }, []);

  const rollbackMessages = useCallback((targetId: string): Message[] => {
    let rolledBackHistory: Message[] = [];

    setMsgs(prev => {
      const index = prev.findIndex(m => m.id === targetId);
      if (index === -1) {
        rolledBackHistory = prev;
        return prev;
      }
      rolledBackHistory = prev.slice(0, index + 1);
      return rolledBackHistory;
    });

    return rolledBackHistory;
  }, []);

  const resetMessages = useCallback(() => {
    setMsgs([]);
    setStarted(false);
    localStorage.removeItem(STORAGE_KEY_MESSAGES);
  }, []);

  const setHasStarted = useCallback((started: boolean) => {
    setStarted(started);
  }, []);

  const getLastMessage = useCallback(() => {
    return messages.length > 0 ? messages[messages.length - 1] : undefined;
  }, [messages]);

  /**
   * Upsert 唯一的本地同步系统消息
   */
  const upsertLocalSyncMessage = useCallback(
    (
      moveTrail: { from: string; to: string }[],
      interactTrail: { object: string; action: string }[],
      newDelta: GameUpdate
    ) => {
      const content = formatLocalSyncContent(moveTrail, interactTrail);

      setMsgs((prev: Message[]) => {
        const existingIdx = prev.findIndex(m => m.id === LOCAL_SYNC_MSG_ID);

        if (existingIdx >= 0) {
          const existing = prev[existingIdx];
          const existingDelta = existing.statePayload?.data as GameUpdate | undefined;
          const mergedDelta = mergeDelta(existingDelta, newDelta);

          const updated = [...prev];
          updated[existingIdx] = {
            ...existing,
            content,
            timestamp: Date.now(),
            statePayload: { type: 'DELTA', data: mergedDelta }
          };
          return updated;
        } else {
          const newMsg: Message = {
            id: LOCAL_SYNC_MSG_ID,
            role: Role.SYSTEM,
            content,
            timestamp: Date.now(),
            statePayload: { type: 'DELTA', data: newDelta }
          };
          return [...prev, newMsg];
        }
      });
    },
    []
  );

  // ==========================================
  // 返回接口
  // ==========================================

  return {
    // 游戏状态
    gameStatus,
    currentScenarioId,
    sessionInitialState,
    setGameStatus,
    setScenarioId,
    setSessionInitialState,
    updateStatus,
    resetStatus,
    reconstructState,

    // 消息状态
    messages,
    hasStarted,
    addMessage,
    setMessages,
    editMessageContent,
    removeMessage,
    rollbackMessages,
    resetMessages,
    getLastMessage,
    setHasStarted,
    upsertLocalSyncMessage
  };
}
