import React, { useState, useEffect } from 'react';
import { RotateCcw, Skull } from 'lucide-react';

interface EndProps {
  onLoadSave: () => void;
  onRestart: () => void;
  hasSave: boolean;
}

export const End: React.FC<EndProps> = ({ onLoadSave, onRestart, hasSave }) => {
  const [glitchOffset, setGlitchOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const interval = setInterval(() => {
      setGlitchOffset({
        x: (Math.random() - 0.5) * 4,
        y: (Math.random() - 0.5) * 4
      });
    }, 100);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center p-8 backdrop-blur-md animate-fade-in pointer-events-auto overflow-hidden">

      {/* Animated Background Layers */}
      <div className="absolute inset-0 bg-gradient-to-b from-red-950/95 via-gray-950/95 to-black/95"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-900/20 via-transparent to-transparent animate-pulse-slow"></div>
      <div className="absolute inset-0 bg-scanlines opacity-10 pointer-events-none mix-blend-overlay"></div>

      {/* Glitch Grid Effect */}
      <div className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(239, 68, 68, 0.3) 2px, rgba(239, 68, 68, 0.3) 4px)',
          animation: 'glitchScan 8s linear infinite'
        }}
      ></div>

      {/* Content Container */}
      <div className="relative flex flex-col items-center max-w-lg text-center animate-fade-in-up z-10">

        {/* Skull Icon with Glitch Effect */}
        <div className="relative mb-8">
          <Skull
            className="w-24 h-24 text-red-500 animate-pulse"
            style={{
              filter: 'drop-shadow(0 0 20px rgba(239, 68, 68, 0.8))',
              transform: `translate(${glitchOffset.x}px, ${glitchOffset.y}px)`
            }}
          />
          <Skull
            className="w-24 h-24 text-red-300 absolute top-0 left-0 opacity-30 blur-sm"
            style={{
              transform: `translate(${-glitchOffset.x}px, ${-glitchOffset.y}px)`
            }}
          />
        </div>

        {/* Title with Glitch Text */}
        <div className="relative mb-2">
          <h1 className="text-6xl font-black text-white tracking-tighter drop-shadow-[0_0_15px_rgba(239,68,68,0.8)]">
            CRITICAL FAILURE
          </h1>
          <h1
            className="text-6xl font-black text-red-500 tracking-tighter absolute top-0 left-0 opacity-50 blur-[1px]"
            style={{
              transform: `translate(${glitchOffset.x * 2}px, ${glitchOffset.y * 2}px)`,
              clipPath: 'polygon(0 0, 100% 0, 100% 45%, 0 45%)'
            }}
          >
            CRITICAL FAILURE
          </h1>
        </div>

        {/* Subtitle */}
        <div className="relative mb-10 w-full">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-500/20 to-transparent blur-sm"></div>
          <p className="relative text-red-300 font-mono text-sm tracking-widest border-t border-b border-red-500/30 py-3 px-6">
            VITAL SIGNS LOST // CONNECTION TERMINATED
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3 w-full max-w-xs">
          {hasSave && (
            <button
              onClick={onLoadSave}
              className="relative px-6 py-4 bg-gray-900/80 border border-red-500/50 text-red-100 rounded-lg transition-all font-bold tracking-wide flex items-center justify-center gap-2 group overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-red-900/0 via-red-900/50 to-red-900/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
              <RotateCcw className="w-4 h-4 group-hover:-rotate-180 transition-transform duration-500 relative z-10" />
              <span className="relative z-10">读取最后存档</span>
            </button>
          )}
          <button
            onClick={onRestart}
            className="px-6 py-3 bg-transparent border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 hover:bg-gray-900/30 rounded-lg transition-all font-mono text-xs tracking-wider"
          >
            [SYSTEM_REBOOT]
          </button>
        </div>

        {/* Footer Warning */}
        <div className="mt-8 flex items-center gap-2 text-[10px] text-red-500/60 font-mono uppercase tracking-widest">
          <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></div>
          <span>All progress lost</span>
        </div>
      </div>

      {/* Vignette Effect */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.8)_100%)] pointer-events-none"></div>
    </div>
  );
};