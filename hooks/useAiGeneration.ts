import { useState, useCallback, useRef } from 'react';
import { GameStatus, LocationData, LocationExit, StatePayload, ParsedAiResponse } from '../meta/interface';
import { areDirectionsOpposite, PendingMove } from '../utils/topology';
import { AudioService } from '../services';

interface UseAiGenerationProps {
  updateStatus: (updates: Partial<GameStatus>) => void;
  generateCurrentLocationImage: () => Promise<void>;
  generateInteractableImage: (id: string) => Promise<void>;
  generateInteractableModel: (id: string) => Promise<void>;
}

interface UseAiGenerationReturn {
  // AI 处理
  handleAiParsingResult: (parsed: ParsedAiResponse, currentStatus: GameStatus) => Promise<{ payload: StatePayload | undefined }>;
  setPendingMove: (move: PendingMove | null) => void;
  getPendingMove: () => PendingMove | null;
  clearPendingMove: () => void;

  // 生成状态
  isGeneratingLocationImg: boolean;
  generatingImgIds: Set<string>;
  generating3DIds: Set<string>;
  handleGenerateLocationImage: () => Promise<void>;
  handleGenerateInteractableImg: (id: string) => Promise<void>;
  handleGenerateInteractable3D: (id: string) => Promise<void>;
}

