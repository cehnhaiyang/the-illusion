import React, { useEffect, useRef, useState, useLayoutEffect } from 'react';
import { Dices, ShieldAlert, Save, Image, Edit2, Trash2, RotateCcw, AlertTriangle, Activity, Backpack, Skull, Terminal, RefreshCw, Loader2, Sparkles, CornerDownLeft, Send } from 'lucide-react';
import { Role } from '../../meta/type';
import { DiceResult, GameUpdate, GameStatus, LocationExit, Interaction, ActionLog, Message } from '../../meta/interface';
import { AudioService } from '../../services';

// ==========================================
// Type Definitions
// ==========================================

interface MessageProps {
    msg: Message;
    index: number;
    totalMessages: number;
    actionLogs: ActionLog[];
    isLoading: boolean;
    currentStatus?: GameStatus;
    editingId: string | null;
    setEditingId: (id: string | null) => void;
    onMove?: (dir: string, exit?: LocationExit) => void;
    onInteract?: (cmd: string) => void;
    onLocalInteract?: (id: string, interaction: Interaction) => void;
    onEditMessage?: (id: string, newContent: string) => void;
    onDeleteMessage?: (id: string) => void;
    onRewindTo?: (id: string) => void;
    onRegenerate?: () => void;
}

interface EditableProps {
    content: string;
    onSave: (val: string) => void;
    isEditing: boolean;
    setIsEditing: (val: boolean) => void;
    textClassName?: string;
    children: any;
}

interface ActionsProps {
    onEdit: () => void;
    onRewind: () => void;
    onDelete: () => void;
    className?: string;
}

interface TypewriterProps {
    content: string;
    onComplete?: () => void;
    speed?: number;
}

interface DiceProps {
    data: DiceResult;
}

interface InteractProps {
    messages: Message[];
    actionLogs: ActionLog[];
    isLoading: boolean;
    currentStatus?: GameStatus;
    onMove?: (direction: string, exit?: LocationExit) => void;
    onInteract?: (cmd: string) => void;
    onLocalInteract?: (objId: string, interaction: Interaction) => void;
    onEditMessage?: (id: string, newContent: string) => void;
    onDeleteMessage?: (id: string) => void;
    onRewindTo?: (id: string) => void;
    onRegenerate?: () => void;
    onSend: (text: string) => void;
    inputPlaceholder?: string;
}

/**
 * StaticText - Renders static text with bold markdown support (**)
 */
const StaticText: React.FC<{ content: string }> = React.memo(({ content }) => {
    const parseContent = (text: string) => {
        const parts = text.split(/(\*\*.*?\*\*)/g);
        return parts.map((part, index) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return <span key={index} className="text-gray-100 font-bold drop-shadow-sm">{part.slice(2, -2)}</span>;
            }
            return part;
        });
    };
    return <div className="whitespace-pre-wrap">{parseContent(content)}</div>;
});

/**
 * EditableContent - Wrapper component that toggles between display and edit mode
 */
const EditableContent: React.FC<EditableProps> = ({
    content,
    onSave,
    isEditing,
    setIsEditing,
    textClassName,
    children
}) => {
    const [tempContent, setTempContent] = useState(content);

    useEffect(() => {
        setTempContent(content);
    }, [content]);

    if (isEditing) {
        return (
            <div className="w-full animate-fade-in">
                <textarea
                    value={tempContent}
                    onChange={(e) => setTempContent(e.target.value)}
                    className={`w-full bg-black/30 text-gray-200 border border-primary-500/50 rounded p-3 focus:outline-none focus:ring-1 focus:ring-primary-500 resize-y min-h-[100px] ${textClassName}`}
                />
                <div className="flex justify-end gap-2 mt-2">
                    <button
                        onClick={() => setIsEditing(false)}
                        className="px-3 py-1 text-xs text-gray-400 hover:text-white border border-gray-700 rounded hover:bg-gray-800"
                    >
                        取消
                    </button>
                    <button
                        onClick={() => {
                            onSave(tempContent);
                            setIsEditing(false);
                        }}
                        className="flex items-center gap-1 px-3 py-1 text-xs text-white bg-primary-600 hover:bg-primary-500 rounded shadow-lg shadow-primary-900/20"
                    >
                        <Save className="w-3 h-3" />
                        保存
                    </button>
                </div>
            </div>
        );
    }

    return <>{children}</>;
};

