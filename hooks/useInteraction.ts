import { useCallback } from 'react';
import { GameStatus, Interaction, LocationExit, ActionLog, GameUpdate, Item } from '../meta/interface';
import { AudioService } from '../services';
import { generateId } from '../utils/uuid';

/**
 * 交互处理系统
 * 处理玩家与游戏世界的交互，包括物体交互和出口解锁
 */
interface UseInteractionProps {
  gameStatus: GameStatus;
  updateStatus: (updates: Partial<GameStatus>) => GameStatus;
  isDead: boolean;
  setLocalLogs: React.Dispatch<React.SetStateAction<ActionLog[]>>;
  upsertLocalSyncMessage: (
    moveTrail: { from: string; to: string }[],
    interactTrail: { object: string; action: string }[],
    newDelta: GameUpdate
  ) => void;
}

interface UseInteractionReturn {
  handleLocalInteraction: (objId: string, interaction: Interaction) => void;
  handleUnlockExit: (exit: LocationExit) => void;
}

/** 添加一组物品到 Item[]（按名称堆叠），每项数量 +1 */
function addItemsByName(source: Item[], names?: string[]): Item[] {
  if (!names?.length) return source;
  const next = source.map(it => ({ ...it }));
  names.forEach(name => {
    if (!name) return;
    const idx = next.findIndex(it => Object.keys(it).includes(name));
    if (idx !== -1) {
      const curr = Number(next[idx][name]) || 0;
      next[idx] = { [name]: curr + 1 };
    } else {
      next.push({ [name]: 1 });
    }
  });
  return next;
}

/** 从 Item[] 移除一组物品（按名称），每项数量 -1；归零则剔除 */
function removeItemsByName(source: Item[], names?: string[]): Item[] {
  if (!names?.length) return source;
  const next = source.map(it => ({ ...it }));
  names.forEach(name => {
    if (!name) return;
    const idx = next.findIndex(it => Object.keys(it).includes(name));
    if (idx === -1) return;
    const curr = Number(next[idx][name]) || 0;
    if (curr > 1) {
      next[idx] = { [name]: curr - 1 };
    } else {
      next.splice(idx, 1);
    }
  });
  return next;
}

/** 将效果集合合并：先移除再追加，使用 Set 保证去重 */
function mergeEffects(
  source: string[] | undefined,
  toAdd?: string[],
  toRemove?: string[]
): string[] {
  const removeSet = new Set(toRemove || []);
  const result = new Set((source || []).filter(e => !removeSet.has(e)));
  (toAdd || []).forEach(e => { if (e) result.add(e); });
  return Array.from(result);
}

