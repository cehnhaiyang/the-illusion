import React, { useMemo, useState, useEffect, useRef, useCallback } from 'react';
import { BookOpen, Minus, Plus, ArrowUp, Copy, Check, Clock, ChevronDown } from 'lucide-react';
import { Message } from '../../meta/interface';
import { Role } from '../../meta/type';

interface ReadProps {
    messages: Message[];
}

const FONT_SIZE_STEPS = [
    { id: 0, label: 'S', text: 'text-base sm:text-[17px]', leading: 'leading-[1.95]' },
    { id: 1, label: 'M', text: 'text-[17px] sm:text-[19px]', leading: 'leading-[2.15]' },
    { id: 2, label: 'L', text: 'text-[19px] sm:text-[21px]', leading: 'leading-[2.3]' },
    { id: 3, label: 'XL', text: 'text-[21px] sm:text-[23px]', leading: 'leading-[2.45]' },
] as const;

type FontFamily = 'serif' | 'sans';

const parseBold = (text: string): React.ReactNode[] => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={i} className="text-white font-semibold">{part.slice(2, -2)}</strong>;
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
    });
};

/**
 * Read - 全屏沉浸式叙事阅读模式
 * 仅呈现 SYSTEM / ASSISTANT 叙事正文，无标题与卡片包装。
 * 顶部工具栏默认隐藏，鼠标进入屏幕顶端时下滑显现，
 * 整合元信息、字体、字号、复制、滚动控件。
 */
