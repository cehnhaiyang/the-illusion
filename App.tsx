import React, { useEffect, useState } from 'react';
import { Interact, Display, Edit, Log, Start, End, Read } from './components';
import { useHooks } from './hooks';
import { AudioService } from './services';
import { ViewMode } from './meta/type';
import { LocationExit, GameUpdate, Scenario } from './meta/interface';
import { generateId } from './utils/uuid';
import { SCENARIOS } from './constants/scenarios';

export const App: React.FC = () => {
  const {
    // 配置
    settings,
    onUpdateSettings,
    isSettingsOpen,
    openSettings,
    closeSettings,
    toggleMute,
    setVolume,
    setBrightness,

    // 状态与消息
    messages,
    gameStatus,
    hasStarted,
    updateStatus,
    upsertLocalSyncMessage,

    // AI 生成
    isGeneratingLocationImg,
    generatingImgIds,
    generating3DIds,
    handleGenerateLocationImage,
    handleGenerateInteractableImg,
    handleGenerateInteractable3D,

    // 渲染
    sidebarWidth,
    isResizing,
    sidebarRef,
    handleMouseDown,
    isDamaged,
    isDead,
    localLogs,
    setLocalLogs,

    // 交互
    handleLocalInteraction,
    handleUnlockExit,

    // 引擎核心
    isLoading,
    sendMessage,
    handleMove,
    regenerateResponse,

    // 游戏控制
    startGame,
    resetGame,
    rewindTo,

    // 存档管理
    generateSaveData,
    exportSave,
    importSave,
    loadSaveData,

    // 消息编辑
    editMessage,
    deleteMessage
  } = useHooks();

  const { isMuted, volume, brightness } = settings;

  const [viewMode, setViewMode] = useState<ViewMode>('PLAY');

  // Tab键切换视图模式
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab' && hasStarted) {
        e.preventDefault();
        setViewMode(prev => {
          if (prev === 'PLAY') return 'READ';
          if (prev === 'READ') return 'EDIT';
          return 'PLAY';
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasStarted]);

  useEffect(() => {
    if (hasStarted && !isMuted) {
      AudioService.startAmbience();
    }
  }, [hasStarted, isMuted]);

  // 发送消息时，清空之前的操作日志，开始新的回合
  const handleSend = async (text: string) => {
    if (isDead) return;
    try {
      await sendMessage(text);
    } catch (error) {
      // 检查当前 Text Provider Key 是否存在
      const activeProvider = settings.text.activeProvider;
      // @ts-ignore
      const hasKey = !!settings.text.providers[activeProvider]?.apiKey;

      if (!hasKey) {
        openSettings();
      }
    }
  };

  const handleMovement = async (direction: string, exit?: LocationExit) => {
    if (isDead) return;
    try {
      await handleMove(direction, exit,
        // onLocalLog: 浮动日志
        (logContent) => {
          setLocalLogs(prev => [...prev, {
            id: generateId(), timestamp: Date.now(), content: logContent, type: 'info'
          }]);
        },
        // onLocalMove: 缓存命中时回调，记录移动轨迹
        (fromName, toName, targetId) => {
          const curTrail = gameStatus.localMoveTrail || [];
          const newTrail = [...curTrail, { from: fromName, to: toName }].slice(-5);
          const curInteract = gameStatus.localInteractTrail || [];

          // 更新 GameStatus 中的轨迹（供 AI 上下文读取）
          updateStatus({ localMoveTrail: newTrail });

          // 构造 Delta 并 upsert 唯一系统消息
          // 使用 setCurrentLocationId 将地点切换记录为可重放的增量指令
          const delta: GameUpdate = {
            localMoveTrail: newTrail,
            setCurrentLocationId: targetId,
          };
          upsertLocalSyncMessage(newTrail, curInteract, delta);
        }
      );
    } catch (error) {
      const activeProvider = settings.text.activeProvider;
      // @ts-ignore
      const hasKey = !!settings.text.providers[activeProvider]?.apiKey;
      if (!hasKey) openSettings();
    }
  };

  const handleRegenerate = async () => {
    if (isDead) return;
    try {
      await regenerateResponse();
    } catch (error) {
      console.error("Regenerate failed", error);
    }
  };

  const handleReset = () => {
    if (confirm("确定要重置当前冒险进度吗？这将永久删除所有存档。")) {
      resetGame();
      setLocalLogs([]);
    }
  };

  const handleSaveFromEditor = (data: any) => {
    try {
      loadSaveData(data);
      setViewMode('PLAY');
    } catch (e) {
      console.error("Editor save failed", e);
      alert("保存失败：数据格式不正确");
    }
  };

  const handleStartGame = (scenario: Scenario) => {
    resetGame();
    setLocalLogs([]);
    startGame(scenario);
  };

  // 恢复存档（用于死亡界面）
  const handleLoadLastSave = () => {
    const savedData = generateSaveData();
    if (savedData && savedData.history.length > 0) {
      const lastUserMsg = [...messages].reverse().find(m => m.role === 'user');
      if (lastUserMsg) {
        rewindTo(lastUserMsg.id);
      } else {
        loadSaveData(savedData);
      }
    }
  };

  return (
    <div
      className="flex flex-col h-[100dvh] bg-gray-950 text-gray-100 font-sans overflow-hidden relative"
      style={{ filter: `brightness(${brightness})` }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/10 via-gray-950/80 to-gray-950 pointer-events-none z-0" />

      {/* VFX Layer: Damage Flash */}
      <div
        className={`absolute inset-0 z-50 pointer-events-none bg-red-600 mix-blend-overlay transition-opacity duration-300 ${isDamaged ? 'opacity-40' : 'opacity-0'}`}
      />

      {/* VFX Layer: Low HP Vignette (Persistent) */}
      <div
        className={`absolute inset-0 z-40 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_50%,rgba(153,27,27,0.4)_100%)] transition-opacity duration-1000 ${hasStarted && gameStatus.hp < 30 && gameStatus.hp > 0 ? 'opacity-100 animate-pulse-slow' : 'opacity-0'}`}
      />

      {/* Start Screen Overlay */}
      <Start
        hasStarted={hasStarted}
        scenarios={SCENARIOS}
        onStart={handleStartGame}
        onImport={importSave}
      />

      {/* Death Screen Overlay */}
      {hasStarted && isDead && (
        <End
          hasSave={messages.length > 0}
          onLoadSave={handleLoadLastSave}
          onRestart={handleReset}
        />
      )}

      {/* Floating Action Log Component */}
      {hasStarted && (
        <Log
          logs={localLogs}
          onClear={() => setLocalLogs([])}
        />
      )}

      {/* Main Content Area - Split Layout */}
      <main className={`
          flex-1 flex overflow-hidden relative w-full h-full z-10
          transition-[opacity,transform] duration-1000 delay-300 ease-out
          ${hasStarted ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}
      `}>
        {viewMode === 'PLAY' ? (
          <div className="flex w-full h-full">

            {/* Left Column: Narrative Stream */}
            <div className="flex-1 flex flex-col relative h-full min-w-0">
              <Interact
                messages={messages}
                actionLogs={localLogs}
                isLoading={isLoading || isDead}
                currentStatus={gameStatus}
                onMove={handleMovement}
                onInteract={handleSend}
                onLocalInteract={handleLocalInteraction}
                onEditMessage={editMessage}
                onDeleteMessage={deleteMessage}
                onRewindTo={rewindTo}
                onRegenerate={handleRegenerate}
                onSend={handleSend}
                inputPlaceholder={isDead ? "连接已断开..." : (messages.length === 0 ? "唤醒系统..." : "你的行动...")}
              />
            </div>

            {/* Resize Handle */}
            <div
              className={`
                        w-1 bg-gray-800 hover:bg-primary-500 cursor-col-resize flex flex-col justify-center items-center group
                        transition-colors z-40 relative
                        ${isResizing ? 'bg-primary-500' : ''}
                    `}
              onMouseDown={handleMouseDown}
            >
              <div className="h-8 w-1 group-hover:bg-white bg-gray-600 rounded-full my-auto transition-colors"></div>
            </div>

            {/* Right Column: Control & Status Panel */}
            <div
              ref={sidebarRef}
              className="flex-none hidden md:block h-full relative z-20"
              style={{ width: sidebarWidth }}
            >
              <Display
                status={gameStatus}
                currentView={viewMode}
                onToggleView={setViewMode}

                hasStarted={hasStarted}

                isMuted={isMuted}
                onToggleMute={toggleMute}
                volume={volume}
                onVolumeChange={setVolume}

                brightness={brightness}
                onBrightnessChange={setBrightness}

                onSend={handleSend}
                isLoading={isLoading}

                isSettingsOpen={isSettingsOpen}
                onOpenSettings={openSettings}
                onCloseSettings={closeSettings}

                settings={settings}
                onUpdateSettings={onUpdateSettings}

                onExportSave={exportSave}
                onImportSave={importSave}

                actionLogs={localLogs}
                onMove={handleMovement}
                onUnlock={handleUnlockExit}
                onInteract={handleSend}
                onLocalInteract={handleLocalInteraction}
                onGenerateLocationImage={handleGenerateLocationImage}
                onGenerateInteractableImage={handleGenerateInteractableImg}
                onGenerateInteractableModel={handleGenerateInteractable3D}
                isGeneratingLocationImg={isGeneratingLocationImg}
                generatingImgIds={generatingImgIds}
                generating3DIds={generating3DIds}
              />
            </div>
          </div>
        ) : viewMode === 'EDIT' ? (
          <Edit
            initialData={generateSaveData()}
            onSave={handleSaveFromEditor}
          />
        ) : (
          <Read messages={messages} />
        )}
      </main>
    </div>
  );
};
