import { useState, useRef, useEffect, useCallback } from 'react';
import { LocationData } from '../meta/interface';
import {  SIDEBAR_MIN_WIDTH, SIDEBAR_MAX_WIDTH, SIDEBAR_DEFAULT_WIDTH } from '../constants/config';

interface UseRenderProps {
  hp: number;
  hasStarted: boolean;
  worldMap: Record<string, LocationData>;
  initialSidebarWidth?: number;
}

interface UseRenderReturn {
  // 侧边栏调整
  sidebarWidth: number;
  isResizing: boolean;
  sidebarRef: React.RefObject<HTMLDivElement>;
  handleMouseDown: () => void;

  // 视觉效果
  isDamaged: boolean;
  isDead: boolean;
}

/**
 * 渲染相关功能统一管理
 * 包括侧边栏拖拽调整和游戏视觉反馈效果
 */
export function useRender({
  hp,
  hasStarted,
  worldMap,
  initialSidebarWidth = SIDEBAR_DEFAULT_WIDTH
}: UseRenderProps): UseRenderReturn {

  // ==========================================
  // 侧边栏调整状态
  // ==========================================
  const [sidebarWidth, setSidebarWidth] = useState(initialSidebarWidth);
  const [isResizing, setIsResizing] = useState(false);
  
  // 拖拽期间用于直接操作 DOM 的 ref，完全绕过 React re-render
  const sidebarRef = useRef<HTMLDivElement>(null);
  const widthRef = useRef(initialSidebarWidth); // 保存拖拽过程中的实时宽度

  // ==========================================
  // 视觉效果状态
  // ==========================================
  const [isDamaged, setIsDamaged] = useState(false);
  const prevHpRef = useRef(hp);

  // 死亡判定：游戏已开始 && worldMap 非空 && hp <= 0
  const isDead = hasStarted && 
                 worldMap && 
                 Object.keys(worldMap).length > 0 && 
                 hp <= 0;

  // ==========================================
  // 侧边栏调整逻辑
  // ==========================================

  /**
   * 开始拖拽调整
   */
  const handleMouseDown = useCallback(() => {
    setIsResizing(true);
  }, []);

  /**
   * 拖拽逻辑：直接操作 DOM，不触发 React re-render
   * 仅在 mouseup 时将最终宽度同步回 React state
   */
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing || !sidebarRef.current) return;

      const newWidth = window.innerWidth - e.clientX;
      const clampedWidth = Math.max(SIDEBAR_MIN_WIDTH, Math.min(newWidth, SIDEBAR_MAX_WIDTH));

      // 直接修改 DOM，零延迟，不触发任何 React 渲染
      sidebarRef.current.style.width = clampedWidth + 'px';
      widthRef.current = clampedWidth;
    };

    const handleMouseUp = () => {
      // 拖拽结束时，将最终宽度同步回 React state
      setSidebarWidth(widthRef.current);
      setIsResizing(false);
    };

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    } else {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  // ==========================================
  // 视觉效果逻辑
  // ==========================================

  // HP 变化检测：当 HP 减少时触发受击闪烁效果
  useEffect(() => {
    if (!hasStarted) return;

    // 如果 HP 减少了，触发受击闪烁
    if (hp < prevHpRef.current) {
      setIsDamaged(true);
      
      // 300ms 后重置 isDamaged
      const timer = setTimeout(() => {
        setIsDamaged(false);
      }, 300);

      // 清理定时器，防止内存泄漏
      return () => clearTimeout(timer);
    }

    // 更新上一次的 HP 值
    prevHpRef.current = hp;
  }, [hp, hasStarted]);

  // ==========================================
  // 返回接口
  // ==========================================

  return {
    // 侧边栏调整
    sidebarWidth,
    isResizing,
    sidebarRef,
    handleMouseDown,

    // 视觉效果
    isDamaged,
    isDead
  };
}
