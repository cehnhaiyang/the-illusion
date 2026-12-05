import React, { useRef, useState, useEffect } from 'react';
import {
    Activity, Clock, Shield, Zap, Brain, Sparkles, Target, Skull, Backpack,
    Volume2, VolumeX, Monitor, Terminal, Download, Upload, Save,
    Image as ImageIcon, Layout, Globe, Sun, Box, Type, Navigation,
    CheckCircle2, ArrowRight, Eye, MousePointer2, Search, Hand, Loader2,
    Lock, Unlock, Plus, Trash2, ChevronDown, ChevronUp, X
} from 'lucide-react';
import { AppSettings, ProviderConfig, GameStatus, ActionLog, LocationExit, Interaction, Interactable, Item } from '../../meta/interface';
import { ViewMode } from '../../meta/type';

// =============================================================================
// 工具函数 (Shared helpers)
// =============================================================================

/** 从堆叠物品记录中取出 [名称, 数量] */
const getItemEntry = (item: Item): [string, number] => {
    const name = Object.keys(item)[0];
    return [name, item[name]];
};

/** 判断背包中是否持有指定物品 */
const hasItem = (inventory: Item[] | undefined, key?: string): boolean => {
    if (!key || !inventory) return false;
    return inventory.some(item => Object.keys(item).includes(key));
};

const FOCUS_RING = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50';

// =============================================================================
// 通用展示原子组件 (Shared presentational atoms)
// =============================================================================

/** 区块小标题：图标 + 文案 + 可选右侧内容 */
const SectionLabel: React.FC<{
    icon: React.ElementType;
    iconClassName?: string;
    right?: React.ReactNode;
    bordered?: boolean;
    children: React.ReactNode;
}> = ({ icon: Icon, iconClassName = '', right, bordered = false, children }) => (
    <h4 className={`flex items-center justify-between text-[10px] font-mono text-gray-500 uppercase mb-3 tracking-wider ${bordered ? 'border-b border-gray-800 pb-1' : ''}`}>
        <span className="flex items-center gap-2">
            <Icon size={12} className={iconClassName} />
            {children}
        </span>
        {right}
    </h4>
);

/** 空状态提示文案 */
const EmptyHint: React.FC<{ icon?: React.ElementType; children: React.ReactNode; className?: string }> = ({ icon: Icon, children, className = '' }) => (
    <span className={`text-[10px] text-gray-600 italic flex items-center gap-1.5 ${className}`}>
        {Icon && <Icon size={10} />}
        {children}
    </span>
);

/** 物品堆叠标签：无 onClick 时为静态展示，有 onClick 时为可拾取按钮 */
const ItemChip: React.FC<{ name: string; count: number; onClick?: () => void }> = ({ name, count, onClick }) => {
    const Tag = (onClick ? 'button' : 'div') as 'button' | 'div';
    return (
        <Tag
            onClick={onClick}
            className={
                onClick
                    ? `group flex items-center gap-2 px-3 py-2 bg-gray-900/60 border border-gray-800 hover:border-yellow-500/50 rounded-md transition-all hover:bg-gray-900/80 hover:shadow-lg hover:shadow-yellow-900/10 hover:scale-[1.03] active:scale-100 ${FOCUS_RING}`
                    : 'flex items-center gap-1.5 bg-gradient-to-r from-gray-900 to-gray-900/80 border border-gray-800 px-2.5 py-1.5 rounded-md text-xs text-gray-300 truncate cursor-default hover:border-gray-600 hover:bg-gray-850 transition-all duration-200 hover:shadow-sm'
            }
        >
            {onClick && <Hand size={12} className="text-gray-500 group-hover:text-yellow-400 transition-colors" />}
            <span className={onClick ? 'text-xs text-gray-300 group-hover:text-yellow-100' : undefined}>{name}</span>
            <span className="text-[10px] text-gray-500">×{count}</span>
        </Tag>
    );
};

/** 属性徽章 (STR/DEX/INT/CHA) */
const StatBadge: React.FC<{ label: string; value: number; icon: React.ElementType; color: string; delay: number }> = ({ label, value, icon: Icon, color, delay }) => (
    <div className={`flex flex-col items-center bg-gradient-to-b from-gray-900/90 to-gray-950/90 p-2 rounded-lg border border-gray-800 backdrop-blur-sm hover:border-gray-700 hover:scale-105 transition-all duration-300 cursor-default card-highlight stagger-${delay}`}>
        <Icon size={13} className={`mb-1 ${color} drop-shadow-sm`} />
        <span className="text-[9px] font-mono text-gray-500 tracking-widest">{label}</span>
        <span className="text-sm font-bold text-gray-200 tabular-nums">{value}</span>
    </div>
);

/** 通用滑块轨道：音量 / 亮度共用 */
const SliderTrack: React.FC<{
    value: number;
    min: number;
    max: number;
    step: number;
    percent: number;
    fillClassName: string;
    trackClassName?: string;
    onChange: (v: number) => void;
}> = ({ value, min, max, step, percent, fillClassName, trackClassName = 'w-full', onChange }) => (
    <div className={`relative h-1 bg-gray-800 rounded-full group-hover:bg-gray-700 transition-colors ${trackClassName}`}>
        <div className={`h-full rounded-full absolute left-0 transition-all duration-300 ${fillClassName}`} style={{ width: `${Math.max(0, Math.min(100, percent))}%` }} />
        <input
            type="range" min={min} max={max} step={step}
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
    </div>
);