export function UseInteraction(
  props: UseInteractionProps
): UseInteractionReturn {
  const { gameStatus, updateStatus, isDead, setLocalLogs, upsertLocalSyncMessage } = props;

  /**
   * 处理本地物体交互
   * 严格执行边界检查（死亡 / 次数耗尽 / 前置物品缺失 / 地点或交互体缺失），
   * 所有边界失败路径均通过浮动日志 + 失败音效反馈，且不产生副作用。
   */
  const handleLocalInteraction = useCallback(
    (objId: string, interaction: Interaction) => {
      if (isDead) return;

      const pushLog = (content: string, type: ActionLog['type']) => {
        setLocalLogs(prev => [...prev, { id: generateId(), timestamp: Date.now(), content, type }]);
      };

      // 0. 空安全：地点与交互体必须存在
      const currentLoc = gameStatus.worldMap[gameStatus.currentLocation];
      if (!currentLoc) {
        console.warn(`[Interaction] 当前地点不存在: ${gameStatus.currentLocation}`);
        return;
      }
      const interactables = currentLoc.interactables || [];
      const targetObj = interactables.find(i => i.id === objId);
      if (!targetObj) {
        pushLog(`目标物体已消失`, 'warning');
        AudioService.playCheckResult(false);
        return;
      }

      // 1. 边界：交互次数（undefined => 无限；0 => 已耗尽；负数 => 非法，视为耗尽）
      const times = interaction.times ?? Infinity;
      if (times <= 0) {
        pushLog(`该交互已不可用`, 'warning');
        AudioService.playCheckResult(false);
        return;
      }

      // 2. 边界：前置物品需求（按名称存在即可，不消耗）
      if (interaction.requiredItem) {
        const required = interaction.requiredItem;
        const hasItem = gameStatus.inventory.some(item => Object.keys(item).includes(required));
        if (!hasItem) {
          pushLog(`无法执行：缺少物品【${required}】`, 'warning');
          AudioService.playCheckResult(false);
          return;
        }
      }

      AudioService.playClick();

      // 3. 轨迹（保留近 5 条）
      const newInteractTrail = [
        ...(gameStatus.localInteractTrail || []),
        { object: targetObj.name, action: interaction.label }
      ].slice(-5);
      const curMoveTrail = gameStatus.localMoveTrail || [];

      // 4. 原子聚合 updates
      const updates: Partial<GameStatus> = { localInteractTrail: newInteractTrail };

      // HP（使用 maxHp 或 100 兜底，保证上限合法）
      const hpDelta = interaction.hpChange ?? 0;
      if (hpDelta !== 0) {
        const cap = gameStatus.maxHp > 0 ? gameStatus.maxHp : 100;
        updates.hp = Math.max(0, Math.min(cap, gameStatus.hp + hpDelta));
      }

      // 背包：先移除再添加（等价于 Delta 语义）
      let nextInventory = removeItemsByName(gameStatus.inventory || [], interaction.itemsToRemove);
      nextInventory = addItemsByName(nextInventory, interaction.itemsToAdd);
      updates.inventory = nextInventory;

      // 状态效果
      updates.statusEffects = mergeEffects(
        gameStatus.statusEffects,
        interaction.effectsToAdd,
        interaction.effectsToRemove
      );

      // 递减 times（仅对有限次的交互执行一次）
      const updatedInteractables = interactables.map(it => {
        if (it.id !== objId) return it;
        return {
          ...it,
          interactions: it.interactions.map(inter => {
            if (inter.label !== interaction.label) return inter;
            const currentTimes = inter.times ?? Infinity;
            if (currentTimes === Infinity) return inter;
            return { ...inter, times: Math.max(0, currentTimes - 1) };
          })
        };
      });

      updates.worldMap = {
        ...gameStatus.worldMap,
        [currentLoc.id]: { ...currentLoc, interactables: updatedInteractables }
      };

      updateStatus(updates);

      // 5. 构造 Delta 并 upsert 唯一系统消息（AI 重放对齐）
      const delta: GameUpdate = {
        hpChange: hpDelta || undefined,
        itemsToAdd: interaction.itemsToAdd?.length
          ? interaction.itemsToAdd.map(name => ({ [name]: 1 }))
          : undefined,
        itemsToRemove: interaction.itemsToRemove?.length
          ? interaction.itemsToRemove.map(name => ({ [name]: 1 }))
          : undefined,
        effectsToAdd: interaction.effectsToAdd?.length ? interaction.effectsToAdd : undefined,
        effectsToRemove: interaction.effectsToRemove?.length ? interaction.effectsToRemove : undefined,
        localInteractTrail: newInteractTrail,
      };
      upsertLocalSyncMessage(curMoveTrail, newInteractTrail, delta);

      // 6. 浮动日志（根据 HP 变化分级）
      const logType: ActionLog['type'] =
        hpDelta < 0 ? 'danger' :
          hpDelta > 0 ? 'success' :
            (interaction.itemsToAdd?.length ? 'success' : 'info');
      pushLog(interaction.response, logType);
      if (hpDelta < 0) AudioService.playCheckResult(false);
    },
    [gameStatus, updateStatus, isDead, setLocalLogs, upsertLocalSyncMessage]
  );

  /**
   * 处理出口解锁
   * 前置条件：当前地点存在 + unlock 契约有效 + 背包内持有钥匙
   * 任一条件不满足则静默失败（播放失败音效），不污染轨迹
   */
  const handleUnlockExit = useCallback(
    (exit: LocationExit) => {
      if (isDead) return;

      const pushLog = (content: string, type: ActionLog['type']) => {
        setLocalLogs(prev => [...prev, { id: generateId(), timestamp: Date.now(), content, type }]);
      };

      const currentLoc = gameStatus.worldMap[gameStatus.currentLocation];
      if (!currentLoc || !exit.unlock) {
        AudioService.playCheckResult(false);
        return;
      }

      const keyName = exit.unlock.key;
      const hasKey = gameStatus.inventory.some(item => Object.keys(item).includes(keyName));
      if (!hasKey) {
        pushLog(`无法解锁：缺少钥匙【${keyName}】`, 'warning');
        AudioService.playCheckResult(false);
        return;
      }

      AudioService.playClick();

      // 1. 交互轨迹（解锁视为一种交互）
      const newInteractTrail = [
        ...(gameStatus.localInteractTrail || []),
        { object: exit.target.name, action: '解锁' }
      ].slice(-5);
      const curMoveTrail = gameStatus.localMoveTrail || [];

      // 2. 精确锁定目标出口：direction + target.name 双重匹配
      const updatedExits = (currentLoc.exits || []).map(e => {
        if (e.direction === exit.direction && e.target.name === exit.target.name) {
          const { unlock: _drop, ...rest } = e;
          void _drop;
          return rest;
        }
        return e;
      });

      updateStatus({
        worldMap: {
          ...gameStatus.worldMap,
          [currentLoc.id]: { ...currentLoc, exits: updatedExits }
        },
        localInteractTrail: newInteractTrail
      });

      // 3. 构造精简 Delta 并 upsert 唯一系统消息
      const delta: GameUpdate = {
        exitsUpdate: [{ direction: exit.direction, unlock: null }],
        localInteractTrail: newInteractTrail,
      };
      upsertLocalSyncMessage(curMoveTrail, newInteractTrail, delta);

      // 4. 浮动日志 + 成功音效
      const logContent = exit.unlock.text || `你使用 ${keyName} 解锁了通道。`;
      pushLog(logContent, 'success');
      AudioService.playCheckResult(true);
    },
    [gameStatus, updateStatus, isDead, setLocalLogs, upsertLocalSyncMessage]
  );

  return {
    handleLocalInteraction,
    handleUnlockExit
  };
}
