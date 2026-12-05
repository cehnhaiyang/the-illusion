import { useState, useCallback, useMemo } from 'react';
import { EditorBuffer } from '../meta/interface';
import { EDITOR_HISTORY_LIMIT } from '../constants/config';

/**
 * 核心编辑器状态管理 Hook
 */
export function useStateEditor(initialBuffers: Record<string, any>) {
  // 初始化缓冲区
  const [buffers, setBuffers] = useState<Record<string, EditorBuffer>>(() => {
    const initial: Record<string, EditorBuffer> = {};
    Object.entries(initialBuffers).forEach(([key, value]) => {
      let stringified = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
      stringified = stringified.trim();
      initial[key] = {
        content: stringified,
        isValid: true,
        error: null,
        history: [stringified],
        historyIndex: 0,
        isDirty: false
      };
    });
    return initial;
  });

  const [activeBufferKey, setActiveBufferKey] = useState<string>(Object.keys(initialBuffers)[0] || '');

  // 校验逻辑
  const validate = useCallback((text: string) => {
    try {
      JSON.parse(text);
      return { isValid: true, error: null };
    } catch (e: any) {
      return { isValid: false, error: e.message };
    }
  }, []);

  /**
   * 内部统一更新函数
   */
  const internalUpdate = useCallback((
    key: string,
    newContent: string,
    options: { saveToHistory?: boolean; isDirty?: boolean } = {}
  ) => {
    const { saveToHistory = false, isDirty: forceDirty } = options;

    setBuffers(prev => {
      const buffer = prev[key];
      if (!buffer) return prev;

      // 避免无意义更新
      if (!saveToHistory && newContent === buffer.content) return prev;

      const { isValid, error } = validate(newContent);
      // 如果没有强制设置 dirty，则比对初始历史记录
      const isDirty = forceDirty !== undefined ? forceDirty : newContent !== buffer.history[0];

      let newHistory = buffer.history;
      let newIndex = buffer.historyIndex;

      if (saveToHistory && newContent !== buffer.content) {
        // 截断超出的历史（处理撤销后再输入的情况）
        newHistory = buffer.history.slice(0, buffer.historyIndex + 1);
        newHistory.push(newContent);

        // 限制容量
        if (newHistory.length > EDITOR_HISTORY_LIMIT) {
          newHistory = newHistory.slice(1);
        }
        newIndex = newHistory.length - 1;
      }

      return {
        ...prev,
        [key]: {
          ...buffer,
          content: newContent,
          isValid,
          error,
          history: newHistory,
          historyIndex: newIndex,
          isDirty
        }
      };
    });
  }, [validate]);

  // 公开更新方法
  const updateContent = useCallback((key: string, newContent: string, saveToHistory = false) => {
    internalUpdate(key, newContent, { saveToHistory });
  }, [internalUpdate]);

  // 撤销/重做
  const undo = useCallback((key: string) => {
    setBuffers(prev => {
      const buffer = prev[key];
      if (!buffer || buffer.historyIndex <= 0) return prev;

      const newIndex = buffer.historyIndex - 1;
      const newContent = buffer.history[newIndex];
      const { isValid, error } = validate(newContent);

      return {
        ...prev,
        [key]: {
          ...buffer,
          content: newContent,
          isValid,
          error,
          historyIndex: newIndex
        }
      };
    });
  }, [validate]);

  const redo = useCallback((key: string) => {
    setBuffers(prev => {
      const buffer = prev[key];
      if (!buffer || buffer.historyIndex >= buffer.history.length - 1) return prev;

      const newIndex = buffer.historyIndex + 1;
      const newContent = buffer.history[newIndex];
      const { isValid, error } = validate(newContent);

      return {
        ...prev,
        [key]: {
          ...buffer,
          content: newContent,
          isValid,
          error,
          historyIndex: newIndex
        }
      };
    });
  }, [validate]);

  /**
   * 按路径更新对象中的值
   */
  const setPathValue = useCallback((key: string, path: string, value: any) => {
    setBuffers(prev => {
      const buffer = prev[key];
      if (!buffer) return prev;

      try {
        const obj = JSON.parse(buffer.content);
        const parts = path.split('.');
        let current = obj;

        for (let i = 0; i < parts.length - 1; i++) {
          const part = parts[i];
          if (!(part in current)) current[part] = {};
          current = current[part];
        }

        current[parts[parts.length - 1]] = value;
        const newContent = JSON.stringify(obj, null, 2);

        // 使用内部更新逻辑确保一致性
        // 异步执行由于 setBuffers 的函数式更新，我们在这里直接拼装返回新状态
        const { isValid, error } = { isValid: true, error: null };
        let newHistory = buffer.history.slice(0, buffer.historyIndex + 1);
        newHistory.push(newContent);
        if (newHistory.length > EDITOR_HISTORY_LIMIT) newHistory = newHistory.slice(1);
        const newIndex = newHistory.length - 1;

        return {
          ...prev,
          [key]: {
            ...buffer,
            content: newContent,
            isValid,
            error,
            history: newHistory,
            historyIndex: newIndex,
            isDirty: true
          }
        };
      } catch (e: any) {
        // 如果解析失败（当前 JSON 不完整），不执行路径更新
        return {
          ...prev,
          [key]: {
            ...buffer,
            error: `无法在无效 JSON 中更新路径: ${e.message}`,
            isValid: false
          }
        };
      }
    });
  }, []);

  // 格式化/压缩
  const format = useCallback((key: string) => {
    setBuffers(prev => {
      const buffer = prev[key];
      if (!buffer) return prev;
      try {
        const parsed = JSON.parse(buffer.content);
        const newContent = JSON.stringify(parsed, null, 2);
        if (newContent === buffer.content) return prev;

        // 此处逻辑与 internalUpdate 类似，直接内联或调用
        return prev; // 占位，稍后用 updateContent 触发比较好
      } catch (e) {
        return prev;
      }
    });

    // 重新实现：
    const buffer = buffers[key];
    if (buffer) {
      try {
        const parsed = JSON.parse(buffer.content);
        updateContent(key, JSON.stringify(parsed, null, 2), true);
      } catch { }
    }
  }, [buffers, updateContent]);

  const minify = useCallback((key: string) => {
    const buffer = buffers[key];
    if (!buffer) return;
    try {
      const parsed = JSON.parse(buffer.content);
      updateContent(key, JSON.stringify(parsed), true);
    } catch (e) { }
  }, [buffers, updateContent]);

  const activeBuffer = useMemo(() => buffers[activeBufferKey], [buffers, activeBufferKey]);

  return {
    buffers,
    activeBufferKey,
    setActiveBufferKey,
    updateContent,
    setPathValue,
    undo,
    redo,
    format,
    minify,
    activeBuffer
  };
}