// =============================================================================
// Action Log 悬浮窗
// =============================================================================

const LOG_DOT_STYLE: Record<ActionLog['type'], string> = {
    success: 'bg-green-500 ring-green-500/30',
    warning: 'bg-yellow-500 ring-yellow-500/30',
    danger: 'bg-red-500 ring-red-500/30',
    info: 'bg-gray-500 ring-gray-500/30',
};

const LOG_LINE_STYLE: Record<ActionLog['type'], string> = {
    success: 'bg-green-500',
    warning: 'bg-yellow-500',
    danger: 'bg-red-500',
    info: 'bg-gray-600',
};

interface LogProps {
    logs: ActionLog[];
    onClear?: () => void;
}

export const Log: React.FC<LogProps> = ({ logs, onClear }) => {
    const [position, setPosition] = useState({ x: 20, y: 80 });
    const [isDragging, setIsDragging] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const dragStartRef = useRef({ x: 0, y: 0 });
    const scrollRef = useRef<HTMLDivElement>(null);

    // 自动滚动到底部
    useEffect(() => {
        if (scrollRef.current && !isCollapsed) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [logs, isCollapsed]);

    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        dragStartRef.current = { x: e.clientX - position.x, y: e.clientY - position.y };
    };

    useEffect(() => {
        if (!isDragging) return;

        const handleMouseMove = (e: MouseEvent) => {
            const newX = Math.min(Math.max(0, e.clientX - dragStartRef.current.x), window.innerWidth - 300);
            const newY = Math.min(Math.max(0, e.clientY - dragStartRef.current.y), window.innerHeight - 50);
            setPosition({ x: newX, y: newY });
        };
        const handleMouseUp = () => setIsDragging(false);

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging]);

    if (logs.length === 0) return null;

    return (
        <div
            className={`
        fixed z-[60] flex flex-col
        bg-gray-950/85 backdrop-blur-xl border border-gray-700/50 rounded-xl shadow-2xl
        transition-all duration-300
        ${isDragging ? 'cursor-grabbing select-none shadow-primary-500/20 scale-[1.02] border-primary-500/30' : 'shadow-black/50 hover:shadow-black/70'}
      `}
            style={{
                left: position.x,
                top: position.y,
                width: isCollapsed ? 'auto' : '320px',
                maxHeight: isCollapsed ? 'auto' : '400px'
            }}
        >
            {/* Header Bar */}
            <div
                className="flex items-center justify-between px-3 py-2.5 bg-gradient-to-r from-gray-900/95 to-gray-900/85 border-b border-gray-800 rounded-t-xl cursor-grab active:cursor-grabbing group relative overflow-hidden"
                onMouseDown={handleMouseDown}
            >
                <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary-500/20 to-transparent" />
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-gray-400 group-hover:text-primary-400 transition-colors">
                    <Terminal size={12} className="animate-pulse-slow" />
                    <span className="tracking-wider">ACTION_LOG</span>
                    {!isCollapsed && <span className="text-gray-600 px-1.5 py-0.5 bg-gray-800 rounded-md text-[10px] tabular-nums">{logs.length}</span>}
                </div>

                <div className="flex items-center gap-1" onMouseDown={e => e.stopPropagation()}>
                    <button
                        onClick={() => setIsCollapsed(!isCollapsed)}
                        className={`p-1 hover:bg-gray-800 text-gray-500 hover:text-white rounded-md transition-colors ${FOCUS_RING}`}
                        aria-label={isCollapsed ? '展开日志' : '收起日志'}
                    >
                        {isCollapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                    </button>
                    {!isCollapsed && onClear && (
                        <button
                            onClick={onClear}
                            className={`p-1 hover:bg-red-900/30 text-gray-500 hover:text-red-400 rounded-md transition-colors ${FOCUS_RING}`}
                            title="清空日志"
                            aria-label="清空日志"
                        >
                            <X size={14} />
                        </button>
                    )}
                </div>
            </div>

            {/* Content Area */}
            {!isCollapsed && (
                <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2 no-scrollbar font-mono text-[11px] leading-relaxed" style={{ minHeight: '100px' }}>
                    {logs.map((log) => (
                        <div key={log.id} className="flex gap-2 animate-fade-in-up group/log hover:bg-white/[0.02] rounded-md px-1.5 py-1 -mx-1.5 transition-colors">
                            <div className="mt-1 flex-shrink-0 flex flex-col items-center">
                                <div className={`w-1.5 h-1.5 rounded-full ring-2 ring-offset-1 ring-offset-gray-950 ${LOG_DOT_STYLE[log.type]}`} />
                                <div className={`w-px flex-1 mt-1 opacity-20 ${LOG_LINE_STYLE[log.type]}`} />
                            </div>
                            <div className="text-gray-300 break-words opacity-90 flex-1 min-w-0">{log.content}</div>
                            <div className="ml-auto text-[9px] text-gray-700 group-hover/log:text-gray-500 flex-shrink-0 transition-colors tabular-nums">
                                {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </div>
                        </div>
                    ))}
                    <div className="h-px w-full bg-gradient-to-r from-transparent via-gray-800 to-transparent my-2 opacity-30 animate-pulse-slow" />
                </div>
            )}
        </div>
    );
};

// =============================================================================
// Display 主组件所需 Props
// =============================================================================

interface DisplayProps {
    status: GameStatus;
    currentView: ViewMode;
    onToggleView: (mode: ViewMode) => void;
    hasStarted: boolean;

    isMuted: boolean;
    onToggleMute: () => void;
    volume: number;
    onVolumeChange: (val: number) => void;
    brightness: number;
    onBrightnessChange: (val: number) => void;

    onSend: (text: string) => void;
    isLoading: boolean;
    placeholder?: string;

    isSettingsOpen: boolean;
    onOpenSettings: () => void;
    onCloseSettings: () => void;
    settings: AppSettings;
    onUpdateSettings: (newSettings: AppSettings) => void;

    onExportSave: () => Promise<void>;
    onImportSave: (file: File) => Promise<void>;

    actionLogs: ActionLog[];
    onMove: (direction: string, exit?: LocationExit) => void;
    onUnlock?: (exit: LocationExit) => void;
    onInteract: (cmd: string) => void;
    onLocalInteract: (objId: string, interaction: Interaction) => void;

    onGenerateLocationImage?: () => Promise<void>;
    onGenerateInteractableModel?: (id: string) => Promise<void>;

    isGeneratingLocationImg?: boolean;
    generating3DIds?: Set<string>;
}

// =============================================================================
// 出口按钮 / 交互物体卡片 (独立拆分，减少主渲染函数体积)
// =============================================================================

const ExitButton: React.FC<{
    exit: LocationExit;
    isKnown: boolean;
    inventory: Item[];
    onMove: (direction: string, exit?: LocationExit) => void;
    onUnlock?: (exit: LocationExit) => void;
}> = ({ exit, isKnown, inventory, onMove, onUnlock }) => {
    const hasKey = !!exit.unlock && hasItem(inventory, exit.unlock.key);
    const isLocked = !!exit.unlock && !hasKey;

    return (
        <button
            onClick={() => {
                if (exit.unlock) {
                    if (hasKey && onUnlock) onUnlock(exit);
                } else {
                    onMove(exit.direction, exit);
                }
            }}
            disabled={isLocked}
            className={`
                relative group flex flex-col items-start p-3 rounded-lg border transition-all duration-300 text-left overflow-hidden ${FOCUS_RING}
                ${exit.unlock
                    ? hasKey
                        ? 'bg-gradient-to-br from-yellow-900/20 to-yellow-950/10 border-yellow-700/50 hover:bg-yellow-900/30 hover:border-yellow-500 cursor-pointer shadow-lg shadow-yellow-900/10'
                        : 'bg-red-950/10 border-red-900/20 opacity-50 cursor-not-allowed'
                    : 'bg-gradient-to-br from-gray-800/30 to-gray-900/20 border-gray-700/50 hover:bg-gray-800/60 hover:border-primary-500/50 hover:shadow-lg hover:shadow-primary-900/10 hover:scale-[1.02]'
                }
            `}
        >
            <div className="flex items-center justify-between w-full mb-1">
                <span className={`text-xs font-bold ${exit.unlock ? (hasKey ? 'text-yellow-400' : 'text-red-400') : 'text-gray-200 group-hover:text-white'}`}>
                    {exit.direction}
                </span>
                {exit.unlock ? (
                    hasKey ? (
                        <div className="flex items-center gap-1 text-[9px] px-1.5 py-0.5 bg-yellow-950/50 text-yellow-400 rounded border border-yellow-900/30 font-bold animate-pulse">
                            <Unlock size={8} /> UNLOCK
                        </div>
                    ) : (
                        <div className="flex items-center gap-1 text-[9px] px-1.5 py-0.5 bg-red-950/50 text-red-400 rounded border border-red-900/30">
                            <Lock size={8} /> LOCKED
                        </div>
                    )
                ) : isKnown ? (
                    <CheckCircle2 size={10} className="text-primary-500/50" />
                ) : (
                    <ArrowRight size={10} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-primary-400" />
                )}
            </div>
            <span className="text-[10px] text-gray-500 truncate w-full group-hover:text-gray-400 transition-colors">
                {exit.target.name}
            </span>
        </button>
    );
};

const INTERACTABLE_STATE_STYLE: Record<string, string> = {
    locked: 'bg-red-950/30 border-red-500/30 text-red-400',
    active: 'bg-green-950/30 border-green-500/30 text-green-400',
};

const InteractableCard: React.FC<{
    obj: Interactable;
    inventory: Item[];
    is3DGen: boolean;
    onGenerateInteractableModel?: (id: string) => Promise<void>;
    onLocalInteract: (objId: string, interaction: Interaction) => void;
}> = ({ obj, inventory, is3DGen, onGenerateInteractableModel, onLocalInteract }) => {
    const stateStyle = INTERACTABLE_STATE_STYLE[obj.state] || 'bg-gray-800/30 border-gray-600/30 text-gray-400';

    return (
        <div className="group bg-gradient-to-br from-gray-900/50 to-gray-950/30 border border-gray-800 rounded-lg p-3 hover:border-gray-700 transition-all duration-300 relative border-l-2 border-l-primary-500/20 hover:border-l-primary-500/50 card-highlight">
            <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-200">{obj.name}</span>

                    {!obj.modelUrl && obj.modelPrompt && onGenerateInteractableModel && (
                        <button
                            onClick={() => onGenerateInteractableModel(obj.id)}
                            disabled={is3DGen}
                            className={`text-gray-600 hover:text-emerald-400 transition-colors disabled:opacity-50 ${FOCUS_RING}`}
                            title="生成3D模型"
                            aria-label="生成3D模型"
                        >
                            {is3DGen ? <Loader2 size={12} className="animate-spin" /> : <Box size={12} />}
                        </button>
                    )}
                </div>
                <span className={`text-[9px] px-2 py-0.5 rounded-full border font-mono transition-all duration-500 uppercase tracking-wider ${stateStyle}`}>
                    {obj.state}
                </span>
            </div>

            {obj.modelUrl && (
                <div className="mb-3 rounded overflow-hidden border border-gray-700/50 bg-black/50 aspect-square relative">
                    {/* @ts-ignore - model-viewer 是自定义元素 */}
                    <model-viewer
                        src={obj.modelUrl}
                        alt={obj.name}
                        auto-rotate
                        camera-controls
                        shadow-intensity="1"
                        background-color="#000"
                        style={{ width: '100%', height: '100%' }}
                    />
                    <div className="absolute top-1 right-1 px-1.5 py-0.5 bg-emerald-900/80 text-emerald-200 text-[9px] rounded font-bold">3D</div>
                </div>
            )}

            <p className="text-[10px] text-gray-500 mb-3 leading-relaxed transition-all duration-300 line-clamp-2 group-hover:line-clamp-none group-hover:text-gray-400">
                {obj.description}
            </p>

            <div className="flex flex-wrap gap-2">
                {(obj.interactions || []).map((action, idx) => {
                    const times = action.times ?? Infinity;
                    const isDisabled = times <= 0 || (!!action.requiredItem && !hasItem(inventory, action.requiredItem));

                    return (
                        <button
                            key={idx}
                            onClick={() => !isDisabled && onLocalInteract(obj.id, action)}
                            disabled={isDisabled}
                            title={isDisabled ? `缺少: ${action.requiredItem}` : action.label}
                            className={`
                                flex items-center gap-1.5 px-2.5 py-1.5 rounded text-[10px] transition-all border ${FOCUS_RING}
                                ${isDisabled
                                    ? 'bg-gray-800/50 border-gray-800 text-gray-600 cursor-not-allowed'
                                    : 'bg-gray-800 hover:bg-gray-700 hover:border-gray-500 border-gray-700 text-gray-300'
                                }
                            `}
                        >
                            {isDisabled && <Lock size={8} className="mr-0.5" />}
                            {!isDisabled && <MousePointer2 size={10} />}
                            <span className="truncate max-w-[120px]">{action.label}</span>
                        </button>
                    );
                })}
                {(!obj.interactions || obj.interactions.length === 0) && (
                    <EmptyHint icon={CheckCircle2}>无更多交互</EmptyHint>
                )}
            </div>
        </div>
    );
};

// =============================================================================
// AI 模型 / Provider 设置面板
// =============================================================================

const PROVIDER_LABELS: Record<string, string> = {
    agent2api: 'Agent2API',
    pollinations: 'Pollinations (Flux)',
    tripo: 'Tripo AI',
};

const formatProviderLabel = (name: string): string =>
    PROVIDER_LABELS[name.toLowerCase()] || (name ? name.charAt(0).toUpperCase() + name.slice(1) : '');

const getProvidersByModality = (
    settings: AppSettings,
    modality: 'text' | 'image' | 'threeD'
): ProviderConfig[] => {
    if (modality === 'image') return settings.image.providers;
    return settings[modality];
};

const setProvidersByModality = (
    settings: AppSettings,
    modality: 'text' | 'image' | 'threeD',
    providers: ProviderConfig[]
): AppSettings => {
    if (modality === 'image') {
        return { ...settings, image: { ...settings.image, providers } };
    }
    return { ...settings, [modality]: providers };
};

const ModelProviderSettings: React.FC<{
    modality: 'text' | 'image' | 'threeD';
    localSettings: AppSettings;
    updateLocal: (fn: (prev: AppSettings) => AppSettings) => void;
    providerOptions: { value: string, label: string }[];
    canChangeProvider?: boolean;
    showModelId?: boolean;
    extraContent?: React.ReactNode;
}> = ({ modality, localSettings, updateLocal, providerOptions, canChangeProvider = true, showModelId = false, extraContent }) => {
    const providers = getProvidersByModality(localSettings, modality);
    const activeConf: ProviderConfig = providers[0] || { name: '', apiKey: [], model: [] };
    const activeProvider = activeConf.name;

    const handleProviderChange = (selectedName: string) => {
        updateLocal(s => {
            const list = getProvidersByModality(s, modality);
            const idx = list.findIndex(p => p.name === selectedName);
            if (idx <= 0) return s;
            const reordered = [list[idx], ...list.slice(0, idx), ...list.slice(idx + 1)];
            return setProvidersByModality(s, modality, reordered);
        });
    };

    const updateConf = (updater: (conf: ProviderConfig) => ProviderConfig) => {
        updateLocal(s => {
            const list = getProvidersByModality(s, modality);
            if (list.length === 0) return s;
            const nextList = [updater(list[0]), ...list.slice(1)];
            return setProvidersByModality(s, modality, nextList);
        });
    };

    return (
        <div className="space-y-3 animate-fade-in">
            <div className="flex flex-col gap-1">
                <label className="text-[10px] text-gray-500 font-bold">PROVIDER</label>
                <select
                    disabled={!canChangeProvider}
                    value={activeProvider}
                    onChange={(e) => handleProviderChange(e.target.value)}
                    className={`w-full bg-gray-950 border border-gray-800 rounded px-2 py-1.5 text-xs text-gray-300 outline-none ${FOCUS_RING} ${canChangeProvider ? 'focus:border-primary-500' : 'cursor-not-allowed text-gray-500'}`}
                >
                    {providerOptions.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
            </div>

            <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center">
                    <label className="text-[10px] text-gray-500 font-bold">{activeProvider.toUpperCase()} API KEYS</label>
                    <button
                        onClick={() => updateConf(c => ({ ...c, apiKey: [...c.apiKey, ''] }))}
                        className={`p-1 hover:bg-gray-800 rounded text-gray-400 hover:text-primary-500 transition-colors ${FOCUS_RING}`}
                        aria-label="新增 API Key"
                    >
                        <Plus size={12} />
                    </button>
                </div>
                {(activeConf.apiKey.length ? activeConf.apiKey : ['']).map((key: string, index: number) => (
                    <div key={index} className="flex gap-2">
                        <input
                            type="password"
                            value={key}
                            onChange={(e) => {
                                const val = e.target.value;
                                updateConf(c => {
                                    const keys = c.apiKey.length ? [...c.apiKey] : [''];
                                    keys[index] = val;
                                    return { ...c, apiKey: keys };
                                });
                            }}
                            className={`w-full bg-gray-950 border border-gray-800 rounded px-2 py-1.5 text-xs text-gray-300 font-mono outline-none focus:border-primary-500 placeholder-gray-700 ${FOCUS_RING}`}
                            placeholder={`Key ${index + 1}`}
                        />
                        <button
                            onClick={() => {
                                updateConf(c => {
                                    const keys = c.apiKey.length ? [...c.apiKey] : [''];
                                    if (keys.length > 1) keys.splice(index, 1);
                                    else keys[0] = '';
                                    return { ...c, apiKey: keys };
                                });
                            }}
                            className={`p-1.5 hover:bg-red-900/30 border border-transparent hover:border-red-500/50 rounded text-gray-500 hover:text-red-400 transition-colors ${FOCUS_RING}`}
                            aria-label="删除该 Key"
                        >
                            <Trash2 size={12} />
                        </button>
                    </div>
                ))}
            </div>

            {showModelId && (
                <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-gray-500 font-bold">MODEL ID</label>
                    <select
                        value={activeConf.model[0] || ''}
                        onChange={(e) => {
                            const val = e.target.value;
                            updateConf(c => ({
                                ...c,
                                model: [val, ...c.model.filter(m => m !== val)]
                            }));
                        }}
                        className={`w-full bg-gray-950 border border-gray-800 rounded px-2 py-1.5 text-xs text-gray-300 outline-none focus:border-primary-500 ${FOCUS_RING}`}
                    >
                        {activeConf.model.map((modelId: string) => <option key={modelId} value={modelId}>{modelId}</option>)}
                    </select>
                </div>
            )}

            {extraContent}
        </div>
    );
};

// =============================================================================
// 静态配置数据 (View 切换 / Config Tabs)
// =============================================================================

const VIEW_MODES: { mode: ViewMode; icon: React.ElementType; activeClass: string; title: string }[] = [
    { mode: 'PLAY', icon: Monitor, activeClass: 'text-primary-400', title: '游戏视图' },
    { mode: 'EDIT', icon: Terminal, activeClass: 'text-yellow-400', title: '状态编辑器' },
    { mode: 'READ', icon: Type, activeClass: 'text-blue-400', title: '叙事阅读' },
];

const CONFIG_TABS: { key: 'text' | 'image' | '3d'; icon: React.ElementType; label: string }[] = [
    { key: 'text', icon: Type, label: 'Text' },
    { key: 'image', icon: ImageIcon, label: 'Image' },
    { key: '3d', icon: Box, label: '3D' },
];

// =============================================================================
// Display 主组件
// =============================================================================

export const Display: React.FC<DisplayProps> = ({
    status,
    currentView,
    onToggleView,
    isMuted,
    volume,
    onToggleMute,
    onVolumeChange,
    brightness,
    onBrightnessChange,
    settings,
    onUpdateSettings,
    onExportSave,
    onImportSave,
    onMove,
    onUnlock,
    onInteract,
    onLocalInteract,
    onGenerateLocationImage,
    onGenerateInteractableModel,
    isGeneratingLocationImg = false,
    generating3DIds = new Set()
}) => {
    // === Settings 表单状态（纯 UI 状态，保留在组件内） ===
    const [localSettings, setLocalSettings] = useState<AppSettings>(settings);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [isConfigOpen, setIsConfigOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<'text' | 'image' | '3d'>('text');

    const fileInputRef = useRef<HTMLInputElement>(null);

    // 外部 settings 变更时同步到本地表单
    useEffect(() => {
        if (!hasUnsavedChanges) {
            setLocalSettings(settings);
        }
    }, [settings, hasUnsavedChanges]);

    const handleSaveSettings = () => {
        onUpdateSettings(localSettings);
        setHasUnsavedChanges(false);
    };

    const updateLocal = (fn: (prev: AppSettings) => AppSettings) => {
        setLocalSettings(prev => fn(prev));
        setHasUnsavedChanges(true);
    };

    const handleExport = async () => {
        try {
            await onExportSave();
        } catch (e) {
            alert("导出失败");
        }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            await onImportSave(file);
            if (fileInputRef.current) fileInputRef.current.value = '';
        } catch (err) {
            alert("无法解析存档文件");
        }
    };

    if (!status?.worldMap) {
        return <div className="flex items-center justify-center h-full text-gray-700 font-mono text-xs uppercase tracking-widest animate-pulse">Initializing System...</div>;
    }

    const currentLoc = status.worldMap[status.currentLocation];
    const inventory = status.inventory || [];
    const hpPercent = Math.max(0, Math.min(100, (status.hp / status.maxHp) * 100));

    const statsConfig = [
        { label: 'STR', value: status.stats?.str || 0, icon: Shield, color: 'text-red-400' },
        { label: 'DEX', value: status.stats?.dex || 0, icon: Zap, color: 'text-yellow-400' },
        { label: 'INT', value: status.stats?.int || 0, icon: Brain, color: 'text-blue-400' },
        { label: 'CHA', value: status.stats?.cha || 0, icon: Sparkles, color: 'text-purple-400' },
    ];

    return (
        <div className="flex flex-col h-full bg-gray-950 border-l border-gray-800 shadow-2xl overflow-hidden font-sans z-30 relative">
            {/* 顶部装饰光条 */}
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary-500/30 to-transparent z-50" />

            {/* === SCROLLABLE AREA (Header + Content) === */}
            <div className="flex-1 overflow-y-auto no-scrollbar relative">

                {/* === Header Section === */}
                <div className="p-5 border-b border-gray-800 bg-gray-950/50 backdrop-blur-sm relative overflow-hidden">
                    {currentLoc?.imageUrl && (
                        <div className="absolute inset-0 z-0">
                            <img src={currentLoc.imageUrl} className="w-full h-full object-cover opacity-25 blur-sm mask-linear-fade" alt="location_bg" />
                            <div className="absolute inset-0 bg-gradient-to-b from-gray-950/70 via-gray-950/60 to-gray-950" />
                            <div className="absolute inset-0 bg-gradient-to-r from-primary-900/10 to-transparent" />
                        </div>
                    )}

                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <Activity size={18} className={hpPercent < 30 ? "text-red-500 animate-pulse" : "text-emerald-500"} />
                                <div className="flex flex-col">
                                    <div className="h-2 w-28 bg-gray-800/80 rounded-full overflow-hidden ring-1 ring-gray-700/50">
                                        <div
                                            className={`h-full transition-all duration-500 rounded-full ${hpPercent < 30 ? 'bg-gradient-to-r from-red-600 to-red-400 hp-glow-red' : 'bg-gradient-to-r from-emerald-600 to-emerald-400 hp-glow-green'}`}
                                            style={{ width: `${hpPercent}%` }}
                                        />
                                    </div>
                                    <span className="text-[10px] text-gray-500 font-mono mt-1 tracking-wider">HP {status.hp} / {status.maxHp}</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-1.5 bg-gray-900/80 rounded-lg px-2.5 py-1.5 border border-gray-800 card-highlight">
                                <Clock size={12} className="text-primary-400 animate-pulse-slow" />
                                <span className="text-xs font-mono text-gray-300 tracking-wide">{status.time}</span>
                            </div>
                        </div>

                        <div className="mb-4">
                            <div className="flex items-center justify-between mb-1">
                                <div className="flex items-center gap-2 text-[10px] text-gray-500 font-mono uppercase tracking-widest">
                                    <Globe size={10} />
                                    Current Location
                                </div>
                                {currentLoc?.visualPrompt && onGenerateLocationImage && (
                                    <button
                                        onClick={onGenerateLocationImage}
                                        disabled={isGeneratingLocationImg}
                                        className={`
                                        flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold tracking-wide transition-all border ${FOCUS_RING}
                                        ${isGeneratingLocationImg
                                                ? 'bg-gray-800 border-gray-700 text-gray-500 cursor-not-allowed'
                                                : 'bg-primary-900/30 border-primary-500/30 text-primary-300 hover:bg-primary-500 hover:text-white hover:border-primary-400'
                                            }
                                    `}
                                    >
                                        <ImageIcon size={10} />
                                        {isGeneratingLocationImg ? 'RENDERING...' : 'VISUALIZE'}
                                    </button>
                                )}
                            </div>
                            <h2 className="text-lg font-bold text-gray-100 leading-tight drop-shadow-md">
                                {currentLoc?.name || "Unknown"}
                            </h2>
                            {currentLoc?.imageUrl && (
                                <div className="mt-3 w-full rounded-lg overflow-hidden border border-gray-700/50 relative group cursor-pointer shadow-lg">
                                    <img src={currentLoc.imageUrl} className="w-full h-auto block transition-transform duration-700 group-hover:scale-105" alt="Location Visual" />
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors pointer-events-none" />
                                    <div className="absolute inset-0 ring-1 ring-inset ring-white/10 pointer-events-none" />
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-4 gap-2">
                            {statsConfig.map((stat, idx) => <StatBadge key={stat.label} {...stat} delay={idx + 1} />)}
                        </div>
                    </div>
                </div>

                {/* === Main Content === */}
                <div className="p-5 space-y-6">
                    {currentLoc && (
                        <div className="animate-fade-in-up">
                            {/* 出口导航 */}
                            <div className="mb-6">
                                <SectionLabel icon={Navigation} iconClassName="text-primary-400">Available Exits</SectionLabel>
                                <div className="grid grid-cols-2 gap-2">
                                    {(currentLoc.exits || []).map((exit, idx) => (
                                        <ExitButton
                                            key={idx}
                                            exit={exit}
                                            isKnown={!!exit.target.id && !!status.worldMap?.[exit.target.id]}
                                            inventory={inventory}
                                            onMove={onMove}
                                            onUnlock={onUnlock}
                                        />
                                    ))}
                                    {(!currentLoc.exits || currentLoc.exits.length === 0) && (
                                        <EmptyHint className="col-span-full py-2 text-xs">四周似乎没有明显的出口...</EmptyHint>
                                    )}
                                </div>
                            </div>

                            {/* 环境物体 */}
                            {(currentLoc.interactables || []).length > 0 && (
                                <div className="mb-6">
                                    <SectionLabel icon={Eye} iconClassName="text-blue-400">Points of Interest</SectionLabel>
                                    <div className="grid grid-cols-1 gap-3">
                                        {currentLoc.interactables.map((obj) => (
                                            <InteractableCard
                                                key={obj.id}
                                                obj={obj}
                                                inventory={inventory}
                                                is3DGen={generating3DIds.has(obj.id)}
                                                onGenerateInteractableModel={onGenerateInteractableModel}
                                                onLocalInteract={onLocalInteract}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* 地面物品 */}
                            <div>
                                <SectionLabel icon={Search} iconClassName="text-yellow-400">Ground Items</SectionLabel>
                                <div className="flex flex-wrap gap-2">
                                    {(currentLoc.items || []).length > 0 ? currentLoc.items.map((item, idx) => {
                                        const [itemName, itemCount] = getItemEntry(item);
                                        return (
                                            <ItemChip
                                                key={idx}
                                                name={itemName}
                                                count={itemCount}
                                                onClick={() => onInteract(`拾取 ${itemName}`)}
                                            />
                                        );
                                    }) : <EmptyHint>地面上空空如也。</EmptyHint>}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 背包 */}
                    <div>
                        <SectionLabel icon={Backpack} bordered right={<span>{inventory.length} items</span>}>Inventory</SectionLabel>
                        <div className="flex flex-wrap gap-2">
                            {inventory.length > 0 ? inventory.map((item, i) => {
                                const [itemName, itemCount] = getItemEntry(item);
                                return <ItemChip key={i} name={itemName} count={itemCount} />;
                            }) : <div className="w-full text-center py-2"><EmptyHint className="justify-center text-xs">背包空空如也</EmptyHint></div>}
                        </div>
                    </div>

                    {/* 状态效果 + 目标 */}
                    <div className="space-y-2 pb-4">
                        {(status.statusEffects || []).length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                {status.statusEffects.map((effect, i) => (
                                    <span key={i} className="inline-flex items-center gap-1 px-2 py-1 bg-red-950/30 border border-red-500/20 rounded text-[10px] text-red-300">
                                        <Skull size={10} /> {effect}
                                    </span>
                                ))}
                            </div>
                        )}
                        <div className="bg-gradient-to-br from-gray-900/60 to-gray-950/40 p-3.5 rounded-lg border border-gray-800 card-highlight relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-primary-500/40 via-primary-500/20 to-transparent rounded-full" />
                            <div className="flex items-center gap-2 mb-1.5 pl-2">
                                <Target size={12} className="text-primary-400" />
                                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Objective</span>
                            </div>
                            <div className="text-xs text-gray-200 leading-relaxed opacity-90 pl-2">{status.goal}</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* === Footer System & Config === */}
            <div className="p-4 border-t border-gray-800 bg-gray-950 relative z-40">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1 bg-gray-900 rounded-lg p-1 border border-gray-800">
                        {VIEW_MODES.map(({ mode, icon: Icon, activeClass, title }) => (
                            <button
                                key={mode}
                                onClick={() => onToggleView(mode)}
                                className={`p-1.5 rounded transition-all ${FOCUS_RING} ${currentView === mode ? `bg-gray-800 ${activeClass} shadow-inner` : 'text-gray-500 hover:text-gray-300'}`}
                                title={title}
                                aria-label={title}
                            >
                                <Icon size={14} />
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 group bg-gray-900 rounded-full px-2 py-1 border border-gray-800 hover:border-gray-700 transition-colors">
                            <button onClick={onToggleMute} className={`transition-colors ${isMuted ? 'text-red-400' : 'text-gray-400 hover:text-white'} ${FOCUS_RING}`} aria-label={isMuted ? '取消静音' : '静音'}>
                                {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                            </button>
                            <SliderTrack
                                value={volume} min={0} max={1} step={0.05}
                                percent={isMuted ? 0 : volume * 100}
                                fillClassName={isMuted ? 'bg-red-500/30' : 'bg-primary-500'}
                                trackClassName="w-16"
                                onChange={onVolumeChange}
                            />
                        </div>

                        <button
                            onClick={() => setIsConfigOpen(!isConfigOpen)}
                            className={`p-1.5 rounded hover:bg-gray-900 transition-colors ${FOCUS_RING} ${isConfigOpen ? 'text-primary-400 bg-gray-900' : 'text-gray-400'}`}
                            title="设置与存档"
                            aria-label="设置与存档"
                        >
                            <Layout size={16} />
                        </button>
                    </div>
                </div>

                {/* Config Popup */}
                {isConfigOpen && (
                    <div className="absolute bottom-full left-0 right-0 bg-gray-900 border-t border-gray-800 p-0 shadow-2xl animate-scale-in origin-bottom z-50 flex flex-col max-h-[500px] overflow-hidden">
                        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-primary-500/30 to-transparent flex-shrink-0" />

                        {/* Tabs */}
                        <div className="flex border-b border-gray-800 flex-shrink-0">
                            {CONFIG_TABS.map(({ key, icon: Icon, label }) => (
                                <button
                                    key={key}
                                    onClick={() => setActiveTab(key)}
                                    className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider transition-colors ${FOCUS_RING} ${activeTab === key ? 'text-primary-400 bg-gray-800/50 border-b-2 border-primary-500' : 'text-gray-500 hover:text-gray-300'}`}
                                >
                                    <Icon size={12} className="inline mr-1" /> {label}
                                </button>
                            ))}
                        </div>

                        <div className="p-4 space-y-4 overflow-y-auto no-scrollbar">
                            {activeTab === 'text' && (
                                <ModelProviderSettings
                                    modality="text"
                                    localSettings={localSettings}
                                    updateLocal={updateLocal}
                                    providerOptions={localSettings.text.map(p => ({
                                        value: p.name,
                                        label: formatProviderLabel(p.name)
                                    }))}
                                    canChangeProvider={localSettings.text.length > 1}
                                    showModelId={true}
                                />
                            )}

                            {activeTab === 'image' && (
                                <ModelProviderSettings
                                    modality="image"
                                    localSettings={localSettings}
                                    updateLocal={updateLocal}
                                    providerOptions={localSettings.image.providers.map(p => ({
                                        value: p.name,
                                        label: formatProviderLabel(p.name)
                                    }))}
                                    canChangeProvider={localSettings.image.providers.length > 1}
                                    extraContent={
                                        <label className="flex items-center gap-2 cursor-pointer group mt-2">
                                            <input
                                                type="checkbox"
                                                checked={localSettings.image.autoGeneration}
                                                onChange={(e) => updateLocal(s => ({ ...s, image: { ...s.image, autoGeneration: e.target.checked } }))}
                                                className="rounded bg-gray-800 border-gray-700 text-primary-600 focus:ring-0"
                                            />
                                            <span className="text-xs text-gray-300 group-hover:text-white transition-colors">Auto Generate Scene Images</span>
                                        </label>
                                    }
                                />
                            )}

                            {activeTab === '3d' && (
                                <ModelProviderSettings
                                    modality="threeD"
                                    localSettings={localSettings}
                                    updateLocal={updateLocal}
                                    providerOptions={localSettings.threeD.map(p => ({
                                        value: p.name,
                                        label: formatProviderLabel(p.name)
                                    }))}
                                    canChangeProvider={localSettings.threeD.length > 1}
                                    extraContent={<div className="text-[10px] text-gray-500 italic">* Generates .glb models from interactables.</div>}
                                />
                            )}

                            <div className="h-px bg-gray-800 my-2" />

                            {/* Common Settings */}
                            <div className="flex flex-col gap-1">
                                <label className="flex items-center gap-2 text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                                    <Globe size={12} className="text-blue-500" />
                                    Global Proxy
                                </label>
                                <input
                                    type="text"
                                    value={localSettings.proxyEndpoint || ''}
                                    onChange={(e) => updateLocal(s => ({ ...s, proxyEndpoint: e.target.value }))}
                                    className={`w-full bg-gray-950 border border-gray-800 rounded px-2 py-1.5 text-xs text-gray-300 font-mono outline-none focus:border-primary-500 placeholder-gray-700 ${FOCUS_RING}`}
                                    placeholder="e.g. 7890 or 127.0.0.1:7890"
                                />
                                <span className="text-[9px] text-gray-600">
                                    Current Proxy: {localSettings.proxyEndpoint ? (localSettings.proxyEndpoint.includes(':') ? localSettings.proxyEndpoint : `127.0.0.1:${localSettings.proxyEndpoint}`) : 'Direct Connection (None)'}
                                </span>
                            </div>

                            <div className="flex items-center gap-2 w-full pr-1 mt-2">
                                <Sun size={12} className="text-gray-500" />
                                <SliderTrack
                                    value={brightness} min={0.5} max={2.0} step={0.05}
                                    percent={((brightness - 0.5) / 1.5) * 100}
                                    fillClassName="bg-yellow-500/50"
                                    onChange={onBrightnessChange}
                                />
                            </div>

                            <div className="flex justify-between items-center pt-2">
                                <div className="flex gap-2">
                                    <button onClick={handleExport} className={`p-1.5 text-gray-400 hover:text-green-400 bg-gray-950 rounded border border-gray-800 hover:bg-gray-900 transition-colors ${FOCUS_RING}`} title="导出存档 (ZIP)" aria-label="导出存档"><Download size={14} /></button>
                                    <button onClick={() => fileInputRef.current?.click()} className={`p-1.5 text-gray-400 hover:text-blue-400 bg-gray-950 rounded border border-gray-800 hover:bg-gray-900 transition-colors ${FOCUS_RING}`} title="导入存档" aria-label="导入存档"><Upload size={14} /></button>
                                    <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".zip" className="hidden" />
                                </div>

                                <button
                                    onClick={handleSaveSettings}
                                    disabled={!hasUnsavedChanges}
                                    className={`
                                    px-3 py-1.5 rounded text-xs font-bold transition-all flex items-center gap-1.5 ${FOCUS_RING}
                                    ${hasUnsavedChanges ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/50 hover:bg-primary-500' : 'bg-gray-800 text-gray-500 cursor-default'}
                                `}
                                >
                                    <Save size={12} />
                                    Apply
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}