/**
 * MessageActions - Action buttons for editing, deleting, and rewinding messages
 */
const MessageActions: React.FC<ActionsProps> = ({ onEdit, onRewind, onDelete, className }) => {
    return (
        <div className={`
      flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10 bg-gray-950/80 backdrop-blur rounded-full px-2 py-1 border border-gray-800
      ${className || ''}
    `}>
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    onEdit();
                }}
                title="编辑内容"
                className="p-1.5 text-gray-500 hover:text-primary-400 hover:bg-gray-800 rounded transition"
            >
                <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    onDelete();
                }}
                title="删除此消息"
                className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-gray-800 rounded transition"
            >
                <Trash2 className="w-3.5 h-3.5" />
            </button>
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    onRewind();
                }}
                title="回退到此处"
                className="p-1.5 text-gray-500 hover:text-yellow-400 hover:bg-gray-800 rounded transition"
            >
                <RotateCcw className="w-3.5 h-3.5" />
            </button>
        </div>
    );
};

/**
 * ThinkingBlock - Collapsible block showing AI thinking process
 */
const ThinkingBlock: React.FC<{ content: string }> = React.memo(({ content }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="w-full my-2 px-4 sm:px-0">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="group flex items-center gap-2 opacity-40 hover:opacity-100 transition-opacity duration-200"
            >
                <Terminal className="w-3 h-3 text-primary-400" />
                <span className="text-[10px] font-mono text-primary-400/80 border-b border-dashed border-primary-500/30">
                    SYSTEM_THOUGHT_PROCESS {isOpen ? ':: OPEN' : ':: HIDDEN'}
                </span>
            </button>

            {isOpen && (
                <div className="mt-2 p-3 bg-gradient-to-br from-black/50 to-gray-950/30 rounded-lg border-l-2 border-primary-500/30 text-[10px] font-mono text-gray-400 overflow-x-auto shadow-inner animate-fade-in relative will-change-transform">
                    <div className="whitespace-pre-wrap leading-relaxed opacity-80 selection:bg-primary-900/50 selection:text-white">
                        {content}
                    </div>
                </div>
            )}
        </div>
    );
});

/**
 * GameImage - Lazy-loaded image component with loading state
 */
const GameImage: React.FC<{ src: string }> = React.memo(({ src }) => {
    const [loaded, setLoaded] = useState(false);
    return (
        <div className="relative w-full aspect-video rounded-lg overflow-hidden my-6 border border-white/5 bg-gray-900 group shadow-2xl animate-fade-in-up will-change-transform">
            {!loaded && (
                <div className="absolute inset-0 flex items-center justify-center text-gray-600 bg-gray-925 animate-pulse">
                    <Image className="w-8 h-8 opacity-20" />
                </div>
            )}
            <img
                src={src}
                alt="Scene"
                loading="lazy"
                decoding="async"
                className={`w-full h-full object-cover transition-all duration-700 ease-out will-change-transform ${loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-105'}`}
                onLoad={() => setLoaded(true)}
            />
            <div className="absolute inset-0 ring-1 ring-inset ring-white/10 pointer-events-none"></div>
        </div>
    );
});

/**
 * SystemUpdateBar - Displays game state changes (HP, items, effects)
 */
