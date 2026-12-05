import { useState, useEffect, useCallback, useRef } from 'react';
import { AssetRecord, GameStatus, Message } from '../meta/interface';
import { AiService, AudioService } from '../services';
import { generateId } from '../utils/uuid';
import { STORAGE_KEY_ASSETS } from '../constants/config';

interface UseAssetProps {
  gameStatus: GameStatus;
  updateStatus: (updates: Partial<GameStatus>) => void;
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  getActiveImageKey: () => string;
  getActive3DKey: () => string;
}

interface UseAssetReturn {
  // 资产管理
  assets: AssetRecord[];
  addAsset: (asset: Omit<AssetRecord, 'id' | 'timestamp'>) => void;
  getAssetsByTarget: (targetId: string, assetType?: '2d' | '3d') => AssetRecord[];
  clearAssets: () => void;
  setAssets: (newAssets: AssetRecord[]) => void;

  // 资产生成
  isGenerating: boolean;
  generateImageForMessage: (messageId: string, prompt: string) => Promise<void>;
  generateCurrentLocationImage: () => Promise<void>;
  generateInteractableImage: (interactableId: string) => Promise<void>;
  generateInteractableModel: (interactableId: string) => Promise<void>;
}

export function useAsset({
  gameStatus,
  updateStatus,
  setMessages,
  getActiveImageKey,
  getActive3DKey
}: UseAssetProps): UseAssetReturn {

  // ==========================================
  // 资产管理状态
  // ==========================================

  const [assets, setAssetsState] = useState<AssetRecord[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const isInitialized = useRef(false);

  // 初始化：从 LocalStorage 恢复资产记录
  useEffect(() => {
    if (isInitialized.current) return;
    isInitialized.current = true;

    try {
      const savedAssets = localStorage.getItem(STORAGE_KEY_ASSETS);
      if (savedAssets) {
        const parsed = JSON.parse(savedAssets);
        if (Array.isArray(parsed)) {
          setAssetsState(parsed);
        }
      }
    } catch (e) {
      console.error("[Asset] 资产记录读取失败", e);
    }
  }, []);

  // 持久化：资产变更时自动保存
  useEffect(() => {
    if (!isInitialized.current) return;
    if (assets.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEY_ASSETS, JSON.stringify(assets));
      } catch (e) {
        console.warn("[Asset] 存储空间不足，资产保存失败", e);
      }
    } else {
      localStorage.removeItem(STORAGE_KEY_ASSETS);
    }
  }, [assets]);

  // ==========================================
  // 资产管理方法
  // ==========================================

  const addAsset = useCallback((asset: Omit<AssetRecord, 'id' | 'timestamp'>) => {
    const newAsset: AssetRecord = {
      ...asset,
      id: generateId(),
      timestamp: Date.now()
    };
    setAssetsState(prev => [...prev, newAsset]);
  }, []);

  const getAssetsByTarget = useCallback((targetId: string, assetType?: '2d' | '3d') => {
    return assets.filter(asset => {
      const matchesTarget = asset.targetId === targetId;
      const matchesType = assetType ? asset.assetType === assetType : true;
      return matchesTarget && matchesType;
    });
  }, [assets]);

  const clearAssets = useCallback(() => {
    setAssetsState([]);
    localStorage.removeItem(STORAGE_KEY_ASSETS);
  }, []);

  const setAssets = useCallback((newAssets: AssetRecord[]) => {
    setAssetsState(newAssets);
  }, []);

  // ==========================================
  // 资产生成方法
  // ==========================================

  /** 为指定消息生成图片 */
  const generateImageForMessage = useCallback(async (messageId: string, prompt: string) => {
    try {
      setIsGenerating(true);
      const imageUrl = await AiService.generateImage(prompt, getActiveImageKey());
      setMessages(prev => prev.map(msg =>
        msg.id === messageId ? { ...msg, imageUrl, imagePrompt: prompt } : msg
      ));
    } catch (e) {
      console.error("[Asset] 手动生成图片失败:", e);
      throw e;
    } finally {
      setIsGenerating(false);
    }
  }, [setMessages, getActiveImageKey]);

  /** 生成当前地点的视觉图像 */
  const generateCurrentLocationImage = useCallback(async () => {
    const currentLoc = gameStatus.worldMap[gameStatus.currentLocation];
    const prompt = currentLoc?.visualPrompt;

    if (!prompt) {
      console.warn("[Asset] 当前地点没有 visualPrompt");
      return;
    }

    setIsGenerating(true);
    AudioService.playClick();

    try {
      const imageUrl = await AiService.generateImage(prompt, getActiveImageKey());
      const updatedLocation = { ...currentLoc, imageUrl };

      addAsset({
        type: 'location',
        targetId: currentLoc.id,
        assetType: '2d',
        url: imageUrl,
        prompt
      });

      updateStatus({
        worldMap: { [updatedLocation.id]: updatedLocation }
      });

      AudioService.playCheckResult(true);

    } catch (e: any) {
      console.error("[Asset] 具象化当前场景失败", e);
      AudioService.playCheckResult(false);
      alert(`视觉渲染失败: ${e.message}`);
    } finally {
      setIsGenerating(false);
    }
  }, [gameStatus.currentLocation, addAsset, updateStatus, getActiveImageKey]);

  /** 生成交互物体的 2D 图像 */
  const generateInteractableImage = useCallback(async (interactableId: string) => {
    const currentLoc = gameStatus.worldMap[gameStatus.currentLocation];
    const interactable = currentLoc.interactables?.find(i => i.id === interactableId);

    if (!interactable?.imagePrompt) {
      console.warn("[Asset] 物体不存在或缺少 imagePrompt");
      return;
    }

    AudioService.playClick();

    try {
      const imageUrl = await AiService.generateImage(interactable.imagePrompt, getActiveImageKey());

      const newInteractables = currentLoc.interactables.map(i =>
        i.id === interactableId ? { ...i, imageUrl } : i
      );
      const updatedLocation = { ...currentLoc, interactables: newInteractables };

      addAsset({
        type: 'interactable',
        targetId: interactableId,
        assetType: '2d',
        url: imageUrl,
        prompt: interactable.imagePrompt
      });

      updateStatus({
        worldMap: { [updatedLocation.id]: updatedLocation }
      });

      AudioService.playCheckResult(true);
    } catch (e) {
      console.error("[Asset] 生成物体图像失败", e);
      AudioService.playCheckResult(false);
      throw e;
    }
  }, [gameStatus.currentLocation, updateStatus, addAsset, getActiveImageKey]);

  /** 生成交互物体的 3D 模型 (Tripo) */
  const generateInteractableModel = useCallback(async (interactableId: string) => {
    const currentLoc = gameStatus.worldMap[gameStatus.currentLocation];
    const interactable = currentLoc.interactables?.find(i => i.id === interactableId);

    if (!interactable?.modelPrompt) {
      console.warn("[Asset] 物体不存在或缺少 modelPrompt");
      return;
    }

    const apiKey = getActive3DKey();
    if (!apiKey) {
      alert("请在设置中配置 Tripo API Key 以启用3D生成");
      return;
    }

    AudioService.playClick();

    try {
      const modelUrl = await AiService.generate3DModel(interactable.modelPrompt, apiKey);

      const newInteractables = currentLoc.interactables.map(i =>
        i.id === interactableId ? { ...i, modelUrl } : i
      );
      const updatedLocation = { ...currentLoc, interactables: newInteractables };

      addAsset({
        type: 'interactable',
        targetId: interactableId,
        assetType: '3d',
        url: modelUrl,
        prompt: interactable.modelPrompt
      });

      updateStatus({
        worldMap: { [updatedLocation.id]: updatedLocation }
      });
      AudioService.playCheckResult(true);

    } catch (e) {
      console.error("[Asset] 生成3D模型失败", e);
      AudioService.playCheckResult(false);
      throw e;
    }
  }, [gameStatus.currentLocation, updateStatus, addAsset, getActive3DKey]);

  // ==========================================
  // 返回接口
  // ==========================================

  return {
    // 资产管理
    assets,
    addAsset,
    getAssetsByTarget,
    clearAssets,
    setAssets,

    // 资产生成
    isGenerating,
    generateImageForMessage,
    generateCurrentLocationImage,
    generateInteractableImage,
    generateInteractableModel
  };
}
