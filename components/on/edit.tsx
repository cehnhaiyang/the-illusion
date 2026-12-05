import React, { useState, useRef, useCallback, useMemo, useEffect, useDeferredValue } from 'react';
import { AlertTriangle, Check, Info, Cpu, X, RotateCcw, RotateCw, Search, AlignLeft, Minimize2, Copy, Database, Settings, PanelRight, Replace, ArrowUp, ArrowDown, ChevronDown, CaseSensitive, ChevronRight, ToggleLeft, ToggleRight, List, Braces, Hash, Type, ShieldAlert, Save, FileJson } from 'lucide-react';
import { SaveData, EditorSettings } from '../../meta/interface';
import { useStateEditor } from '../../hooks/useStateEditor';

export interface EditProps {
    initialData: SaveData;
    onSave: (data: SaveData) => void;
}

/**
 * 编辑器 Tab 补全模板定义
 */
const COMPLETIONS: Record<string, string> = {
    "loc": `{
  "id": "loc_\${id}",
  "name": "新地点",
  "visualPrompt": "dark environment, cinematic lighting",
  "items": [],
  "interactables": [],
  "exits": []
}`,
    "exit": `{
  "direction": "新出口",
  "target": { "id": "loc_\${id}", "name": "目标地点" },
  "unlock": { "key": "某种钥匙", "text": "你使用了钥匙。" }
}`,
    "obj": `{
  "id": "obj_\${id}",
  "name": "可交互物体",
  "description": "物体的详细描述。",
  "state": "默认状态",
  "interactions": [
    { "label": "观察", "response": "你仔细观察了它。" }
  ]
}`,
    "item": `{
  "id": "item_\${id}",
  "name": "物品名称",
  "description": "物品的详细描述。"
}`,
    "update": `{
  "hpChange": 0,
  "itemsToAdd": [],
  "itemsToRemove": [],
  "goalUpdate": "新的阶段目标",
  "newTime": "12:00"
}`,
    "interaction": `{
  "label": "交互名称",
  "response": "执行后的剧情文本",
  "hpChange": 0,
  "itemsToAdd": [],
  "itemsToRemove": []
}`
};

/**
 * 极简语义高亮 - 缓存处理函数
 */
const highlightLine = (text: string) => {
    if (!text) return '&nbsp;';
    const escaped = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return escaped.replace(
        /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(\.\d+)?([eE][+-]?\d+)?|[{}[\]:,])/g,
        (match) => {
            let cls = "text-slate-500";
            if (/^"/.test(match)) {
                if (/:$/.test(match)) cls = "text-[#00e5ff] font-bold drop-shadow-[0_0_8px_rgba(0,229,255,0.2)]";
                else cls = "text-[#ffca28]";
            } else if (/true|false/.test(match)) cls = "text-[#4caf50] italic";
            else if (/null/.test(match)) cls = "text-[#ff5252] font-black uppercase text-[10px]";
            else if (/[0-9]/.test(match)) cls = "text-[#b388ff]";
            else if (/[{}[\]]/.test(match)) cls = "text-slate-300 font-light opacity-60";
            else if (/:/.test(match)) cls = "text-white opacity-30";
            return `<span class="${cls}">${match}</span>`;
        }
    );
};

/**
 * 单行渲染组件 - 核心优化点：只有本行内容改变时才会重绘
 */
const MemoLine = React.memo(({ line, index, isActive, fontSize, lineHeight }: {
    line: string, index: number, isActive: boolean, fontSize: number, lineHeight: number
}) => {
    const html = useMemo(() => highlightLine(line), [line]);

    return (
        <div
            className={`group flex relative transition-colors duration-150 ${isActive ? 'bg-cyan-500/[0.08]' : ''}`}
            style={{ minHeight: `${lineHeight}px` } as any}
        >
            <div
                className={`w-12 flex-shrink-0 text-right pr-4 text-[10px] font-mono select-none transition-colors ${isActive ? 'text-cyan-400 font-bold' : 'text-slate-700 opacity-40 group-hover:opacity-100'
                    }`}
                style={{ lineHeight: `${lineHeight}px` }}
            >
                {(index + 1).toString().padStart(2, '0')}
            </div>
            <div className="flex-1 min-w-0 pr-4">
                <span
                    dangerouslySetInnerHTML={{ __html: html }}
                    className="block whitespace-pre-wrap break-all"
                    style={{ fontSize: `${fontSize}px`, lineHeight: `${lineHeight}px` }}
                />
            </div>
            {isActive && (
                <div className="absolute left-0 top-0 w-0.5 h-full bg-cyan-500 shadow-[2px_0_10px_#06b6d4] z-10" />
            )}
        </div>
    );
});

/**
 * JSON 高亮组件
 */
const JSONHighlighter = React.memo<{ content: string; currentLineIndex: number; fontSize: number; lineHeight: number; fontFamily: string }>(
    ({ content, currentLineIndex, fontSize, lineHeight, fontFamily }) => {
        const lines = useMemo(() => content.split('\n'), [content]);

        return (
            <div data-highlighter-root className="pointer-events-none select-none" style={{ fontFamily }}>
                {lines.map((line, i) => (
                    <MemoLine
                        key={i}
                        line={line}
                        index={i}
                        isActive={i === currentLineIndex}
                        fontSize={fontSize}
                        lineHeight={lineHeight}
                    />
                ))}
            </div>
        );
    }
);

/**
 * 树形结构的单个节点项 - 使用 React.memo 提升大规模数据下的渲染性能
 */
