import { useState, useEffect, useRef, useCallback } from 'react';
import { AudioService } from '../services';
import { AppSettings, ProviderConfig } from '../meta/interface';
import { STORAGE_KEY_SETTINGS, DEFAULT_SETTINGS } from '../constants/config';

interface UseConfigReturn {
  settings: AppSettings;
  updateSettings: (newSettings: AppSettings) => void;
  updateProviderConfig: (modality: 'text' | 'image' | 'threeD', provider: string, config: Partial<ProviderConfig>) => void;
  isSettingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
  toggleMute: () => void;
  setVolume: (val: number) => void;
  setBrightness: (val: number) => void;
  resetSettings: () => void;
  // API 配置访问器
  getActiveTextProvider: () => string;
  getActiveTextKeys: () => string[];
  getActiveTextModel: () => string;
  getActiveTextEndpoint: () => string;
  getActiveImageKey: () => string;
  getActive3DKey: () => string;
}

function isProviderConfig(item: unknown): item is ProviderConfig {
  return (
    typeof item === 'object' &&
    item !== null &&
    typeof (item as ProviderConfig).name === 'string' &&
    Array.isArray((item as ProviderConfig).apiKey) &&
    Array.isArray((item as ProviderConfig).model)
  );
}

function mergeProviderList(defaults: ProviderConfig[], saved: unknown): ProviderConfig[] {
  if (!Array.isArray(saved)) return defaults;
  const validSaved = saved.filter(isProviderConfig);
  if (validSaved.length === 0) return defaults;

  const existingNames = new Set(validSaved.map(p => p.name));
  const missingDefaults = defaults.filter(p => !existingNames.has(p.name));
  return [...validSaved, ...missingDefaults];
}

export function useConfig(): UseConfigReturn {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const isInitialized = useRef(false);

  // ==========================================
  // 初始化与持久化
  // ==========================================

  // 初始化：从 LocalStorage 恢复配置
  useEffect(() => {
    if (isInitialized.current) return;
    isInitialized.current = true;

    try {
      const savedSettings = localStorage.getItem(STORAGE_KEY_SETTINGS);
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        // 深度合并保证新增字段与默认模型/供应商不丢失
        const merged: AppSettings = {
          ...DEFAULT_SETTINGS,
          ...parsed,
          text: mergeProviderList(DEFAULT_SETTINGS.text, parsed.text),
          image: {
            ...DEFAULT_SETTINGS.image,
            ...(parsed.image && typeof parsed.image === 'object' ? parsed.image : {}),
            providers: mergeProviderList(DEFAULT_SETTINGS.image.providers, parsed.image?.providers)
          },
          threeD: mergeProviderList(DEFAULT_SETTINGS.threeD, parsed.threeD)
        };

        setSettings(merged);
        AudioService.setMute(merged.isMuted);
        AudioService.setVolume(merged.volume);

        // 同步初始化代理
        // @ts-ignore
        if (window.electronAPI && window.electronAPI.setProxy) {
          // @ts-ignore
          window.electronAPI.setProxy(merged.proxyEndpoint);
        }
      }
    } catch (e) {
      console.error("[Config] 配置读取失败", e);
    }
  }, []);

  // ==========================================
  // 配置管理方法
  // ==========================================

  const updateSettings = useCallback((newSettings: AppSettings) => {
    setSettings(newSettings);
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(newSettings));
      // 同步新保存的代理
      // @ts-ignore
      if (window.electronAPI && window.electronAPI.setProxy) {
        // @ts-ignore
        window.electronAPI.setProxy(newSettings.proxyEndpoint);
      }
    } catch (e) {
      console.warn("[Config] 配置保存失败", e);
    }
  }, []);

  /** 更新指定提供商的配置（细粒度更新） */
  const updateProviderConfig = useCallback((
    modality: 'text' | 'image' | 'threeD',
    provider: string,
    config: Partial<ProviderConfig>
  ) => {
    setSettings(prev => {
      const updateList = (list: ProviderConfig[]): ProviderConfig[] => {
        const exists = list.some(p => p.name === provider);
        if (exists) {
          return list.map(p => (p.name === provider ? { ...p, ...config } : p));
        }
        return [...list, { name: provider, apiKey: [], model: [], ...config }];
      };

      const next: AppSettings = modality === 'image'
        ? { ...prev, image: { ...prev.image, providers: updateList(prev.image.providers) } }
        : { ...prev, [modality]: updateList(prev[modality]) };

      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(next));
      return next;
    });
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    localStorage.removeItem(STORAGE_KEY_SETTINGS);
    AudioService.setMute(false);
    AudioService.setVolume(0.5);
  }, []);

  const toggleMute = useCallback(() => {
    setSettings(prev => {
      const newVal = !prev.isMuted;
      AudioService.setMute(newVal);
      const next = { ...prev, isMuted: newVal };
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(next));
      return next;
    });
  }, []);

  const setVolume = useCallback((val: number) => {
    const safeVal = Math.max(0, Math.min(1, val));
    setSettings(prev => {
      AudioService.setVolume(safeVal);
      const next = { ...prev, volume: safeVal };
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(next));
      return next;
    });
  }, []);

  const setBrightness = useCallback((val: number) => {
    const safeVal = Math.max(0.5, Math.min(2.0, val));
    setSettings(prev => {
      const next = { ...prev, brightness: safeVal };
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(next));
      return next;
    });
  }, []);

  // ==========================================
  // API 配置访问器
  // ==========================================

  /** 获取当前激活的文本提供商名称 */
  const getActiveTextProvider = useCallback((): string => {
    return settings.text[0]?.name || '';
  }, [settings.text]);

  /** 获取当前文本提供商的 API Key 列表（支持多 Key 轮询） */
  const getActiveTextKeys = useCallback((): string[] => {
    const keys = settings.text[0]?.apiKey;
    if (keys?.length) {
      return keys.filter((k: string) => k.trim());
    }
    return [];
  }, [settings.text]);

  const getActiveTextModel = useCallback((): string => {
    return settings.text[0]?.model?.[0] || '';
  }, [settings.text]);

  const getActiveTextEndpoint = useCallback((): string => {
    return settings.proxyEndpoint || '';
  }, [settings.proxyEndpoint]);

  const getActiveImageKey = useCallback((): string => {
    const keys = settings.image.providers[0]?.apiKey;
    return keys?.find((k: string) => k.trim()) || '';
  }, [settings.image]);

  const getActive3DKey = useCallback((): string => {
    const keys = settings.threeD[0]?.apiKey;
    return keys?.find((k: string) => k.trim()) || '';
  }, [settings.threeD]);

  // ==========================================
  // 返回接口
  // ==========================================

  return {
    // 配置状态
    settings,
    updateSettings,
    updateProviderConfig,
    resetSettings,

    // UI 状态
    isSettingsOpen,
    openSettings: useCallback(() => setIsSettingsOpen(true), []),
    closeSettings: useCallback(() => setIsSettingsOpen(false), []),

    // 音频/视觉控制
    toggleMute,
    setVolume,
    setBrightness,

    // API 配置访问器
    getActiveTextProvider,
    getActiveTextKeys,
    getActiveTextModel,
    getActiveTextEndpoint,
    getActiveImageKey,
    getActive3DKey
  };
}