export const Read: React.FC<ReadProps> = ({ messages }) => {
    const containerRef = useRef<HTMLDivElement>(null);

    const [fontSizeIdx, setFontSizeIdx] = useState<number>(2);
    const [fontFamily, setFontFamily] = useState<FontFamily>('serif');
    const [progress, setProgress] = useState(0);
    const [copied, setCopied] = useState(false);
    const [showToolbar, setShowToolbar] = useState(false);

    // 仅保留有效叙事条目（剔除玩家输入 / 错误 / 空内容；保留 system 叙事注入）
    const narrativeMessages = useMemo(() => {
        return messages.filter(msg =>
            !msg.isError &&
            msg.role !== Role.USER &&
            msg.content && msg.content.trim().length > 0
        );
    }, [messages]);

    const totalChars = useMemo(
        () => narrativeMessages.reduce((sum, m) => sum + m.content.length, 0),
        [narrativeMessages]
    );

    // 中文阅读速度约 300 字/分钟
    const readingMinutes = Math.max(1, Math.round(totalChars / 300));

    // 滚动进度
    const handleScroll = useCallback(() => {
        const el = containerRef.current;
        if (!el) return;
        const max = el.scrollHeight - el.clientHeight;
        const ratio = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0;
        setProgress(ratio);
    }, []);

    // 鼠标顶部热区触发工具栏（带 hysteresis 避免抖动）
    const handleMouseMove = useCallback((e: React.MouseEvent) => {
        const y = e.clientY;
        if (y < 60) setShowToolbar(true);
        else if (y > 110) setShowToolbar(false);
    }, []);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        el.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
        return () => el.removeEventListener('scroll', handleScroll);
    }, [handleScroll]);

    const scrollToTop = () => {
        containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const scrollToBottom = () => {
        const el = containerRef.current;
        if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    };

    const handleCopyAll = async () => {
        try {
            const text = narrativeMessages.map(m => m.content).join('\n\n');
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch { /* clipboard 不可用时静默失败 */ }
    };

    const fs = FONT_SIZE_STEPS[fontSizeIdx];
    const familyClass = fontFamily === 'serif' ? 'font-serif' : 'font-sans';

    return (
        <div
            ref={containerRef}
            onMouseMove={handleMouseMove}
            className="fixed inset-0 z-50 bg-gradient-to-b from-gray-950 via-gray-925 to-gray-950 overflow-y-auto animate-fade-in"
        >
            {/* 局部样式：增强型首字母下沉，与主题色发光呼应 */}
            <style>{`
                .read-dropcap::first-letter {
                    font-size: 2.6em;
                    font-weight: 700;
                    float: left;
                    line-height: 1;
                    padding: 6px 10px 0 0;
                    color: rgb(var(--primary-300));
                    text-shadow:
                        0 0 12px rgb(var(--primary-500) / 0.55),
                        0 0 28px rgb(var(--primary-500) / 0.25);
                }
            `}</style>

            {/* VFX: 顶部主题色柔光（档案唤起感） */}
            <div
                aria-hidden
                className="fixed top-0 inset-x-0 h-[40vh] z-0 pointer-events-none"
                style={{ background: 'radial-gradient(ellipse at top, rgb(var(--primary-500) / 0.06), transparent 60%)' }}
            />

            {/* VFX: 静态扫描线（终端复古质感） */}
            <div
                aria-hidden
                className="fixed inset-0 z-0 pointer-events-none opacity-[0.05] mix-blend-overlay"
                style={{
                    backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0, transparent 2px, rgba(0,0,0,0.6) 2px, rgba(0,0,0,0.6) 3px)',
                    contain: 'strict',
                    willChange: 'opacity'
                }}
            />

            {/* VFX: 微弱噪点（介质颗粒感） */}
            <div
                aria-hidden
                className="fixed inset-0 z-0 pointer-events-none opacity-[0.04] mix-blend-soft-light"
                style={{
                    backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='nf'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23nf)'/%3E%3C/svg%3E\")",
                    contain: 'strict',
                    willChange: 'opacity'
                }}
            />

            {/* 顶部阅读进度条（常驻，亦作为工具栏触发暗示） */}
            <div className="fixed top-0 left-0 right-0 h-[2px] z-[70] bg-gray-900/30 pointer-events-none">
                <div
                    className="relative h-full bg-gradient-to-r from-primary-500/60 via-primary-400 to-primary-500/60 shadow-[0_0_8px_rgb(var(--primary-500)/0.5)] transition-[width] duration-150 ease-out will-change-[width]"
                    style={{ width: `${progress * 100}%` }}
                >
                    {/* 末端发光头：随进度滑动的光点 */}
                    {progress > 0.003 && (
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-primary-300 shadow-[0_0_8px_rgb(var(--primary-500)/0.9),0_0_18px_rgb(var(--primary-500)/0.5)] animate-pulse" />
                    )}
                </div>
            </div>

            {/* 隐藏式顶部工具栏：鼠标进入屏幕顶端时下滑显现 */}
            <div
                onMouseEnter={() => setShowToolbar(true)}
                onMouseLeave={() => setShowToolbar(false)}
                className={`fixed top-0 left-0 right-0 z-[65] backdrop-blur-xl bg-gray-950/75 border-b border-white/5 shadow-lg shadow-black/30 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${showToolbar ? 'translate-y-0' : '-translate-y-full'}`}
            >
                <div className="max-w-6xl mx-auto px-4 sm:px-8 py-2.5 flex items-center justify-between gap-4">
                    {/* 左：元信息 */}
                    <div className="flex items-center gap-3 text-[10px] font-mono text-gray-500 uppercase tracking-wider min-w-0 overflow-hidden">
                        <span className="flex items-center gap-1.5 text-primary-300">
                            <BookOpen size={11} /> 叙事阅读
                        </span>
                        <span className="hidden sm:inline text-gray-800">·</span>
                        <span className="hidden sm:inline">{narrativeMessages.length} 段</span>
                        <span className="hidden sm:inline text-gray-800">·</span>
                        <span className="hidden sm:inline">{totalChars.toLocaleString()} 字</span>
                        <span className="hidden md:inline text-gray-800">·</span>
                        <span className="hidden md:flex items-center gap-1"><Clock size={10} /> 约 {readingMinutes} 分</span>
                        <span className="hidden lg:inline text-gray-800">·</span>
                        <span className="hidden lg:inline text-gray-700">TAB 切换视图</span>
                    </div>

                    {/* 右：控件组 */}
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                        {/* 字体族切换 */}
                        <div className="hidden sm:flex items-center bg-gray-900/60 border border-white/5 rounded-md p-0.5">
                            {(['serif', 'sans'] as const).map(f => (
                                <button
                                    key={f}
                                    onClick={() => setFontFamily(f)}
                                    title={f === 'serif' ? '衬线字体' : '无衬线字体'}
                                    className={`px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider rounded transition-colors ${fontFamily === f ? 'bg-primary-500/20 text-primary-300' : 'text-gray-500 hover:text-gray-300'}`}
                                >
                                    {f === 'serif' ? 'Aa 宋' : 'Aa 黑'}
                                </button>
                            ))}
                        </div>

                        {/* 字号步进 */}
                        <div className="flex items-center bg-gray-900/60 border border-white/5 rounded-md">
                            <button
                                onClick={() => setFontSizeIdx(Math.max(0, fontSizeIdx - 1))}
                                disabled={fontSizeIdx === 0}
                                title="减小字号"
                                className="w-7 h-7 flex items-center justify-center text-gray-500 hover:text-primary-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            >
                                <Minus size={12} />
                            </button>
                            <span className="text-[10px] font-mono text-gray-400 w-6 text-center select-none">{fs.label}</span>
                            <button
                                onClick={() => setFontSizeIdx(Math.min(FONT_SIZE_STEPS.length - 1, fontSizeIdx + 1))}
                                disabled={fontSizeIdx === FONT_SIZE_STEPS.length - 1}
                                title="增大字号"
                                className="w-7 h-7 flex items-center justify-center text-gray-500 hover:text-primary-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            >
                                <Plus size={12} />
                            </button>
                        </div>

                        {/* 复制全文 */}
                        <button
                            onClick={handleCopyAll}
                            title={copied ? '已复制' : '复制全文'}
                            className={`w-7 h-7 flex items-center justify-center bg-gray-900/60 border border-white/5 rounded-md transition-colors ${copied ? 'text-emerald-400' : 'text-gray-500 hover:text-primary-300'}`}
                        >
                            {copied ? <Check size={12} /> : <Copy size={12} />}
                        </button>

                        {/* 回到顶部 */}
                        <button
                            onClick={scrollToTop}
                            title="回到顶部"
                            className="w-7 h-7 flex items-center justify-center bg-gray-900/60 border border-white/5 rounded-md text-gray-500 hover:text-primary-300 transition-colors"
                        >
                            <ArrowUp size={12} />
                        </button>

                        {/* 滚到底部 */}
                        <button
                            onClick={scrollToBottom}
                            title="滚动到底部"
                            className="w-7 h-7 flex items-center justify-center bg-gray-900/60 border border-white/5 rounded-md text-gray-500 hover:text-primary-300 transition-colors"
                        >
                            <ChevronDown size={12} />
                        </button>
                    </div>
                </div>
            </div>

            {/* 主体内容 — 全屏沉浸式正文，浮于 VFX 层之上 */}
            <main className="relative z-10 w-full px-6 sm:px-12 lg:px-20 pt-20 pb-32">
                <div className="max-w-4xl mx-auto">
                    {narrativeMessages.length === 0 ? (
                        <div className="text-center text-gray-600 italic py-32 font-serif">
                            <BookOpen size={28} className="mx-auto mb-4 opacity-30" />
                            <div>暂无叙事内容</div>
                            <div className="text-[10px] font-mono mt-2 not-italic tracking-wider text-gray-700">
                                AWAITING_FIRST_RESPONSE
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* 档案起始：极细顶部高光线 */}
                            <div
                                aria-hidden
                                className="h-px mb-14 bg-gradient-to-r from-transparent via-primary-500/40 to-transparent shadow-[0_0_10px_rgb(var(--primary-500)/0.25)]"
                            />

                            <article className={`${familyClass} ${fs.text} ${fs.leading} tracking-wide selection:bg-primary-500/30 selection:text-white text-gray-300/95`}>
                                {narrativeMessages.map((msg, i) => (
                                    <p
                                        key={msg.id}
                                        className={`whitespace-pre-wrap ${i === 0 ? 'read-dropcap' : 'mt-8'}`}
                                    >
                                        {parseBold(msg.content)}
                                    </p>
                                ))}
                            </article>

                            {/* 档案终止：底部收尾细线 */}
                            <div
                                aria-hidden
                                className="h-px mt-20 bg-gradient-to-r from-transparent via-gray-800 to-transparent"
                            />
                        </>
                    )}
                </div>
            </main>
        </div>
    );
};
