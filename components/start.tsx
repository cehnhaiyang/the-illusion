import React, { useState, useRef, useEffect } from 'react';
import { Monitor, Power, BookOpen, Cpu, Zap, Download, Sparkles } from 'lucide-react';
import { Scenario } from '../meta/interface';

interface StartProps {
  hasStarted: boolean;
  scenarios: Scenario[];
  onStart: (scenario: Scenario) => void;
  onImport: (file: File) => void;
}

export const Start: React.FC<StartProps> = ({ hasStarted, scenarios, onStart, onImport }) => {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(scenarios[0]?.id || '');
  const [bootState, setBootState] = useState<'IDLE' | 'BOOTING' | 'COMPLETED'>('IDLE');
  const [bootProgress, setBootProgress] = useState(0);
  const [customPrompt, setCustomPrompt] = useState("");
  const [isUnmounted, setIsUnmounted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (hasStarted && bootState === 'IDLE') {
      setIsUnmounted(true);
    }
  }, [hasStarted, bootState]);

  useEffect(() => {
    if (bootState === 'COMPLETED') {
      const timer = setTimeout(() => {
        setIsUnmounted(true);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [bootState]);

  const handleAction = (action: 'START' | 'IMPORT' | 'CUSTOM', callback?: () => void) => {
    if (bootState !== 'IDLE') return;

    setBootState('BOOTING');

    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15;
      if (progress > 100) {
        progress = 100;
        clearInterval(interval);

        setTimeout(() => {
          setBootState('COMPLETED');
          setTimeout(() => {
            if (action === 'START') {
              const scenario = scenarios.find(s => s.id === selectedScenarioId) || scenarios[0];
              onStart(scenario);
            } else if (action === 'CUSTOM') {
              const customScenario = {
                id: 'custom_' + Date.now(),
                name: '自定义现实',
                description: customPrompt,
                data: {
                  scenarioId: 'custom',
                  initialState: null,
                  history: [{
                    id: 'custom_init',
                    role: 'user' as any,
                    content: customPrompt,
                    timestamp: Date.now()
                  }],
                  assets: []
                }
              } as any;
              onStart(customScenario);
            } else if (action === 'IMPORT' && callback) {
              callback();
            }
          }, 200);
        }, 300);
      }
      setBootProgress(progress);
    }, 100);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleAction('IMPORT', () => onImport(file));
    }
  };

  if (isUnmounted) return null;

  const isBooting = bootState === 'BOOTING' || bootState === 'COMPLETED';

  return (
    <div className={`
      fixed inset-0 z-[100] flex flex-col items-center justify-center p-6 bg-gray-950 overflow-hidden font-sans
      transition-opacity duration-700 ease-out
      ${bootState === 'COMPLETED' ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'}
    `}>

      {/* Inline keyframes (scoped) */}
      <style>{`
        @keyframes gridMove { from { background-position: 0 0; } to { background-position: 0 40px; } }
        @keyframes auraDrift { 0%,100% { transform: translate3d(-2%, -1%, 0) scale(1); } 50% { transform: translate3d(2%, 1%, 0) scale(1.05); } }
      `}</style>

      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary-900/30 via-gray-950/80 to-gray-950"></div>
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background: 'radial-gradient(circle at 30% 40%, rgb(var(--primary-500) / 0.15), transparent 50%), radial-gradient(circle at 70% 60%, rgb(var(--primary-500) / 0.1), transparent 55%)',
            animation: 'auraDrift 18s ease-in-out infinite'
          }}
        ></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20viewBox=%220%200%20200%20200%22%20xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter%20id=%22noiseFilter%22%3E%3CfeTurbulence%20type=%22fractalNoise%22%20baseFrequency=%220.8%22%20numOctaves=%223%22%20stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect%20width=%22100%25%22%20height=%22100%25%22%20filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E')] opacity-20 mix-blend-soft-light"></div>
        <div className="absolute inset-0"
          style={{
            backgroundImage: 'linear-gradient(rgb(var(--primary-500) / 0.06) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--primary-500) / 0.06) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
            transform: 'perspective(500px) rotateX(60deg) translateY(0)',
            transformOrigin: 'top center',
            animation: 'gridMove 20s linear infinite',
            maskImage: 'linear-gradient(to bottom, transparent, black 40%, transparent)'
          }}>
        </div>
      </div>

      {/* Content Container */}
      <div className={`
          relative z-30 flex flex-col items-center w-full max-w-lg transition-all duration-500 animate-fade-in-up
          ${isBooting ? 'scale-95 opacity-50 blur-sm' : 'scale-100 opacity-100'}
      `}>

        {/* Logo & Header */}
        <div className="flex flex-col items-center mb-10 group cursor-default">
          <div className="relative mb-6 animate-float">
            <div className="absolute -inset-4 bg-primary-500/20 rounded-full blur-xl animate-glow-pulse"></div>
            <div className="relative w-20 h-20 bg-gray-900/50 backdrop-blur-md rounded-2xl border border-gray-700 flex items-center justify-center shadow-2xl group-hover:border-primary-500/50 transition-colors duration-500">
              <Monitor className="w-10 h-10 text-primary-400 drop-shadow-[0_0_10px_rgb(var(--primary-500)/0.5)]" />
            </div>
          </div>

          <h1 className="text-6xl font-black text-white tracking-tighter mb-2 relative overflow-hidden group-hover:text-primary-100 transition-colors">
            <span className="relative z-10 mix-blend-overlay">幻觉</span>
            <span className="absolute inset-0 animate-pulse text-primary-500/30 blur-[1px] z-0">幻觉</span>
          </h1>

          <div className="flex items-center gap-3 opacity-60">
            <div className="h-px w-6 bg-gradient-to-r from-transparent to-primary-500"></div>
            <p className="text-primary-300 font-mono text-[10px] tracking-[0.4em] uppercase">
              Infinite Text Adventure
            </p>
            <div className="h-px w-6 bg-gradient-to-l from-transparent to-primary-500"></div>
          </div>
        </div>

        {/* Action Panel */}
        <div className="relative w-full bg-gray-900/40 backdrop-blur-xl border border-white/5 rounded-2xl p-1 shadow-2xl overflow-hidden ring-1 ring-white/5 card-highlight">

          {/* Scenario Selector */}
          <div className={`px-4 pt-4 pb-2`}>
            <div className="flex items-center justify-between text-[10px] text-gray-500 font-mono uppercase tracking-widest mb-3">
              <span className="flex items-center gap-1.5"><Cpu size={10} /> Select Scenario</span>
              <span className="text-gray-600">{scenarios.length} AVAILABLE</span>
            </div>

            {/* Scenarios List */}
            <div className="flex flex-col gap-2 max-h-[180px] overflow-y-auto no-scrollbar pr-1 mask-linear-fade pb-2">
              {scenarios.map(scenario => {
                const isSelected = selectedScenarioId === scenario.id;
                return (
                  <button
                    key={scenario.id}
                    onClick={() => {
                      setSelectedScenarioId(scenario.id);
                      setCustomPrompt("");
                    }}
                    className={`
                        relative flex items-center gap-4 px-4 py-3 rounded-lg border text-left transition-all duration-300 w-full group
                        ${isSelected && !customPrompt
                        ? 'bg-white/5 border-primary-500/40 shadow-[0_0_15px_-5px_rgb(var(--primary-500)/0.3)]'
                        : 'bg-transparent border-transparent hover:bg-white/5 hover:border-white/10'
                      }
                      `}
                  >
                    <div className={`
                          w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0 transition-colors
                          ${isSelected && !customPrompt ? 'bg-primary-500 text-white' : 'bg-gray-800 text-gray-500 group-hover:bg-gray-700 group-hover:text-gray-300'}
                      `}>
                      <BookOpen size={14} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <div className={`text-xs font-bold truncate transition-colors ${isSelected && !customPrompt ? 'text-white' : 'text-gray-400 group-hover:text-gray-200'}`}>
                          {scenario.name}
                        </div>
                        {scenario.tag && (
                          <div className={`text-[9px] font-mono px-1.5 py-px rounded-sm border truncate flex-shrink-0 transition-colors ${isSelected && !customPrompt ? 'border-primary-500/50 text-primary-300 bg-primary-500/10' : 'border-white/10 text-gray-600 group-hover:text-gray-500'}`}>
                            {scenario.tag.trim()}
                          </div>
                        )}
                      </div>
                      <div className="text-[10px] text-gray-600 truncate mt-0.5 group-hover:text-gray-500">
                        {scenario.description}
                      </div>
                    </div>

                    {isSelected && !customPrompt && (
                      <div className="absolute left-0 w-0.5 h-full bg-primary-500 rounded-l-lg shadow-[0_0_10px_rgb(var(--primary-500)/0.7)]"></div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Custom Prompt Input */}
            <div className="px-2 pt-3 pb-1">
              <div className="relative group">
                <div className={`absolute -inset-0.5 bg-gradient-to-r from-primary-500/40 via-primary-300/40 to-primary-500/40 rounded-xl blur opacity-0 group-focus-within:opacity-100 transition duration-500 ${customPrompt.trim() ? 'opacity-60' : ''}`}></div>
                <div className={`relative flex items-center bg-gray-950/60 border rounded-xl overflow-hidden focus-within:border-primary-500/60 transition-all ${customPrompt.trim() ? 'border-primary-500/40' : 'border-white/10'}`}>
                  <div className={`pl-3 transition-colors ${customPrompt.trim() ? 'text-primary-400' : 'text-primary-500/70'}`}>
                    <Sparkles size={14} />
                  </div>
                  <input
                    type="text"
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && customPrompt.trim()) {
                        handleAction('CUSTOM');
                      }
                    }}
                    placeholder="或者输入你的剧本创意..."
                    className="w-full bg-transparent border-none focus:ring-0 text-xs py-3 px-3 text-white placeholder:text-gray-600 font-sans"
                  />
                </div>
              </div>
            </div>

            {/* Import Save Button */}
            <div className="px-2 pt-2">
              <button
                onClick={handleImportClick}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-dashed border-gray-800 hover:border-gray-600 bg-transparent hover:bg-gray-800/50 text-gray-500 hover:text-gray-300 transition-all duration-300 font-mono text-xs tracking-wider"
              >
                <Download className="w-4 h-4" />
                <span>导入记忆 (IMPORT)</span>
              </button>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept=".zip"
                onChange={handleFileChange}
              />
            </div>
          </div>

          {/* Start Button */}
          <div className="p-2 pt-0 mt-2">
            <button
              onClick={() => handleAction(customPrompt.trim() ? 'CUSTOM' : 'START')}
              className={`
                    relative w-full flex items-center justify-center gap-2 px-6 py-4 rounded-xl border transition-all duration-300 font-bold tracking-wide text-xs overflow-hidden group
                    bg-primary-600 hover:bg-primary-500 border-primary-500
                    text-white shadow-lg shadow-primary-900/30
                    ${customPrompt.trim() ? 'ring-1 ring-primary-300/40 ring-offset-2 ring-offset-gray-900' : ''}
                  `}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-150%] group-hover:translate-x-[150%] transition-transform duration-700 ease-out"></div>
              {customPrompt.trim() ? <Sparkles className="w-4 h-4 relative z-10" /> : <Power className="w-4 h-4 relative z-10" />}
              <span className="relative z-10">{customPrompt.trim() ? '开启自定义世界' : '初始化系统'}</span>
            </button>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 flex flex-col items-center gap-2">
          <div className="flex items-center gap-4 text-[10px] text-gray-600 font-mono">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
              SYSTEM ONLINE
            </div>
            <div className="flex items-center gap-1.5">
              <Zap size={10} />
              v3.2.1-STABLE
            </div>
          </div>
        </div>
      </div>

      {/* Boot Sequence Overlay */}
      {isBooting && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm pointer-events-none animate-fade-in">
          <div className="w-72 space-y-4">
            <div className="flex justify-between text-xs font-mono text-primary-400 mb-1">
              <span className="tracking-widest">INITIALIZING_REALITY<span className="terminal-cursor">_</span></span>
              <span className="tabular-nums">{String(Math.floor(bootProgress)).padStart(3, '0')}%</span>
            </div>
            <div className="relative h-1 w-full bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary-500 shadow-[0_0_10px_rgb(var(--primary-500)/0.8)] transition-all duration-100 ease-out"
                style={{ width: `${bootProgress}%` }}
              ></div>
            </div>
            <div className="space-y-1">
              {bootProgress > 10 && <div className="text-[10px] font-mono text-gray-500 animate-fade-in"> Loading assets... OK</div>}
              {bootProgress > 40 && <div className="text-[10px] font-mono text-gray-500 animate-fade-in"> Synchronizing neural link... OK</div>}
              {bootProgress > 70 && <div className="text-[10px] font-mono text-gray-500 animate-fade-in"> Constructing world topology... OK</div>}
              {bootProgress > 90 && <div className="text-[10px] font-mono text-primary-400 animate-fade-in"> Waking up<span className="terminal-cursor">_</span></div>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};