const SystemUpdateBar: React.FC<{ update: GameUpdate }> = React.memo(({ update }) => {
    const changes = React.useMemo(() => {
        const result: React.ReactNode[] = [];

        if (update.hpChange !== undefined && update.hpChange !== 0) {
            result.push(
                <div key="hp" className={`flex items-center gap-1.5 ${update.hpChange > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    <Activity size={12} />
                    <span className="font-mono font-bold">HP {update.hpChange > 0 ? '+' : ''}{update.hpChange}</span>
                </div>
            );
        }

        if (update.itemsToAdd && update.itemsToAdd.length > 0) {
            update.itemsToAdd.forEach(item => {
                result.push(
                    <div key={`add-${item.name}`} className="flex items-center gap-1.5 text-yellow-400">
                        <Backpack size={12} />
                        <span className="font-mono text-[10px]">+ {item.name} x{item.count}</span>
                    </div>
                );
            });
        }

        if (update.itemsToRemove && update.itemsToRemove.length > 0) {
            update.itemsToRemove.forEach(item => {
                result.push(
                    <div key={`rem-${item.name}`} className="flex items-center gap-1.5 text-gray-500 line-through">
                        <Backpack size={12} />
                        <span className="font-mono text-[10px]">- {item.name} x{item.count}</span>
                    </div>
                );
            });
        }

        if (update.effectsToAdd && update.effectsToAdd.length > 0) {
            update.effectsToAdd.forEach(ef => {
                result.push(
                    <div key={`eff-${ef}`} className="flex items-center gap-1.5 text-purple-400">
                        <Skull size={12} />
                        <span className="font-mono text-[10px]">{ef}</span>
                    </div>
                );
            });
        }

        return result;
    }, [update]);

    if (changes.length === 0) return null;

    return (
        <div className="flex flex-wrap items-center gap-3 mt-4 px-3 py-2.5 bg-gradient-to-r from-gray-950/50 to-gray-950/30 border border-gray-800 rounded-lg animate-fade-in w-fit max-w-full relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary-500/40 via-primary-500/20 to-transparent"></div>
            <div className="text-[9px] text-gray-600 font-mono uppercase tracking-wider mr-1 border-r border-gray-700 pr-2 pl-1">
                System Log
            </div>
            {changes}
        </div>
    );
});

/**
 * DiceCard - Animated dice roll display with success/failure indication
 */
const DiceCard: React.FC<DiceProps> = React.memo(({ data }) => {
    const [displayValue, setDisplayValue] = useState(1);
    const [isRolling, setIsRolling] = useState(true);

    useEffect(() => {
        const duration = 1000;
        const frames = 25;
        const intervalTime = duration / frames;
        let frame = 0;

        const interval = setInterval(() => {
            frame++;
            if (frame < frames) {
                setDisplayValue(Math.floor(Math.random() * 20) + 1);
            } else {
                setDisplayValue(data.rolled);
                setIsRolling(false);
                clearInterval(interval);
            }
        }, intervalTime);

        return () => clearInterval(interval);
    }, [data.rolled]);

    return (
        <div className="my-6 w-full max-w-sm relative group">
            <div className={`absolute -inset-1 bg-gradient-to-r ${data.success ? 'from-green-500/20 via-emerald-800/10 to-green-500/5' : 'from-red-500/20 via-orange-800/10 to-red-500/5'} rounded-xl blur-sm opacity-0 group-hover:opacity-60 transition-opacity duration-700`}></div>

            <div className={`
        relative overflow-hidden rounded-xl border backdrop-blur-md transition-all duration-500 will-change-transform
        flex items-center gap-4 p-4
        ${isRolling
                    ? 'bg-gray-900/90 border-gray-700'
                    : data.success
                        ? 'bg-green-950/20 border-green-500/30 shadow-[0_0_25px_rgba(16,185,129,0.12)]'
                        : 'bg-red-950/20 border-red-500/30 shadow-[0_0_25px_rgba(239,68,68,0.12)]'
                }
      `}>

                {isRolling && (
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-transparent h-full w-full animate-scan pointer-events-none will-change-transform"></div>
                )}

                <div className={`
          relative flex-shrink-0 w-14 h-14 flex items-center justify-center rounded-lg border transition-all duration-500 will-change-transform
          ${isRolling
                        ? 'bg-gray-800/50 border-gray-600'
                        : data.success
                            ? 'bg-green-900/30 border-green-500/50 rotate-[-5deg]'
                            : 'bg-red-900/30 border-red-500/50 rotate-[5deg]'
                    }
        `}>
                    <Dices className={`w-7 h-7 transition-colors duration-300 ${isRolling ? 'text-gray-400 animate-pulse' : data.success ? 'text-green-400' : 'text-red-400'
                        }`} />
                </div>

                {/* 文字信息 */}
                <div className="flex-1 min-w-0 z-10 flex flex-col justify-center">
                    <div className="flex justify-between items-center mb-1">
                        <span className="flex items-center gap-1.5 text-[10px] font-mono text-gray-500 uppercase tracking-widest">
                            <ShieldAlert size={10} />
                            Check Sequence
                        </span>
                    </div>

                    <h4 className="text-sm text-gray-200 font-sans tracking-wide truncate">{data.reason}</h4>

                    <div className="mt-2 flex items-center gap-3">
                        <div className={`text-2xl font-bold font-mono min-w-[2rem] text-center tracking-tighter ${isRolling ? 'text-gray-500' : data.success ? 'text-green-400' : 'text-red-400'
                            }`}>
                            {displayValue}
                        </div>

                        <div className="h-8 w-px bg-gray-700/50"></div>

                        <div className="flex flex-col">
                            <span className="text-[9px] text-gray-500 uppercase font-mono">Difficulty</span>
                            <span className="text-xs text-gray-400 font-mono">DC {data.threshold}</span>
                        </div>

                        {!isRolling && (
                            <div className={`ml-auto px-2.5 py-0.5 rounded-md text-[10px] font-bold tracking-widest border animate-fade-in ${data.success ? 'border-green-500/30 text-green-400 bg-green-500/10 shadow-[0_0_12px_rgba(16,185,129,0.15)]' : 'border-red-500/30 text-red-400 bg-red-500/10 shadow-[0_0_12px_rgba(239,68,68,0.15)]'
                                }`}>
                                {data.success ? 'PASSED' : 'FAILED'}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
});

/**
 * TypewriterText - Animated typewriter effect for text display
 */
const TypewriterText: React.FC<TypewriterProps> = React.memo(({ content, onComplete, speed = 20 }) => {
    const [displayedContent, setDisplayedContent] = useState('');
    const indexRef = useRef(0);
    const timerRef = useRef<number | null>(null);
    const soundTickRef = useRef(0);

    useEffect(() => {
        if (content.length < displayedContent.length) {
            setDisplayedContent('');
            indexRef.current = 0;
        }

        if (timerRef.current) clearInterval(timerRef.current);

        timerRef.current = window.setInterval(() => {
            if (indexRef.current < content.length) {
                const chunkSize = content.length > 500 ? 4 : content.length > 200 ? 3 : 2;
                const nextIndex = Math.min(indexRef.current + chunkSize, content.length);

                setDisplayedContent(content.slice(0, nextIndex));
                indexRef.current = nextIndex;

                soundTickRef.current += 1;
                if (soundTickRef.current % 4 === 0) {
                    AudioService.playTypewriter();
                }
            } else {
                if (timerRef.current) clearInterval(timerRef.current);
                if (onComplete) onComplete();
            }
        }, speed);

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [content, speed, onComplete]);

    const parseContent = React.useMemo(() => {
        const parts = displayedContent.split(/(\*\*.*?\*\*)/g);
        return parts.map((part, index) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={index} className="text-gray-100 font-bold drop-shadow-sm decoration-gray-500">{part.slice(2, -2)}</strong>;
            }
            return part;
        });
    }, [displayedContent]);

    return (
        <div className="whitespace-pre-wrap">
            {parseContent}
            {indexRef.current < content.length && (
                <span className="inline-block w-2 h-5 ml-0.5 bg-primary-500/80 animate-pulse align-sub shadow-[0_0_8px_rgba(139,92,246,0.8)]"></span>
            )}
        </div>
    );
});

/**
 * MessageItem - Individual message display with role-based styling
 * Handles USER and ASSISTANT/SYSTEM messages differently
 */
const MessageItem: React.FC<MessageProps> = React.memo(({
    msg,
    index,
    totalMessages,
    isLoading,
    editingId,
    setEditingId,
    onEditMessage,
    onDeleteMessage,
    onRewindTo,
    onRegenerate
}) => {
    const isLastMessage = index === totalMessages - 1;
    const showTypewriter = isLastMessage && msg.role === Role.ASSISTANT && !msg.isError;
    const isEditing = editingId === msg.id;

    // Extract delta update from state payload
    const deltaUpdate = (msg.statePayload?.type === 'DELTA' || msg.statePayload?.type === 'MANUAL')
        ? (msg.statePayload.data as GameUpdate)
        : null;

    // Render USER message
    // --------------------------------------------------------------------------------
    if (msg.role === Role.USER) {
        return (
            <div className="group relative flex justify-end px-4 my-4 animate-fade-in-up will-change-transform" style={{ contentVisibility: 'auto', containIntrinsicSize: '100px' }}>
                <div className="relative max-w-[90%] sm:max-w-[80%] w-full flex flex-col items-end">

                    {onEditMessage && onRewindTo && onDeleteMessage && !isLoading && (
                        <MessageActions
                            className="absolute top-0 right-full mr-2"
                            onEdit={() => setEditingId(msg.id)}
                            onRewind={() => onRewindTo(msg.id)}
                            onDelete={() => onDeleteMessage(msg.id)}
                        />
                    )}

                    <div className="w-full bg-gradient-to-br from-gray-800/80 to-gray-900 border-white/5 text-gray-100 px-5 py-3.5 rounded-2xl rounded-tr-sm shadow-lg relative border will-change-transform">
                        <div className="absolute top-0 left-4 right-4 h-[1px] bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
                        <EditableContent
                            content={msg.content}
                            isEditing={isEditing}
                            setIsEditing={(val) => setEditingId(val ? msg.id : null)}
                            onSave={(newVal) => onEditMessage && onEditMessage(msg.id, newVal)}
                            textClassName="text-sm"
                        >
                            <div className="text-[15px] font-medium leading-relaxed font-sans opacity-95 whitespace-pre-wrap">
                                {msg.content}
                            </div>
                        </EditableContent>
                    </div>
                    <div className="flex items-center justify-end gap-1.5 mt-1 mr-1 opacity-50">
                        <div className="text-[9px] text-gray-600 font-mono text-right">
                            USER_CMD
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Render ASSISTANT/SYSTEM message
    // --------------------------------------------------------------------------------
    return (
        <div className="group relative flex flex-col mb-8 animate-fade-in-up px-4 sm:px-8 will-change-transform" style={{ contentVisibility: 'auto', containIntrinsicSize: '200px' }}>

            {onEditMessage && onRewindTo && onDeleteMessage && !isLoading && (
                <MessageActions
                    className="absolute right-8 top-0"
                    onEdit={() => setEditingId(msg.id)}
                    onRewind={() => onRewindTo(msg.id)}
                    onDelete={() => onDeleteMessage(msg.id)}
                />
            )}

            <div className="absolute left-0 sm:left-4 top-2 bottom-2 w-0.5 bg-gradient-to-b from-transparent via-gray-800 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            {msg.thinking && <ThinkingBlock content={msg.thinking} />}

            {msg.isError && (
                <div className="mx-4 sm:mx-0 bg-red-950/20 border border-red-900/50 p-4 rounded-lg flex items-center gap-3 text-red-300 text-sm font-mono">
                    <AlertTriangle className="w-4 h-4" />
                    <span>ERROR_SIGNAL: {msg.content}</span>
                </div>
            )}

            {msg.dice && (
                <div className="flex justify-center sm:justify-start">
                    <DiceCard data={msg.dice} />
                </div>
            )}

            {!msg.isError && (
                <div className="relative max-w-5xl">
                    {msg.imageUrl && <GameImage src={msg.imageUrl} />}

                    {msg.content && (
                        <div className={`
              prose prose-invert max-w-none prose-first-letter
              text-[17px] sm:text-[18px] leading-8 sm:leading-[2.2rem] 
              font-serif tracking-wide
              selection:bg-primary-900/60
              ${msg.imageUrl ? 'mt-6' : ''}
              text-gray-300/90
            `}>
                            <EditableContent
                                content={msg.content}
                                isEditing={isEditing}
                                setIsEditing={(val) => setEditingId(val ? msg.id : null)}
                                onSave={(newVal) => onEditMessage && onEditMessage(msg.id, newVal)}
                                textClassName="font-serif text-[16px] leading-relaxed"
                            >
                                {showTypewriter ? (
                                    <TypewriterText
                                        content={msg.content}
                                        speed={20}
                                    />
                                ) : (
                                    <StaticText content={msg.content} />
                                )}
                            </EditableContent>
                        </div>
                    )}

                    {/* System update visualization */}
                    {deltaUpdate && (
                        <SystemUpdateBar update={deltaUpdate} />
                    )}

                    {isLastMessage && onRegenerate && !isLoading && (
                        <div className="mt-8 pt-4 border-t border-dashed border-gray-800 flex justify-end sm:justify-start">
                            <button
                                onClick={onRegenerate}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono text-gray-500 hover:text-primary-400 hover:bg-gray-900 border border-transparent hover:border-gray-800 transition-all"
                                title="重新生成当前回复 (Reroll)"
                            >
                                <RefreshCw className="w-3.5 h-3.5" />
                                <span>REROLL_SEQUENCE</span>
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
});

// ==========================================
// 输入框子组件
// ==========================================

/**
 * Input - 带命令历史的文本输入组件
 */
const Input: React.FC<{ onSend: (text: string) => void; isLoading: boolean; placeholder?: string; }> = ({ onSend, isLoading, placeholder = "决定你的命运..." }) => {
    const [input, setInput] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const [history, setHistory] = useState<string[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [tempInput, setTempInput] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const handleSubmit = (text: string = input) => {
        if (!text.trim() || isLoading) return;

        AudioService.playSend();

        setHistory(prev => {
            if (prev.length > 0 && prev[0] === text) return prev;
            return [text, ...prev].slice(0, 50);
        });
        setHistoryIndex(-1);

        onSend(text);
        setInput('');

        if (textareaRef.current) {
            textareaRef.current.style.height = '52px';
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
            return;
        }

        if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (history.length === 0) return;

            const newIndex = Math.min(historyIndex + 1, history.length - 1);
            if (historyIndex === -1) {
                setTempInput(input);
            }
            setHistoryIndex(newIndex);
            setInput(history[newIndex]);
        }

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (historyIndex === -1) return;

            const newIndex = historyIndex - 1;
            setHistoryIndex(newIndex);

            if (newIndex === -1) {
                setInput(tempInput);
            } else {
                setInput(history[newIndex]);
            }
        }
    };

    const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setInput(e.target.value);
        if (historyIndex !== -1) {
            setHistoryIndex(-1);
        }

        if (textareaRef.current) {
            textareaRef.current.style.height = '52px';
            textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
        }
    };

    return (
        <div className="flex-none z-50 px-4 pb-6 pt-2 bg-gradient-to-t from-gray-950 via-gray-950 to-transparent">
            <div className={`
                w-full bg-gray-900/90 backdrop-blur-xl border border-gray-800 rounded-xl
                transition-all duration-200 relative overflow-hidden will-change-transform
                ${isFocused ? 'bg-gray-900 shadow-[0_0_30px_rgba(124,58,237,0.1)] border-gray-700' : ''}
            `}>
                <div className={`absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary-500/40 to-transparent transition-opacity duration-300 ${isFocused ? 'opacity-100' : 'opacity-0'}`}></div>
                <div className="flex items-end p-2 gap-2">
                    <div className="relative flex-1 group">
                        <textarea
                            ref={textareaRef}
                            value={input}
                            onChange={handleInput}
                            onKeyDown={handleKeyDown}
                            onFocus={() => setIsFocused(true)}
                            onBlur={() => setIsFocused(false)}
                            disabled={isLoading}
                            placeholder={isLoading ? "命运正在流转..." : placeholder}
                            rows={1}
                            className="relative w-full bg-transparent text-gray-100 placeholder-gray-600 text-[16px] px-3 py-3 focus:outline-none resize-none max-h-32 disabled:opacity-50 disabled:cursor-not-allowed font-sans leading-relaxed"
                            style={{ minHeight: '48px' }}
                        />
                    </div>
                    <button
                        onClick={() => handleSubmit()}
                        disabled={!input.trim() || isLoading}
                        className={`
                            h-[48px] w-[48px] flex items-center justify-center rounded-lg transition-all duration-200 transform mb-[1px] will-change-transform
                            ${!input.trim() || isLoading
                                ? 'text-gray-600 cursor-not-allowed hover:bg-gray-800/50'
                                : 'bg-primary-600 hover:bg-primary-500 text-white shadow-lg shadow-primary-500/25 active:scale-95 hover:shadow-primary-500/40'
                            }
                        `}
                    >
                        {isLoading ? (
                            <Sparkles className="w-5 h-5 animate-pulse text-primary-200" />
                        ) : (
                            input.trim() ? <CornerDownLeft className="w-5 h-5 ml-0.5" /> : <Send className="w-5 h-5 ml-0.5 opacity-50" />
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

/**
 * Interact - 统一的交互组件，包含消息列表和输入框
 * 功能：
 * - 无限滚动加载历史消息
 * - 新消息自动滚动到底部
 * - 消息编辑、删除、回退
 * - 最新助手消息的打字机效果
 * - 命令历史记录
 */
export const Interact: React.FC<InteractProps> = ({
    messages,
    actionLogs,
    isLoading,
    currentStatus,
    onMove,
    onInteract,
    onLocalInteract,
    onEditMessage,
    onDeleteMessage,
    onRewindTo,
    onRegenerate,
    onSend,
    inputPlaceholder
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const bottomRef = useRef<HTMLDivElement>(null);
    const topSentinelRef = useRef<HTMLDivElement>(null);
    const prevScrollHeightRef = useRef<number>(0);
    const isHistoryLoadingRef = useRef(false);
    const autoScrollRef = useRef(true);

    const [editingId, setEditingId] = useState<string | null>(null);
    const [visibleCount, setVisibleCount] = useState(30);

    // Reset visible count when total messages decrease (game reset)
    useEffect(() => {
        if (messages.length <= 30) {
            setVisibleCount(30);
        }
    }, [messages.length]);

    // Calculate visible message slice
    const displayMessages = messages.slice(-visibleCount);
    const hasMoreHistory = messages.length > visibleCount;

    // Restore scroll position after loading history
    useLayoutEffect(() => {
        if (isHistoryLoadingRef.current && containerRef.current) {
            const newScrollHeight = containerRef.current.scrollHeight;
            const diff = newScrollHeight - prevScrollHeightRef.current;
            if (diff > 0) {
                containerRef.current.scrollTop += diff;
            }
            isHistoryLoadingRef.current = false;
        }
    }, [visibleCount]);

    // Top sentinel observer for loading history
    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && hasMoreHistory) {
                if (containerRef.current) {
                    isHistoryLoadingRef.current = true;
                    prevScrollHeightRef.current = containerRef.current.scrollHeight;
                    setVisibleCount(prev => prev + 20);
                }
            }
        }, { root: containerRef.current, threshold: 0.1 });

        const sentinel = topSentinelRef.current;
        if (sentinel) observer.observe(sentinel);

        return () => {
            if (sentinel) observer.unobserve(sentinel);
        };
    }, [hasMoreHistory]);

    // Monitor user scroll to determine auto-scroll behavior
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const handleScroll = () => {
            const { scrollTop, scrollHeight, clientHeight } = container;
            const isNearBottom = scrollHeight - scrollTop - clientHeight < 150;
            autoScrollRef.current = isNearBottom;
        };

        container.addEventListener('scroll', handleScroll, { passive: true });
        return () => container.removeEventListener('scroll', handleScroll);
    }, []);

    // Auto-scroll to bottom when new messages arrive (only if user is near bottom)
    useLayoutEffect(() => {
        if (!isHistoryLoadingRef.current && autoScrollRef.current) {
            bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages.length, isLoading]);

    return (
        <div className="flex flex-col h-full w-full">
            {/* 消息列表区域 */}
            <div ref={containerRef} className="flex-1 overflow-y-auto no-scrollbar scroll-smooth pt-4 h-full w-full relative">
                <div className="w-full mx-auto flex flex-col px-4 sm:px-6">

                    {/* 历史加载指示器 */}
                    {hasMoreHistory && (
                        <div ref={topSentinelRef} className="w-full py-4 flex justify-center items-center opacity-50">
                            <Loader2 className="w-5 h-5 animate-spin text-primary-500" />
                        </div>
                    )}

                    {displayMessages.map((msg, index) => (
                        <MessageItem
                            key={msg.id}
                            msg={msg}
                            index={index}
                            totalMessages={displayMessages.length}
                            actionLogs={actionLogs}
                            isLoading={isLoading}
                            currentStatus={currentStatus}
                            editingId={editingId}
                            setEditingId={setEditingId}
                            onMove={onMove}
                            onInteract={onInteract}
                            onLocalInteract={onLocalInteract}
                            onEditMessage={onEditMessage}
                            onDeleteMessage={onDeleteMessage}
                            onRewindTo={onRewindTo}
                            onRegenerate={onRegenerate}
                        />
                    ))}

                    {/* 加载指示器 */}
                    {isLoading && (
                        <div className="px-4 sm:px-8 py-6 flex items-center gap-3 will-change-transform">
                            <div className="flex gap-1.5 items-center">
                                <div className="w-2 h-2 bg-primary-400/80 rounded-full animate-pulse will-change-transform"></div>
                                <div className="w-2 h-2 bg-primary-400/50 rounded-full animate-pulse will-change-transform" style={{ animationDelay: '200ms' }}></div>
                                <div className="w-2 h-2 bg-primary-400/30 rounded-full animate-pulse will-change-transform" style={{ animationDelay: '400ms' }}></div>
                            </div>
                            <div className="h-0.5 w-16 bg-gradient-to-r from-primary-500/40 to-transparent rounded-full overflow-hidden">
                                <div className="h-full w-full bg-primary-400/60 animate-shimmer will-change-transform"></div>
                            </div>
                            <span className="text-xs font-mono text-primary-400/60 tracking-widest">CONSTRUCTING_REALITY</span>
                        </div>
                    )}

                    {/* 滚动锚点 */}
                    <div ref={bottomRef} className="h-4" />
                </div>
            </div>

            {/* 输入框区域 */}
            <Input
                onSend={onSend}
                isLoading={isLoading}
                placeholder={inputPlaceholder}
            />
        </div>
    );
};