const TreeItem = React.memo<{ label: string; value: any; path: string; onNavigate: (path: string, key: string) => void; onValueChange?: (path: string, value: any) => void; searchQuery: string }>(
    ({ label, value, path, onNavigate, onValueChange, searchQuery }) => {
        const isObject = value !== null && typeof value === 'object';
        const isArray = Array.isArray(value);
        const isNull = value === null;

        const [isEditing, setIsEditing] = useState(false);
        const [editValue, setEditValue] = useState("");
        const [isOpen, setIsOpen] = useState(false);

        useEffect(() => {
            if (isEditing) setEditValue(String(value));
        }, [isEditing, value]);

        const hasMatch = useMemo(() => {
            if (!searchQuery) return false;
            const q = searchQuery.toLowerCase();
            return label.toLowerCase().includes(q) || (!isObject && !isNull && String(value).toLowerCase().includes(q));
        }, [label, value, isObject, isNull, searchQuery]);

        useEffect(() => {
            if (searchQuery) setIsOpen(true);
        }, [searchQuery]);

        const hasMatchInChildren = useMemo(() => {
            if (!searchQuery || !isObject || isNull) return false;
            const q = searchQuery.toLowerCase();
            const check = (obj: any): boolean => {
                return Object.entries(obj).some(([k, v]) => {
                    if (k.toLowerCase().includes(q)) return true;
                    if (v !== null && typeof v === 'object') return check(v);
                    return String(v).toLowerCase().includes(q);
                });
            };
            return check(value);
        }, [value, searchQuery, isObject, isNull]);

        const shouldShow = !searchQuery || hasMatch || hasMatchInChildren;

        const toggle = (e: React.MouseEvent) => {
            e.stopPropagation();
            onNavigate(path, label);
            if (isObject && !isNull) setIsOpen(!isOpen);
        };

        const handleValueClick = (e: React.MouseEvent) => {
            if (isObject || isNull) return;
            e.stopPropagation();
            setIsEditing(true);
        };

        const handleEditComplete = () => {
            setIsEditing(false);
            if (!onValueChange) return;

            let finalValue: any = editValue;
            if (typeof value === 'number') {
                finalValue = Number(editValue);
                if (isNaN(finalValue)) return;
            } else if (typeof value === 'boolean') {
                finalValue = editValue.toLowerCase() === 'true';
            }

            if (finalValue !== value) {
                const cleanPath = path.replace(/^root\.?/, '');
                onValueChange(cleanPath, finalValue);
            }
        };

        if (!shouldShow) return null;

        return (
            <div className="select-none transition-all duration-300">
                <div
                    className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg cursor-pointer group transition-all
                        ${(isObject && !isNull) ? 'text-gray-400' : 'text-gray-500'}
                        ${hasMatch ? 'bg-cyan-500/15 text-cyan-200 ring-1 ring-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.1)]' : 'hover:bg-white/5'}`}
                    onClick={toggle}
                >
                    {isObject && !isNull ? (
                        <div className={`transition-transform duration-200 ${isOpen ? '' : '-rotate-90 opacity-40'}`}>
                            <ChevronDown size={12} className="text-gray-400 group-hover:text-cyan-400" />
                        </div>
                    ) : (
                        <div className="w-3 border-l border-white/10 h-3 -mt-2 ml-1.5" />
                    )}

                    <div className={`p-1 rounded-md transition-colors
                        ${isNull ? 'bg-red-500/10 text-red-500/60' :
                            isArray ? 'bg-indigo-500/10 text-indigo-400' :
                                isObject ? 'bg-cyan-500/10 text-cyan-400' :
                                    typeof value === 'number' ? 'bg-orange-500/10 text-orange-400' :
                                        'bg-amber-500/10 text-amber-400'}`}>
                        {isNull ? <ShieldAlert size={10} /> :
                            isArray ? <List size={10} /> :
                                isObject ? <Braces size={10} /> :
                                    typeof value === 'number' ? <Hash size={10} /> :
                                        <Type size={10} />}
                    </div>

                    <span className={`text-[11px] font-mono tracking-tight truncate max-w-[120px] ${hasMatch ? 'text-cyan-300 font-bold' : ''}`}>
                        {label || "root"}
                    </span>

                    {!isObject && !isNull && (
                        <div
                            className="text-[10px] text-gray-700 truncate ml-auto group-hover:text-cyan-400 transition-all bg-black/30 px-1.5 rounded-md border border-white/5 group-hover:border-cyan-500/30"
                            onClick={handleValueClick}
                        >
                            {isEditing ? (
                                <input
                                    autoFocus
                                    className="bg-transparent text-cyan-400 outline-none border-none py-0 px-0 w-24 font-mono text-[10px]"
                                    value={editValue}
                                    onChange={(e) => setEditValue(e.target.value)}
                                    onBlur={handleEditComplete}
                                    onKeyDown={(e) => e.key === 'Enter' && handleEditComplete()}
                                />
                            ) : (
                                String(value).slice(0, 40)
                            )}
                        </div>
                    )}

                    {isNull && (
                        <span className="text-[9px] text-red-900/40 italic ml-auto tracking-widest px-1 bg-red-500/5 rounded">VOID</span>
                    )}
                </div>

                {isObject && !isNull && isOpen && (
                    <div className="ml-3.5 border-l border-white/5 pl-2 mt-0.5 space-y-0.5 animate-in slide-in-from-left-1 fade-in duration-200">
                        {Object.entries(value).map(([k, v]) => (
                            <TreeItem
                                key={k}
                                label={k}
                                value={v}
                                path={`${path}.${k}`}
                                onNavigate={onNavigate}
                                onValueChange={onValueChange}
                                searchQuery={searchQuery}
                            />
                        ))}
                    </div>
                )}
            </div>
        );
    }
);

/**
 * 树形结构查看器主组件
 */
const TreeView: React.FC<{ data: any; onNavigate: (path: string, key: string) => void; onValueChange?: (path: string, value: any) => void; showSearch?: boolean }> =
    ({ data, onNavigate, onValueChange, showSearch = true }) => {
        const [searchQuery, setSearchQuery] = useState("");

        if (!data) return (
            <div className="flex flex-col items-center justify-center p-12 text-center opacity-20 text-[10px] text-gray-400 font-mono gap-4">
                <div className="p-4 border border-dashed border-gray-800 rounded-full animate-spin-slow">
                    <ShieldAlert size={24} />
                </div>
                <span>INVALID_LOGIC_STREAM</span>
            </div>
        );

        return (
            <div className="flex flex-col h-full overflow-hidden">
                {showSearch && (
                    <div className="mb-3 relative px-1">
                        <div className="flex items-center bg-black/40 border border-white/5 rounded-lg px-2 h-8 focus-within:border-cyan-500/30 transition-all shadow-inner">
                            <Search size={12} className="text-gray-600 mr-2" />
                            <input
                                type="text"
                                placeholder="映射检索..."
                                className="bg-transparent border-none outline-none text-[10px] text-gray-300 w-full placeholder:text-gray-800"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            {searchQuery && (
                                <button onClick={() => setSearchQuery("")} className="p-1 hover:text-white text-gray-700 transition-colors">
                                    <X size={10} />
                                </button>
                            )}
                        </div>
                    </div>
                )}
                <div className="flex-1 overflow-y-auto custom-scrollbar pr-1">
                    <TreeItem label="root" value={data} path="root" onNavigate={onNavigate} onValueChange={onValueChange} searchQuery={searchQuery} />
                </div>
            </div>
        );
    };

/**
 * Header 组件
 */
const Header = React.memo(() => {
    return (
        <div className="h-10 flex items-center justify-between px-4 bg-[#0a0f1d] border-b border-white/5 select-none">
            <div className="flex items-center gap-4">
                <div className="flex gap-1.5 mr-2">
                    <div className="w-3 h-3 rounded-full bg-yellow-500/10 border border-yellow-500/40 hover:bg-yellow-500 transition-colors"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500/10 border border-green-500/40 hover:bg-green-500 transition-colors"></div>
                </div>
                <div className="h-4 w-px bg-white/10"></div>
                <div className="flex items-center gap-2 text-[11px] font-mono tracking-tighter text-gray-500">
                    <Cpu size={12} className="text-cyan-500" />
                    <span className="font-bold text-gray-300 uppercase">Reality_Kernel</span>
                    <span>/</span>
                    <span className="text-cyan-600/80">SAVE_EDITOR_V2</span>
                </div>
            </div>

            <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 px-2 py-1 rounded bg-cyan-500/5 border border-cyan-500/20 text-[10px] text-cyan-400 font-mono">
                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></div>
                    ASYNC_SYNC_READY
                </div>
                <div className="text-[10px] font-mono text-gray-600 tracking-wider">
                    按 Tab 键切换视图
                </div>
            </div>
        </div>
    );
});

/**
 * Footer 组件
 */
const Footer = React.memo<{ isValid: boolean; isDirty: boolean; error: string | null; sizeDisplay: string; lineCount: number; onSave: () => void }>(
    ({ isValid, isDirty, error, sizeDisplay, lineCount, onSave }) => {
        return (
            <div className="h-8 flex items-center justify-between px-4 bg-[#0a0f1d] border-t border-white/5 text-[10px] font-mono select-none">
                <div className="flex items-center gap-5">
                    <div className={`flex items-center gap-1.5 font-bold ${isValid ? 'text-green-500' : 'text-red-500 animate-pulse'}`}>
                        {isValid ? <Check size={12} /> : <AlertTriangle size={12} />}
                        <span>{isValid ? 'JSON_SYNTAX_OK' : 'SYNTAX_EXCEPTION'}</span>
                    </div>
                    <div className="w-px h-3 bg-white/10"></div>
                    <div className="flex items-center gap-1.5 text-gray-600">
                        <FileJson size={12} />
                        <span>{sizeDisplay}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-600">
                        <List size={12} />
                        <span>{lineCount} LINES</span>
                    </div>
                    {isDirty && (
                        <div className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[9px]">
                            UNSAVED_CHANGES
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-4">
                    {error && (
                        <div className="hidden lg:flex items-center gap-2 text-red-400/80 px-4 max-w-sm truncate animate-fade-in" title={error}>
                            <span className="truncate">{error}</span>
                        </div>
                    )}

                    <div className="flex items-center gap-2">
                        <button
                            onClick={onSave}
                            disabled={!isValid}
                            className={`flex items-center gap-2 px-4 h-6 rounded font-bold uppercase tracking-widest text-[9px] transition-all
                                ${isValid ? 'bg-cyan-600 text-white hover:bg-cyan-500 shadow-[0_0_20px_rgba(6,182,212,0.2)] active:scale-95' : 'bg-white/5 text-gray-700 cursor-not-allowed'}`}
                        >
                            <Save size={10} />
                            部署现实
                        </button>
                    </div>
                </div>
            </div>
        );
    }
);

/**
 * SearchBox 组件
 */
const SearchBox: React.FC<{
    searchQuery: string; setSearchQuery: (val: string) => void;
    replaceQuery: string; setReplaceQuery: (val: string) => void;
    showReplace: boolean; setShowReplace: (val: boolean) => void;
    caseSensitive: boolean; setCaseSensitive: (val: boolean) => void;
    onSearch: (direction: 'next' | 'prev') => void;
    onReplace: () => void; onReplaceAll: () => void; onClose: () => void;
    searchInputRef: React.RefObject<HTMLInputElement>;
}> = ({ searchQuery, setSearchQuery, replaceQuery, setReplaceQuery, showReplace, setShowReplace, caseSensitive, setCaseSensitive, onSearch, onReplace, onReplaceAll, onClose, searchInputRef }) => {
    return (
        <div className="flex flex-col bg-[#0d1324] border-b border-white/5 animate-slide-down">
            <div className="flex items-center px-4 py-2 gap-3">
                <div className="flex items-center flex-1 bg-black/40 border border-white/10 rounded overflow-hidden focus-within:border-cyan-500/50 transition-colors">
                    <div className="p-2 text-gray-500"><Search size={14} /></div>
                    <input
                        ref={searchInputRef}
                        type="text"
                        placeholder="查找..."
                        className="flex-1 bg-transparent border-none outline-none text-xs text-gray-200 h-8"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') onSearch('next');
                            if (e.key === 'Escape') onClose();
                        }}
                    />
                </div>
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => setCaseSensitive(!caseSensitive)}
                        className={`p-1.5 rounded transition-colors ${caseSensitive ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-500 hover:text-gray-200'}`}
                        title="区分大小写"
                    >
                        <CaseSensitive size={14} />
                    </button>
                    <button onClick={() => onSearch('prev')} className="p-1.5 hover:bg-white/5 rounded text-gray-500 hover:text-gray-200" title="上一个"><ArrowUp size={14} /></button>
                    <button onClick={() => onSearch('next')} className="p-1.5 hover:bg-white/5 rounded text-gray-500 hover:text-gray-200"><ArrowDown size={14} /></button>
                    <button onClick={() => setShowReplace(!showReplace)} className={`p-1.5 rounded transition-colors ${showReplace ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-500 hover:text-gray-200'}`}><ChevronDown size={14} className={showReplace ? 'rotate-180' : ''} /></button>
                    <button onClick={onClose} className="p-1.5 hover:bg-red-500/10 rounded text-gray-500 hover:text-red-400"><X size={14} /></button>
                </div>
            </div>
            {showReplace && (
                <div className="flex items-center px-4 py-2 pt-0 gap-3 animate-fade-in">
                    <div className="flex items-center flex-1 bg-black/40 border border-white/10 rounded overflow-hidden focus-within:border-cyan-500/50 transition-colors">
                        <div className="p-2 text-gray-500"><Replace size={14} /></div>
                        <input
                            type="text"
                            placeholder="替换为..."
                            className="flex-1 bg-transparent border-none outline-none text-xs text-gray-200 h-8"
                            value={replaceQuery}
                            onChange={(e) => setReplaceQuery(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-1">
                        <button onClick={onReplace} className="px-3 py-1 bg-white/5 hover:bg-white/10 rounded text-[10px] font-bold text-gray-400 hover:text-white transition-all uppercase">替换</button>
                        <button onClick={onReplaceAll} className="px-3 py-1 bg-white/5 hover:bg-white/10 rounded text-[10px] font-bold text-gray-400 hover:text-white transition-all uppercase">全部</button>
                    </div>
                </div>
            )}
        </div>
    );
};

/**
 * Toolbar 组件
 */
const ToolbarAction: React.FC<{
    icon: any; onClick: () => void; disabled?: boolean; active?: boolean; tooltip?: string; highlight?: 'cyan' | 'amber'
}> = ({ icon: Icon, onClick, disabled, active, tooltip, highlight }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        title={tooltip}
        className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-300 relative group
            ${disabled ? 'opacity-10 cursor-not-allowed scale-90' :
                active ? (highlight === 'amber' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.2)]' : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.2)]') :
                    'hover:bg-white/[0.05] text-slate-500 hover:text-slate-200'}
            active:scale-90`}
    >
        <Icon size={18} />
        {!disabled && (
            <div className="absolute top-full mt-3 px-3 py-1.5 bg-[#0a0f1d] text-slate-200 text-[10px] font-bold rounded-lg pointer-events-none opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0 whitespace-nowrap z-[100] border border-white/10 shadow-2xl backdrop-blur-md">
                {tooltip}
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#0a0f1d] rotate-45 border-t border-l border-white/10"></div>
            </div>
        )}
    </button>
);

const Toolbar = React.memo<{
    activeBufferKey: string; setActiveBufferKey: (key: 'initialState' | 'history') => void;
    undo: () => void; redo: () => void; canUndo: boolean; canRedo: boolean;
    onFormat: () => void; onMinify: () => void; onCopyAll: () => void;
    showSearch: boolean; toggleSearch: () => void;
    rightPanel: 'tree' | 'settings'; setRightPanel: (panel: 'tree' | 'settings') => void;
    isSidebarOpen: boolean; toggleSidebar: () => void;
}>(({ activeBufferKey, setActiveBufferKey, undo, redo, canUndo, canRedo, onFormat, onMinify, onCopyAll, showSearch, toggleSearch, rightPanel, setRightPanel, isSidebarOpen, toggleSidebar }) => {
    return (
        <div className="h-14 flex items-center px-6 bg-[#070b14]/80 backdrop-blur-2xl border-b border-white/[0.05] gap-3 relative z-50 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
            <div className="flex items-center bg-black/40 p-1.5 rounded-2xl border border-white/[0.03] shadow-inner flex-shrink-0">
                <button
                    onClick={() => setActiveBufferKey('initialState')}
                    className={`px-5 py-2 rounded-xl text-[10px] font-black font-mono transition-all duration-500 relative overflow-hidden group
                        ${activeBufferKey === 'initialState' ? 'bg-cyan-500 text-black shadow-[0_0_20px_rgba(6,182,212,0.4)]' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    <span className="relative z-10">INITIAL_STATE</span>
                    {activeBufferKey !== 'initialState' && (
                        <div className="absolute inset-0 bg-cyan-500/0 group-hover:bg-cyan-500/5 transition-colors" />
                    )}
                </button>
                <button
                    onClick={() => setActiveBufferKey('history')}
                    className={`px-5 py-2 rounded-xl text-[10px] font-black font-mono transition-all duration-500 relative overflow-hidden group ml-1
                        ${activeBufferKey === 'history' ? 'bg-amber-500 text-black shadow-[0_0_20px_rgba(245,158,11,0.4)]' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    <span className="relative z-10">MESSAGE_HISTORY</span>
                    {activeBufferKey !== 'history' && (
                        <div className="absolute inset-0 bg-amber-500/0 group-hover:bg-amber-500/5 transition-colors" />
                    )}
                </button>
            </div>

            <div className="w-[1px] h-6 bg-white/[0.05] mx-1"></div>

            <div className="flex items-center gap-1 bg-black/20 p-1 rounded-xl border border-white/[0.03]">
                <ToolbarAction icon={RotateCcw} onClick={undo} disabled={!canUndo} tooltip="撤销溯源 (Ctrl+Z)" />
                <ToolbarAction icon={RotateCw} onClick={redo} disabled={!canRedo} tooltip="重构演进 (Ctrl+Y)" />
                <div className="w-[1px] h-4 bg-white/[0.05] mx-1"></div>
                <ToolbarAction icon={Search} active={showSearch} onClick={toggleSearch} tooltip="逻辑检索 (Ctrl+F)" highlight="cyan" />
                <ToolbarAction icon={AlignLeft} onClick={onFormat} tooltip="结构对齐" />
                <ToolbarAction icon={Minimize2} onClick={onMinify} tooltip="流压缩" />
                <ToolbarAction icon={Copy} onClick={onCopyAll} tooltip="映射克隆" />
            </div>

            <div className="flex-1"></div>

            <div className="flex items-center bg-black/40 p-1.5 rounded-2xl border border-white/[0.03] shadow-inner">
                <button
                    onClick={() => setRightPanel('tree')}
                    className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-500
                        ${rightPanel === 'tree' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.15)]' : 'text-slate-600 hover:text-slate-300'}`}
                    title="结构审视"
                >
                    <Database size={16} />
                </button>
                <button
                    onClick={() => setRightPanel('settings')}
                    className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-500 ml-1
                        ${rightPanel === 'settings' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'text-slate-600 hover:text-slate-300'}`}
                    title="核心配置"
                >
                    <Settings size={16} />
                </button>
            </div>

            <div className="w-[1px] h-6 bg-white/[0.05] mx-1"></div>

            <ToolbarAction icon={PanelRight} active={isSidebarOpen} onClick={toggleSidebar} tooltip="切换侧栏系统" highlight="cyan" />
        </div>
    );
});

/**
 * Editor 组件
 */
const Editor: React.FC<{
    content: string; onChange: (val: string) => void; onBlur: () => void;
    onKeyDown: (e: React.KeyboardEvent) => void; onClick: () => void; onKeyUp: () => void;
    textareaRef: React.RefObject<HTMLTextAreaElement>; highlightRef: React.RefObject<HTMLDivElement>;
    scrollContainerRef: React.RefObject<HTMLDivElement>; cursorPath: string; isValid: boolean;
    settings: EditorSettings; currentLineIndex: number;
}> = ({ content, onChange, onBlur, onKeyDown, onClick, onKeyUp, textareaRef, highlightRef, scrollContainerRef, cursorPath, isValid, settings, currentLineIndex }) => {
    const deferredContent = useDeferredValue(content);
    const deferredLineIndex = useDeferredValue(currentLineIndex);

    const copyPath = (e: React.MouseEvent) => {
        e.stopPropagation();
        const pathOnly = cursorPath.split(' [')[0];
        navigator.clipboard.writeText(pathOnly);
    };

    return (
        <div className="flex-1 flex flex-col min-w-0 bg-[#04060b] relative border-r border-white/5 shadow-2xl overflow-hidden">
            <div className="h-8 px-4 flex items-center justify-between bg-[#0a0f1d] border-b border-white/[0.03] select-none text-[10px] font-mono tracking-wider">
                <div className="flex items-center gap-1.5 overflow-hidden group">
                    <div className="w-2 h-2 rounded-full bg-cyan-500/40 animate-pulse" />
                    <span className="text-cyan-800 font-black uppercase text-[9px] mr-1">REALITY_KERNEL</span>
                    <ChevronRight size={10} className="text-gray-800 group-hover:text-cyan-800 transition-colors" />
                    <div className="bg-white/[0.03] px-2 py-0.5 rounded border border-white/[0.05] flex items-center gap-2 max-w-[400px]">
                        <span className="text-slate-400 truncate opacity-80">{cursorPath}</span>
                    </div>
                </div>
                <button
                    onClick={copyPath}
                    title="复制语义路径"
                    className="p-1 px-2 rounded hover:bg-white/5 text-gray-700 hover:text-cyan-400 transition-all flex items-center gap-1.5 border border-transparent hover:border-cyan-500/20"
                >
                    <span className="text-[9px] uppercase font-bold tracking-tighter">Copy Path</span>
                    <Copy size={9} />
                </button>
            </div>

            <div
                ref={scrollContainerRef}
                className="flex-1 relative group overflow-y-auto overflow-x-hidden custom-scrollbar bg-[radial-gradient(circle_at_50%_0%,rgba(6,182,212,0.03),transparent_40%)]"
                style={{ willChange: 'scroll-position' }}
            >
                <div className="relative min-h-full pt-6 pb-80">
                    <div ref={highlightRef} className="whitespace-pre-wrap break-all pointer-events-none">
                        <JSONHighlighter
                            content={deferredContent}
                            currentLineIndex={deferredLineIndex}
                            fontSize={settings.fontSize}
                            lineHeight={settings.lineHeight}
                            fontFamily={settings.fontFamily}
                        />
                    </div>

                    <textarea
                        ref={textareaRef}
                        value={content}
                        onChange={(e) => onChange(e.target.value)}
                        onBlur={onBlur}
                        onKeyDown={onKeyDown}
                        onClick={onClick}
                        onKeyUp={onKeyUp}
                        className="absolute top-6 left-[48px] right-4 bottom-80 z-10 bg-transparent text-transparent caret-cyan-400 resize-none outline-none border-none p-0 m-0 selection:bg-cyan-500/30 selection:backdrop-blur-sm overflow-hidden whitespace-pre-wrap break-all"
                        spellCheck={false}
                        autoCapitalize="off"
                        autoComplete="off"
                        autoCorrect="off"
                        style={{
                            width: 'calc(100% - 64px)',
                            fontSize: `${settings.fontSize}px`,
                            lineHeight: `${settings.lineHeight}px`,
                            fontFamily: settings.fontFamily
                        }}
                    />
                </div>

                {!isValid && (
                    <div className="absolute top-0 right-0 w-[4px] h-full bg-red-500/10 pointer-events-none">
                        <div className="w-full h-1 bg-red-500 shadow-[0_0_15px_#ef4444] animate-pulse" style={{ top: '20%', position: 'absolute' }} />
                    </div>
                )}
            </div>
        </div>
    );
};

/**
 * Sidebar 组件
 */
const Shortcut: React.FC<{ label: string; keys: string[] }> = ({ label, keys }) => (
    <div className="flex justify-between items-center group">
        <span className="text-[10px] text-slate-500 group-hover:text-slate-300 transition-colors">{label}</span>
        <div className="flex gap-1.5">
            {keys.map(k => (
                <kbd key={k} className="px-1.5 py-0.5 bg-black/40 border border-white/[0.05] rounded-md text-[9px] font-mono text-slate-400 min-w-[24px] text-center shadow-sm">{k}</kbd>
            ))}
        </div>
    </div>
);

const Sidebar = React.memo<{
    isSidebarOpen: boolean; rightPanel: 'tree' | 'settings'; setRightPanel: (panel: 'tree' | 'settings') => void;
    treeData: any; onInsertSnippet: (code: string) => void; onNavigateTree: (path: string, key: string) => void;
    onValueChange?: (path: string, value: any) => void; settings: EditorSettings;
    onUpdateSettings: (settings: Partial<EditorSettings>) => void;
}>(({ isSidebarOpen, rightPanel, setRightPanel, treeData, onNavigateTree, onValueChange, settings, onUpdateSettings }) => {
    return (
        <div
            className={`flex-shrink-0 bg-[#070b14]/40 backdrop-blur-3xl border-l border-white/[0.05] transition-all duration-500 ease-out flex flex-col relative z-20
                ${isSidebarOpen ? 'w-80 shadow-[-10px_0_30px_rgba(0,0,0,0.4)]' : 'w-0 overflow-hidden border-none'}`}
        >
            <div className="w-80 flex flex-col h-full flex-shrink-0">
                <div className="h-14 px-6 flex items-center justify-between border-b border-white/[0.03] bg-black/20">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">
                        {rightPanel === 'tree' ? 'Logic.Inspector' : 'Core.Directives'}
                    </span>
                    <div className="flex gap-1.5 items-center">
                        <div className={`w-1.5 h-1.5 rounded-full shadow-[0_0_10px_rgba(6,182,212,0.5)] ${rightPanel === 'tree' ? 'bg-cyan-500' : 'bg-slate-700/50'}`} />
                        <div className={`w-1.5 h-1.5 rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] ${rightPanel === 'settings' ? 'bg-amber-500' : 'bg-slate-700/50'}`} />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-6">
                    {rightPanel === 'tree' && (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                            <TreeView data={treeData} onNavigate={onNavigateTree} onValueChange={onValueChange} showSearch={settings.showTreeSearch} />
                        </div>
                    )}

                    {rightPanel === 'settings' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500 pb-10">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">逻辑字体族</label>
                                <div className="relative group">
                                    <select
                                        className="w-full bg-white/[0.03] border border-white/[0.08] rounded-2xl px-4 py-3 text-[11px] outline-none text-slate-300 focus:border-cyan-500/30 transition-all font-mono appearance-none cursor-pointer hover:bg-white/[0.05]"
                                        value={settings.fontFamily}
                                        onChange={(e) => onUpdateSettings({ fontFamily: e.target.value })}
                                    >
                                        <option value='Consolas, Monaco, "Andale Mono", "Ubuntu Mono", monospace'>极简现实 (Consolas)</option>
                                        <option value='"Fira Code", monospace'>现代逻辑 (Fira Code)</option>
                                        <option value='"JetBrains Mono", monospace'>极客构件 (JetBrains)</option>
                                        <option value='"Source Code Pro", monospace'>底层架构 (Source Code)</option>
                                        <option value='KaiTi, STKaiti, "楷体", serif'>古典楷体 (KaiTi)</option>
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-600 group-hover:text-cyan-500 transition-colors">
                                        <ChevronDown size={14} />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">逻辑字号</label>
                                    <span className="text-[10px] font-mono text-cyan-400 font-bold bg-cyan-400/10 px-2 py-0.5 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.1)]">{settings.fontSize}px</span>
                                </div>
                                <input
                                    type="range" min="10" max="18" step="1"
                                    className="w-full h-1 bg-white/5 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                                    value={settings.fontSize}
                                    onChange={(e) => onUpdateSettings({ fontSize: parseInt(e.target.value) })}
                                />
                            </div>

                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">逻辑行距</label>
                                    <span className="text-[10px] font-mono text-cyan-400 font-bold bg-cyan-400/10 px-2 py-0.5 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.1)]">{settings.lineHeight}px</span>
                                </div>
                                <input
                                    type="range" min="18" max="32" step="2"
                                    className="w-full h-1 bg-white/5 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                                    value={settings.lineHeight}
                                    onChange={(e) => onUpdateSettings({ lineHeight: parseInt(e.target.value) })}
                                />
                            </div>

                            <div className="pt-6 border-t border-white/[0.03]">
                                <div
                                    className="flex items-center justify-between group cursor-pointer p-4 bg-white/[0.02] border border-white/[0.05] rounded-2xl hover:bg-white/[0.04] transition-all border-dashed"
                                    onClick={() => onUpdateSettings({ showTreeSearch: !settings.showTreeSearch })}
                                >
                                    <div className="flex flex-col gap-0.5">
                                        <span className="text-[11px] font-bold text-slate-300">实时结构检索</span>
                                        <span className="text-[9px] text-slate-600">全局逻辑节点生命感应</span>
                                    </div>
                                    <div className={`transition-all duration-500 ${settings.showTreeSearch ? 'text-cyan-500 scale-110' : 'text-slate-700'}`}>
                                        {settings.showTreeSearch ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-6 border-t border-white/[0.03] bg-black/30">
                    <div className="flex flex-col gap-3">
                        <div className="text-[9px] font-bold text-slate-600 uppercase tracking-widest mb-1">系统操作指令</div>
                        <Shortcut label="映射部署" keys={['Ctrl', 'S']} />
                        <Shortcut label="特征搜索" keys={['Ctrl', 'F']} />
                        <Shortcut label="逻辑回溯" keys={['Ctrl', 'Z']} />
                        <Shortcut label="面板侧切" keys={['Ctrl', 'B']} />
                    </div>
                </div>
            </div>
        </div>
    );
});

/**
 * 现实编辑器组件 - 核心逻辑控制中心（统一版本）
 */
export const Edit: React.FC<EditProps> = ({ initialData, onSave }) => {
    // === UI 状态 ===
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [rightPanel, setRightPanel] = useState<'tree' | 'settings'>('tree');
    const [showSearch, setShowSearch] = useState(false);
    const [showReplace, setShowReplace] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [replaceQuery, setReplaceQuery] = useState("");
    const [caseSensitive, setCaseSensitive] = useState(false);
    const [notification, setNotification] = useState<{ msg: string, isError: boolean, action?: { label: string, onClick: () => void } } | null>(null);
    const [cursorPath, setCursorPath] = useState<string>("root");
    const [currentLineIndex, setCurrentLineIndex] = useState(0);

    // === Refs ===
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const highlightRef = useRef<HTMLDivElement>(null);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const draftTimerRef = useRef<any>(null);

    // === 辅助工具 ===
    const showToast = useCallback((msg: string, isError = false, action?: { label: string, onClick: () => void }) => {
        setNotification({ msg, isError, action });
        setTimeout(() => setNotification(null), action ? 10000 : 4000);
    }, []);

    // === 编辑器设置 ===
    const [editorSettings, setEditorSettings] = useState<EditorSettings>(() => {
        const saved = localStorage.getItem('REALITY_EDITOR_SETTINGS');
        return saved ? JSON.parse(saved) : {
            fontSize: 12,
            lineHeight: 22,
            fontFamily: 'Consolas, Monaco, "Andale Mono", "Ubuntu Mono", monospace',
            showTreeSearch: true
        };
    });

    useEffect(() => {
        localStorage.setItem('REALITY_EDITOR_SETTINGS', JSON.stringify(editorSettings));
    }, [editorSettings]);

    // === 核心状态管理 ===
    const {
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
    } = useStateEditor({
        'initialState': initialData.initialState,
        'history': initialData.history
    });

    // 性能优化：延迟渲染高亮内容
    const deferredContent = useDeferredValue(activeBuffer.content);

    const restoreDraft = useCallback(() => {
        const rawDraft = localStorage.getItem('REALITY_EDITOR_DRAFT');
        if (rawDraft) {
            try {
                const draft = JSON.parse(rawDraft);
                updateContent('initialState', draft.initialState, true);
                updateContent('history', draft.history, true);
                showToast("历史碎片已成功缝合，进度已同步");
            } catch {
                showToast("量子纠缠解析失败：草稿数据已损坏", true);
            }
        }
    }, [updateContent, showToast]);

    // 草稿保存逻辑 - 防抖处理
    useEffect(() => {
        if (draftTimerRef.current) clearTimeout(draftTimerRef.current);
        draftTimerRef.current = setTimeout(() => {
            const draft = {
                initialState: buffers['initialState'].content,
                history: buffers['history'].content,
                timestamp: Date.now()
            };
            localStorage.setItem('REALITY_EDITOR_DRAFT', JSON.stringify(draft));
        }, 2000);
        return () => clearTimeout(draftTimerRef.current);
    }, [buffers]);

    // 加载草稿提示
    useEffect(() => {
        const rawDraft = localStorage.getItem('REALITY_EDITOR_DRAFT');
        if (rawDraft) {
            try {
                const draft = JSON.parse(rawDraft);
                if (Date.now() - draft.timestamp < 1000 * 60 * 60) {
                    showToast("检测到上次未同步的现实记录", false, { label: "还原", onClick: restoreDraft });
                }
            } catch { }
        }
    }, []);

    // 搜索定位
    const performSearch = useCallback((direction: 'next' | 'prev' = 'next', queryToUse?: string) => {
        const el = textareaRef.current;
        const query = queryToUse || searchQuery;
        if (!el || !query) return;

        const val = el.value;
        const searchVal = caseSensitive ? val : val.toLowerCase();
        const searchStr = caseSensitive ? query : query.toLowerCase();

        const index = direction === 'next'
            ? searchVal.indexOf(searchStr, el.selectionEnd)
            : searchVal.lastIndexOf(searchStr, el.selectionStart - 1);

        if (index !== -1) {
            el.focus();
            el.setSelectionRange(index, index + query.length);
            const line = val.substring(0, index).split('\n').length;
            scrollContainerRef.current?.scrollTo({
                top: (line - 7) * 22,
                behavior: 'smooth'
            });
        } else {
            showToast("未探测到匹配的逻辑特征", true);
        }
    }, [searchQuery, caseSensitive, showToast]);

    const performReplace = useCallback(() => {
        const el = textareaRef.current;
        if (!el) return;

        const start = el.selectionStart;
        const end = el.selectionEnd;
        const val = el.value;

        if (val.substring(start, end) === searchQuery) {
            const newVal = val.substring(0, start) + replaceQuery + val.substring(end);
            updateContent(activeBufferKey, newVal, true);
            setTimeout(() => {
                el.setSelectionRange(start, start + replaceQuery.length);
                el.focus();
            }, 0);
        } else {
            performSearch('next');
        }
    }, [activeBufferKey, searchQuery, replaceQuery, updateContent, performSearch]);

    const handleReplaceAll = useCallback(() => {
        const newVal = activeBuffer.content.split(searchQuery).join(replaceQuery);
        updateContent(activeBufferKey, newVal, true);
        showToast("全量宏替换完成，现实已重构");
    }, [activeBuffer.content, activeBufferKey, searchQuery, replaceQuery, updateContent, showToast]);

    // 插入逻辑
    const insertTerm = useCallback((text: string, offset = 0) => {
        const el = textareaRef.current;
        if (!el) return;
        const start = el.selectionStart;
        const end = el.selectionEnd;
        const val = el.value;
        const newVal = val.substring(0, start) + text + val.substring(end);
        updateContent(activeBufferKey, newVal, true);
        setTimeout(() => {
            el.selectionStart = el.selectionEnd = start + text.length + offset;
            el.focus();
        }, 0);
    }, [activeBufferKey, updateContent]);

    // TAB 补全逻辑
    const handleTabCompletion = useCallback(() => {
        const el = textareaRef.current;
        if (!el) return false;

        const pos = el.selectionStart;
        const val = el.value;

        const before = val.substring(0, pos);
        const match = before.match(/([a-zA-Z_]+)$/);

        if (match) {
            const keyword = match[1].toLowerCase();
            const completion = COMPLETIONS[keyword];

            if (completion) {
                const uniqueId = Math.random().toString(36).substring(2, 7);
                const textToInsert = completion.replace(/\$\{id\}/g, uniqueId);

                const startPos = pos - match[1].length;
                const newVal = val.substring(0, startPos) + textToInsert + val.substring(pos);

                updateContent(activeBufferKey, newVal, true);

                setTimeout(() => {
                    const newPos = startPos + textToInsert.indexOf(': "') + 3;
                    el.setSelectionRange(newPos, newPos);
                    el.focus();
                }, 0);
                return true;
            }
        }
        return false;
    }, [activeBufferKey, updateContent]);

    // 快捷键映射
    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
        const el = textareaRef.current;
        if (!el) return;

        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            handleSave();
            return;
        }

        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            setShowSearch(true);
            setTimeout(() => searchInputRef.current?.focus(), 50);
            return;
        }

        if ((e.ctrlKey || e.metaKey) && (e.key === 'b' || e.key === 'B')) {
            e.preventDefault();
            setIsSidebarOpen(!isSidebarOpen);
            return;
        }

        if ((e.ctrlKey || e.metaKey) && e.key === 'h') {
            e.preventDefault();
            setShowSearch(true);
            setShowReplace(true);
            return;
        }

        if ((e.ctrlKey || e.metaKey)) {
            if (e.key === 'z') { e.preventDefault(); undo(activeBufferKey); return; }
            if (e.key === 'y') { e.preventDefault(); redo(activeBufferKey); return; }
        }

        if (e.key === 'Tab') {
            e.preventDefault();
            const completed = handleTabCompletion();
            if (!completed) {
                insertTerm('  ');
            }
            return;
        }

        if (e.key === 'Enter') {
            e.preventDefault();
            const start = el.selectionStart;
            const lineStart = el.value.lastIndexOf('\n', start - 1) + 1;
            const currentLine = el.value.substring(lineStart, start);
            const indentMatch = currentLine.match(/^\s*/);
            const indent = indentMatch ? indentMatch[0] : "";
            const extraIndent = /[\[{]$/.test(currentLine.trim()) ? '  ' : '';
            insertTerm('\n' + indent + extraIndent);
            return;
        }

        const pairs: Record<string, string> = { '{': '}', '[': ']', '"': '"' };
        if (pairs[e.key]) {
            e.preventDefault();
            insertTerm(e.key + pairs[e.key], -1);
            return;
        }
    }, [activeBufferKey, undo, redo, insertTerm, handleTabCompletion, isSidebarOpen]);

    // 保存逻辑
    const handleSave = useCallback(() => {
        if (!activeBuffer.isValid) {
            showToast("监测到逻辑噪声，部署通道受阻", true);
            return;
        }
        try {
            const finalData = {
                ...initialData,
                initialState: JSON.parse(buffers['initialState'].content),
                history: JSON.parse(buffers['history'].content)
            };
            onSave(finalData);
            localStorage.removeItem('REALITY_EDITOR_DRAFT');
            showToast("逻辑已固化，系统现实已更新", false);
        } catch (e) {
            showToast("解析协议崩溃：无法固化非法数据流", true);
        }
    }, [buffers, activeBuffer.isValid, initialData, onSave, showToast]);

    // 更新光标路径显示
    const updatePath = useCallback(() => {
        const el = textareaRef.current;
        if (!el) return;
        const pos = el.selectionStart;
        const text = el.value;
        const linesBefore = text.substring(0, pos).split('\n');
        const currentLine = linesBefore.length;
        const currentCol = pos - text.lastIndexOf('\n', pos - 1);

        setCurrentLineIndex(currentLine - 1);

        let semanticPath = "root";
        try {
            const beforeText = text.substring(0, pos);
            const keyMatches = Array.from(beforeText.matchAll(/"([^"]+)":\s*[\{\[]/g));
            if (keyMatches.length > 0) {
                const pathParts = [];
                for (let i = keyMatches.length - 1; i >= 0; i--) {
                    pathParts.unshift(keyMatches[i][1]);
                    if (pathParts.length >= 3) break;
                }
                semanticPath = "root." + pathParts.join(".");
            }
        } catch { }

        setCursorPath(`${semanticPath} [L:${currentLine} C:${currentCol}]`);
    }, []);

    // 精准树导航
    const handleNavigate = useCallback((path: string, key: string) => {
        const el = textareaRef.current;
        const container = scrollContainerRef.current;
        const highlight = highlightRef.current;
        if (!el || !container) return;

        const val = el.value;
        const parts = path.split('.');
        let searchPos = 0;

        for (const part of parts) {
            if (part === 'root') continue;
            const keyToFind = `"${part}":`;
            const index = val.indexOf(keyToFind, searchPos);
            if (index !== -1) {
                searchPos = index;
            } else {
                const leafIndex = val.indexOf(`"${key}":`, searchPos);
                if (leafIndex !== -1) {
                    searchPos = leafIndex;
                }
                break;
            }
        }

        el.focus();
        el.setSelectionRange(searchPos, searchPos + key.length + 2);

        const line = val.substring(0, searchPos).split('\n').length;

        let targetTop = (line - 7) * editorSettings.lineHeight;
        try {
            const highlighterEl = highlight?.querySelector('[data-highlighter-root]');
            const lineEl = highlighterEl?.children[line - 1] as HTMLElement;
            if (lineEl && lineEl.offsetTop !== undefined) {
                targetTop = lineEl.offsetTop - (container.clientHeight / 3);
            }
        } catch (e) {
            console.warn("无法定位物理行坐标:", e);
        }

        container.scrollTo({
            top: targetTop,
            behavior: 'smooth'
        });

        setCurrentLineIndex(line - 1);
    }, [editorSettings.lineHeight]);

    // 计算衍生量
    const treeData = useMemo(() => {
        if (!activeBuffer.isValid) return null;
        try { return JSON.parse(deferredContent); } catch { return null; }
    }, [deferredContent, activeBuffer.isValid]);

    const lineCount = useMemo(() => deferredContent.split('\n').length, [deferredContent]);
    const sizeDisplay = useMemo(() => {
        const size = new Blob([deferredContent]).size;
        return size > 1024 ? `${(size / 1024).toFixed(1)} KB` : `${size} B`;
    }, [deferredContent]);

    return (
        <div className="fixed inset-0 z-[200] flex flex-col bg-[#020408] text-slate-300 font-sans animate-in fade-in duration-700 overflow-hidden select-none selection:bg-cyan-500/20">
            <Header />

            <Toolbar
                activeBufferKey={activeBufferKey as any}
                setActiveBufferKey={setActiveBufferKey as any}
                undo={() => undo(activeBufferKey)}
                redo={() => redo(activeBufferKey)}
                canUndo={activeBuffer.historyIndex > 0}
                canRedo={activeBuffer.historyIndex < activeBuffer.history.length - 1}
                onFormat={() => format(activeBufferKey)}
                onMinify={() => minify(activeBufferKey)}
                onCopyAll={() => { navigator.clipboard.writeText(activeBuffer.content); showToast("全量数据流已克隆至剪接板"); }}
                showSearch={showSearch}
                toggleSearch={() => setShowSearch(!showSearch)}
                rightPanel={rightPanel as any}
                setRightPanel={setRightPanel as any}
                isSidebarOpen={isSidebarOpen}
                toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            />

            {showSearch && (
                <div className="absolute top-32 left-1/2 -translate-x-1/2 z-[100] w-full max-w-xl animate-in slide-in-from-top-4 fade-in duration-300">
                    <div className="mx-6 p-1 bg-white/[0.03] backdrop-blur-3xl border border-white/[0.08] rounded-3xl shadow-[0_30px_60px_rgba(0,0,0,0.6)]">
                        <SearchBox
                            searchQuery={searchQuery}
                            setSearchQuery={setSearchQuery}
                            replaceQuery={replaceQuery}
                            setReplaceQuery={setReplaceQuery}
                            showReplace={showReplace}
                            setShowReplace={setShowReplace}
                            caseSensitive={caseSensitive}
                            setCaseSensitive={setCaseSensitive}
                            onSearch={performSearch}
                            onReplace={performReplace}
                            onReplaceAll={handleReplaceAll}
                            onClose={() => setShowSearch(false)}
                            searchInputRef={searchInputRef}
                        />
                    </div>
                </div>
            )}

            <div className="flex-1 flex overflow-hidden bg-[#04060b]">
                <Editor
                    content={activeBuffer.content}
                    onChange={(val) => { updateContent(activeBufferKey, val); setTimeout(updatePath, 0); }}
                    onBlur={() => updateContent(activeBufferKey, activeBuffer.content, true)}
                    onKeyDown={(e) => { handleKeyDown(e); setTimeout(updatePath, 0); }}
                    onClick={updatePath}
                    onKeyUp={updatePath}
                    textareaRef={textareaRef}
                    scrollContainerRef={scrollContainerRef}
                    highlightRef={highlightRef}
                    cursorPath={cursorPath}
                    isValid={activeBuffer.isValid}
                    settings={editorSettings}
                    currentLineIndex={currentLineIndex}
                />

                <Sidebar
                    isSidebarOpen={isSidebarOpen}
                    rightPanel={rightPanel as any}
                    setRightPanel={setRightPanel as any}
                    treeData={treeData}
                    onInsertSnippet={insertTerm}
                    onNavigateTree={handleNavigate}
                    onValueChange={(path, val) => setPathValue(activeBufferKey, path, val)}
                    settings={editorSettings}
                    onUpdateSettings={(s) => setEditorSettings(prev => ({ ...prev, ...s }))}
                />
            </div>

            <Footer
                isValid={activeBuffer.isValid}
                isDirty={activeBuffer.isDirty}
                error={activeBuffer.error}
                sizeDisplay={sizeDisplay}
                lineCount={lineCount}
                onSave={handleSave}
            />

            {notification && (
                <div
                    className={`fixed bottom-20 left-1/2 -translate-x-1/2 px-6 py-4 rounded-3xl backdrop-blur-3xl border shadow-[0_20px_50px_rgba(0,0,0,0.8)] flex items-center gap-4 z-[300] animate-in fade-in slide-in-from-bottom-8 duration-500
                        ${notification.isError ? 'bg-red-950/40 border-red-500/30 text-red-100' : 'bg-cyan-950/40 border-cyan-500/30 text-cyan-100'}`}
                >
                    <div className={`p-2 rounded-xl flex-shrink-0 ${notification.isError ? 'bg-red-500/20 text-red-500' : 'bg-cyan-500/20 text-cyan-500'}`}>
                        {notification.isError ? <AlertTriangle size={18} /> : (notification.action ? <Info size={18} /> : <Check size={18} />)}
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-[120px]">
                        <span className="text-[12px] font-black tracking-tight leading-none uppercase opacity-40">System Message</span>
                        <span className="text-[11px] font-medium leading-tight">{notification.msg}</span>
                    </div>
                    {notification.action && (
                        <button
                            onClick={(e) => { e.stopPropagation(); notification.action?.onClick(); setNotification(null); }}
                            className="ml-2 px-4 py-2 bg-white/10 hover:bg-cyan-500 hover:text-black border border-white/10 rounded-xl text-[10px] font-black uppercase transition-all shadow-lg active:scale-95"
                        >
                            {notification.action.label}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};