export function useAiGeneration({
  updateStatus,
  generateCurrentLocationImage,
  generateInteractableImage,
  generateInteractableModel
}: UseAiGenerationProps): UseAiGenerationReturn {

  // ==========================================
  // AI 处理状态
  // ==========================================
  const pendingMoveRef = useRef<PendingMove | null>(null);

  // ==========================================
  // 生成状态
  // ==========================================
  const [isGeneratingLocationImg, setIsGeneratingLocationImg] = useState(false);
  const [generatingImgIds, setGeneratingImgIds] = useState<Set<string>>(new Set());
  const [generating3DIds, setGenerating3DIds] = useState<Set<string>>(new Set());

  // ==========================================
  // AI 处理方法
  // ==========================================

  /**
   * 处理 AI 解析后的数据
   * 负责拓扑自动连接、状态更新、构造 Payload
   * - FULL 路径：结构化深拷贝 newLoc / sourceLoc，拓扑连接始终通过不可变方式构造，
   *   避免污染 parsed 与 currentStatus 的引用
   * - DELTA 路径：透传 payload（由外层基于完整历史重构状态）
   * - pendingMove 在 finally 中统一清理，避免异常路径上残留导致下次错误关联
   */
  const handleAiParsingResult = useCallback(async (
    parsed: ParsedAiResponse,
    currentStatus: GameStatus
  ) => {
    // 音效反馈
    if (parsed.diceResult) {
      const success = parsed.diceResult.success;
      setTimeout(() => AudioService.playCheckResult(success), 800);
    }

    let payload: StatePayload | undefined = undefined;

    try {
      if (parsed.newGameStatus) {
        // ============ 全量更新（场景切换 / 初始化） ============
        const { worldMap, ...rest } = parsed.newGameStatus as Partial<GameStatus> & {
          worldMap?: Record<string, LocationData>;
        };
        // 不可变副本，用于后续写入
        const cleanUpdates: Partial<GameStatus> & { worldMap?: Record<string, LocationData> } = { ...rest };

        // 解析 newLocId / newLoc（允许 currentLocation 为字符串或完整对象）
        const rawCurLoc = cleanUpdates.currentLocation as unknown;
        const newLocId = typeof rawCurLoc === 'string'
          ? rawCurLoc
          : (rawCurLoc as LocationData | undefined)?.id;

        const newLocSource: LocationData | undefined = typeof rawCurLoc === 'object' && rawCurLoc
          ? (rawCurLoc as LocationData)
          : (worldMap?.[newLocId || ''] || cleanUpdates.worldMap?.[newLocId || '']);

        const pendingMove = pendingMoveRef.current;

        // 拓扑自动连接：新地点与来源地点之间建立双向链接
        if (pendingMove && newLocId && newLocId !== pendingMove.fromId && newLocSource) {
          const { fromId, viaExitDirection, viaExitName } = pendingMove;

          // 反向连接：新地点回指来源（只命中首个反义方向）
          let backwardFound = false;
          const nextNewExits: LocationExit[] = (newLocSource.exits || []).map(e => {
            if (backwardFound) return e;
            if (areDirectionsOpposite(viaExitDirection, e.direction)) {
              backwardFound = true;
              console.log(`[Topology] 反向连接 '${e.direction}' -> '${fromId}'`);
              return { ...e, target: { ...e.target, id: fromId } };
            }
            return e;
          });
          const nextNewLoc: LocationData = { ...newLocSource, exits: nextNewExits };

          // 正向连接：来源地点指向新地点
          const sourceLoc = currentStatus.worldMap[fromId];
          const patchMap: Record<string, LocationData> = { ...(cleanUpdates.worldMap || {}) };
          patchMap[newLocId] = nextNewLoc;

          if (sourceLoc) {
            const nextSourceExits = (sourceLoc.exits || []).map(e => {
              const matched = e.direction === viaExitDirection
                || (viaExitName && e.target.name === viaExitName);
              if (matched) {
                console.log(`[Topology] 正向连接 '${fromId}' -> '${newLocId}' via '${e.direction}'`);
                return { ...e, target: { ...e.target, id: newLocId } };
              }
              return e;
            });
            patchMap[fromId] = { ...sourceLoc, exits: nextSourceExits };
          } else {
            console.warn(`[Topology] 来源地点 '${fromId}' 已脱离缓存，跳过正向连接`);
          }

          cleanUpdates.worldMap = patchMap;
        } else if (!pendingMove && worldMap) {
          // 初始化（无移动）：确保 worldMap 被包含
          cleanUpdates.worldMap = worldMap;
          console.log("[AiGeneration] 初始化：包含 AI 生成的 worldMap", Object.keys(worldMap));
        } else if (worldMap && !cleanUpdates.worldMap) {
          // 其他路径的 worldMap 透传（fromId==newLocId / 缺 newLoc 等）
          cleanUpdates.worldMap = worldMap;
        }

        payload = { type: 'FULL', data: cleanUpdates };
        updateStatus(cleanUpdates);

      } else if (parsed.gameUpdate) {
        // ============ 增量更新 ============
        // 注意：不在此处直接 updateStatus；外层 processAiResponse 会基于完整历史 reconstructState，
        // 以确保 DELTA 与 AI 叙事的 HP/Items 口径强一致。
        payload = { type: 'DELTA', data: parsed.gameUpdate };
      }
    } catch (e) {
      console.error('[AiGeneration] 解析结果处理异常', e);
      payload = undefined;
    } finally {
      // 无论成败，均清理 pendingMove，避免后续错误关联
      pendingMoveRef.current = null;
    }

    return { payload };
  }, [updateStatus]);

  const setPendingMove = useCallback((move: PendingMove | null) => {
    pendingMoveRef.current = move;
  }, []);

  const getPendingMove = useCallback(() => pendingMoveRef.current, []);

  const clearPendingMove = useCallback(() => {
    pendingMoveRef.current = null;
  }, []);

  // ==========================================
  // 生成方法
  // ==========================================

  /**
   * 包装地点图像生成：异常透传给调用方（UI 负责展示），状态 flag 保证 finally 复位
   */
  const handleGenerateLocationImage = useCallback(async () => {
    setIsGeneratingLocationImg(true);
    try {
      await generateCurrentLocationImage();
    } catch (e: any) {
      const msg = e?.message || e?.toString() || '未知错误';
      console.error('[AiGeneration] 地点图像生成失败', e);
      throw new Error(`地点图像生成失败: ${msg}`);
    } finally {
      setIsGeneratingLocationImg(false);
    }
  }, [generateCurrentLocationImage]);

  /**
   * 包装物体图像生成：异常包装 + 状态集合精确回收
   */
  const handleGenerateInteractableImg = useCallback(async (id: string) => {
    setGeneratingImgIds(prev => new Set(prev).add(id));
    try {
      await generateInteractableImage(id);
    } catch (e: any) {
      const msg = e?.message || e?.toString() || '未知错误';
      console.error(`[AiGeneration] 物体图像生成失败: ${id}`, e);
      throw new Error(`图像生成失败: ${msg}`);
    } finally {
      setGeneratingImgIds(prev => {
        if (!prev.has(id)) return prev;
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }, [generateInteractableImage]);

  /**
   * 包装物体 3D 模型生成：异常包装 + 状态集合精确回收
   */
  const handleGenerateInteractable3D = useCallback(async (id: string) => {
    setGenerating3DIds(prev => new Set(prev).add(id));
    try {
      await generateInteractableModel(id);
    } catch (e: any) {
      const msg = e?.message || e?.toString() || '未知错误';
      console.error(`[AiGeneration] 3D 生成失败: ${id}`, e);
      throw new Error(`3D 生成失败: ${msg}`);
    } finally {
      setGenerating3DIds(prev => {
        if (!prev.has(id)) return prev;
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }, [generateInteractableModel]);

  // ==========================================
  // 返回接口
  // ==========================================

  return {
    // AI 处理
    handleAiParsingResult,
    setPendingMove,
    getPendingMove,
    clearPendingMove,

    // 生成状态
    isGeneratingLocationImg,
    generatingImgIds,
    generating3DIds,
    handleGenerateLocationImage,
    handleGenerateInteractableImg,
    handleGenerateInteractable3D
  };
}
