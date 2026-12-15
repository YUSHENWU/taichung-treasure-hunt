import React, { useState } from 'react';
import {
  Award,
  Bus,
  CheckCircle2,
  Cloud,
  Compass,
  Lock,
  MapPin,
  RotateCcw,
  Sparkles,
  Unlock,
  Wallet,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { GAME_CONFIG, HIDDEN_STAGE, MAIN_STAGES, type Stage } from '../data/stages';

interface PuzzleBoardProps {
  onSelectStage: (stageId: string) => void;
  onOpenTransport: () => void;
  onOpenTeamBudget: () => void;
  onOpenLiveMonitor: () => void;
  onOpenVictory: () => void;
}

// 3×3 九宮格排列：外圍 8 格順時針圍繞正中央第 9 格（隱藏關）
const GRID_STAGE_ORDER: (Stage | 'CENTER')[] = [
  MAIN_STAGES[0], // Stage 1
  MAIN_STAGES[1], // Stage 2
  MAIN_STAGES[2], // Stage 3
  MAIN_STAGES[7], // Stage 8
  'CENTER',       // Stage 9 (Center)
  MAIN_STAGES[3], // Stage 4
  MAIN_STAGES[6], // Stage 7
  MAIN_STAGES[5], // Stage 6
  MAIN_STAGES[4], // Stage 5
];

export const PuzzleBoard: React.FC<PuzzleBoardProps> = ({
  onSelectStage,
  onOpenTransport,
  onOpenTeamBudget,
  onOpenLiveMonitor,
  onOpenVictory,
}) => {
  const {
    state,
    activeTeam,
    isTeamLocked,
    rewardBreakdown,
    collectedPuzzleCount,
    isHiddenUnlocked,
    cloudConfig,
    syncStatus,
    locationStatus,
    lastSharedLocation,
    reportCurrentLocation,
    setActiveTeamId,
    finishAdventure,
    getStageSolvedCount,
    isStageCompleted,
    resetGame,
  } = useGame();

  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [lockedNotice, setLockedNotice] = useState(false);
  const [showMonitorPinModal, setShowMonitorPinModal] = useState(false);
  const [monitorPinInput, setMonitorPinInput] = useState('');
  const [monitorPinError, setMonitorPinError] = useState(false);

  const hiddenSolvedCount = getStageSolvedCount(HIDDEN_STAGE.id);
  const isHiddenCompleted = isStageCompleted(HIDDEN_STAGE.id);
  const progressPercent = Math.round((collectedPuzzleCount / 8) * 100);

  const handleCenterClick = () => {
    if (!isHiddenUnlocked) {
      setLockedNotice(true);
      setTimeout(() => setLockedNotice(false), 2600);
      return;
    }
    onSelectStage(HIDDEN_STAGE.id);
  };

  const handleConfirmReset = () => {
    resetGame();
    setShowResetConfirm(false);
  };

  const handleOpenLiveMonitorClick = () => {
    setMonitorPinInput('');
    setMonitorPinError(false);
    setShowMonitorPinModal(true);
  };

  const handleConfirmMonitorPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (monitorPinInput.trim() !== GAME_CONFIG.organizerPin) {
      setMonitorPinError(true);
      return;
    }
    setShowMonitorPinModal(false);
    onOpenLiveMonitor();
  };

  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto px-4 pt-4 pb-8">
      {/* A / B 兩組切換列（僅領隊未鎖定隊伍時顯示，孩子專屬連結會隱藏） */}
      {!isTeamLocked && (
        <div className="grid grid-cols-2 gap-2 mb-3">
          {(['A', 'B'] as const).map((tid) => {
            const isSelected = state.activeTeamId === tid;
            return (
              <button
                key={tid}
                type="button"
                onClick={() => setActiveTeamId(tid)}
                className={`py-2.5 px-3 rounded-2xl font-black text-xs sm:text-sm border-2 transition-all ${
                  isSelected
                    ? 'bg-stone-900 text-amber-300 border-stone-900 shadow-sm'
                    : 'bg-white text-stone-700 border-stone-300'
                }`}
              >
                {tid} 隊（4 人小組）
              </button>
            );
          })}
        </div>
      )}

      {/* 1. 頂部故事橫幅 */}
      <header className="rounded-3xl bg-stone-900 text-amber-50 p-5 shadow-lg border-2 border-stone-800 mb-4">
        <div className="flex items-center justify-between gap-2 text-amber-400 text-xs font-bold tracking-widest uppercase mb-1.5">
          <span className="inline-flex items-center gap-1.5">
            <Compass className="w-4 h-4" />
            <span>{activeTeam.id} 隊探險中</span>
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 tracking-normal tabular-nums">
            總分 {rewardBreakdown.totalScore} 分
          </span>
        </div>
        <h1 className="text-xl sm:text-2xl font-black leading-snug tracking-tight text-white mb-3">
          {GAME_CONFIG.title}
        </h1>

        {/* 進度條 */}
        <div className="bg-stone-800 rounded-2xl p-3 border border-stone-700">
          <div className="flex items-center justify-between text-sm font-bold mb-2">
            <span className="text-amber-200">
              已收集拼圖：{collectedPuzzleCount} / 8
            </span>
            <span className="text-amber-400 tabular-nums">{progressPercent}%</span>
          </div>
          <div className="w-full h-3 bg-stone-950 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="mt-2.5 text-xs text-stone-300 leading-relaxed">
            {activeTeam.gameVictory
              ? `兩日冒險完成！${activeTeam.id} 隊最終總分 ${rewardBreakdown.totalScore} 分（最終分數將影響獎項），請向主辦方結算！`
              : isHiddenUnlocked
                ? '8 塊 GPS 座標碎片已集齊！可直接依座標前往終點，或挑戰中央「追分車站」加分題！'
                : '兩日安全制：第一天 17:30 前準時到家，嚴禁奔跑！最終分數將影響獎項（提示扣 3 分、跳過大扣 10 分）。'}
          </p>
        </div>

        {/* 若已集齊 8 塊拼圖，顯示組合出來的終極 GPS 座標（不提前洩漏地址名稱） */}
        {isHiddenUnlocked && (
          <div className="mt-3 rounded-2xl bg-amber-100 text-stone-900 p-3 border border-amber-400">
            <div className="flex items-center gap-1.5 text-xs font-black text-amber-900 mb-1">
              <MapPin className="w-4 h-4 text-rose-600 shrink-0" />
              <span>8 塊碎片組合完成・終極秘密 GPS 座標：</span>
            </div>
            <div className="text-base font-black tracking-wider text-stone-900 mb-2 font-mono">
              {GAME_CONFIG.finalGpsCoordinates}
            </div>
            <div className="space-y-2">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  GAME_CONFIG.finalGpsCoordinates
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center w-full py-2 rounded-xl bg-stone-900 text-amber-300 text-xs font-black"
              >
                開啟 Google 地圖導航前往終點座標
              </a>
              {!activeTeam.gameVictory && (
                <button
                  type="button"
                  onClick={() => {
                    finishAdventure();
                    onOpenVictory();
                  }}
                  className="inline-flex items-center justify-center w-full py-2 rounded-xl bg-emerald-700 text-white text-xs font-black"
                >
                  不挑戰加分關，直接結算查看證書
                </button>
              )}
            </div>
          </div>
        )}

        {/* 若已全破，顯示快速重溫證書按鈕 */}
        {activeTeam.gameVictory && (
          <button
            type="button"
            onClick={onOpenVictory}
            className="mt-3 w-full py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-300 text-stone-950 font-black text-sm flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-transform"
          >
            <Award className="w-5 h-5" />
            <span>查看「台中小小尋寶王」結算證書</span>
          </button>
        )}
      </header>

      {/* 8 塊 GPS 座標碎片收集條（交錯對應北緯 / 東經位置，缺一不可） */}
      <div className="rounded-2xl bg-white border border-stone-300 p-3 mb-4">
        <div className="flex items-center justify-between text-xs font-black text-stone-700 mb-2">
          <span>終極 GPS 座標碎片收集：</span>
          <span className="text-amber-700">{collectedPuzzleCount} / 8</span>
        </div>
        <div className="flex flex-wrap items-center gap-1 font-mono text-xs">
          <span className="text-[11px] font-bold text-stone-500 mr-0.5">N</span>
          {[MAIN_STAGES[6], 'DOT', MAIN_STAGES[2], MAIN_STAGES[4], MAIN_STAGES[0]].map(
            (slot, idx) => {
              if (typeof slot === 'string') {
                return (
                  <span key={`n-dot-${idx}`} className="font-black text-stone-700">
                    .
                  </span>
                );
              }
              const unlocked = isStageCompleted(slot.id);
              return (
                <span
                  key={slot.id}
                  className={`px-1.5 py-1 rounded-lg font-black border ${
                    unlocked
                      ? 'bg-stone-900 text-amber-300 border-stone-900'
                      : 'bg-stone-100 text-stone-400 border-stone-200'
                  }`}
                >
                  {unlocked ? slot.addressFragment : '？'}
                </span>
              );
            }
          )}
          <span className="text-stone-400 font-bold mx-1">,</span>
          <span className="text-[11px] font-bold text-stone-500 mr-0.5">E</span>
          {[MAIN_STAGES[7], 'DOT', MAIN_STAGES[3], MAIN_STAGES[5], MAIN_STAGES[1]].map(
            (slot, idx) => {
              if (typeof slot === 'string') {
                return (
                  <span key={`e-dot-${idx}`} className="font-black text-stone-700">
                    .
                  </span>
                );
              }
              const unlocked = isStageCompleted(slot.id);
              return (
                <span
                  key={slot.id}
                  className={`px-1.5 py-1 rounded-lg font-black border ${
                    unlocked
                      ? 'bg-stone-900 text-amber-300 border-stone-900'
                      : 'bg-stone-100 text-stone-400 border-stone-200'
                  }`}
                >
                  {unlocked ? slot.addressFragment : '？'}
                </span>
              );
            }
          )}
        </div>
      </div>

      {/* 回報目前安全位置按鈕 */}
      {cloudConfig.dbUrl && (
        <button
          type="button"
          onClick={() => void reportCurrentLocation()}
          disabled={locationStatus === 'locating'}
          className={`w-full mb-4 py-2.5 px-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            locationStatus === 'shared'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : locationStatus === 'denied'
                ? 'bg-rose-50 border-rose-300 text-rose-800'
                : 'bg-white border-stone-300 text-stone-800 active:bg-stone-100'
          }`}
        >
          <MapPin className="w-4 h-4 shrink-0" />
          <span>
            {locationStatus === 'locating'
              ? '正在取得 GPS 定位並回報中...'
              : locationStatus === 'shared' && lastSharedLocation
                ? `已回報安全位置（${new Date(
                    lastSharedLocation.updatedAt
                  ).toLocaleTimeString('zh-TW', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}）・點擊更新`
                : locationStatus === 'denied'
                  ? '定位權限未開啟（請至瀏覽器允許位置存取）'
                  : '回報目前安全位置（供主辦方確認安全）'}
          </span>
        </button>
      )}

      {/* 2. 互動式 8+1 數位拼圖盤 (3×3 九宮格) */}
      <section aria-label="數位拼圖盤" className="mb-6">
        <div className="flex items-center justify-between mb-2.5 px-1">
          <h2 className="text-base font-black text-stone-900">
            互動式 8+1 記憶拼圖盤
          </h2>
          <span className="text-xs font-medium text-stone-600">
            點擊任一關卡出發
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {GRID_STAGE_ORDER.map((item) => {
            if (item === 'CENTER') {
              return (
                <button
                  key="stage-9-center"
                  type="button"
                  onClick={handleCenterClick}
                  className={`relative aspect-square rounded-2xl p-2 flex flex-col items-center justify-center text-center transition-all border-2 ${
                    isHiddenCompleted
                      ? 'bg-gradient-to-br from-amber-200 via-yellow-100 to-amber-300 border-amber-600 text-amber-950 shadow-md'
                      : isHiddenUnlocked
                        ? 'bg-gradient-to-br from-amber-300 via-yellow-200 to-orange-200 border-amber-600 text-stone-950 animate-unlock-glow'
                        : 'bg-stone-200/90 border-dashed border-stone-400 text-stone-600'
                  }`}
                >
                  {isHiddenCompleted ? (
                    <>
                      <span className="text-2xl mb-1" aria-hidden="true">
                        🏆
                      </span>
                      <span className="text-xs font-black leading-tight">
                        {HIDDEN_STAGE.shortTitle}
                      </span>
                      <span className="mt-1 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-700 text-white text-[10px] font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        全破
                      </span>
                    </>
                  ) : isHiddenUnlocked ? (
                    <>
                      <div className="flex items-center gap-1 text-amber-900 mb-0.5">
                        <Unlock className="w-4 h-4" />
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-black leading-tight">
                        加分挑戰
                        <br />
                        {HIDDEN_STAGE.shortTitle}
                      </span>
                      <span className="mt-1 px-1.5 py-0.5 rounded-full bg-stone-900 text-amber-300 text-[10px] font-bold">
                        {hiddenSolvedCount > 0 ? `${hiddenSolvedCount}/4` : '可加分'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-6 h-6 text-stone-500 mb-1" />
                      <span className="text-[11px] font-bold leading-tight text-stone-700">
                        加分挑戰關
                      </span>
                      <span className="mt-1 text-[10px] font-medium text-stone-500 leading-tight">
                        還差 {8 - collectedPuzzleCount} 塊
                      </span>
                    </>
                  )}
                </button>
              );
            }

            const solvedCount = getStageSolvedCount(item.id);
            const completed = isStageCompleted(item.id);
            const inProgress = !completed && solvedCount > 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectStage(item.id)}
                className={`relative aspect-square rounded-2xl p-2 flex flex-col items-center justify-between text-center transition-all border-2 active:scale-[0.97] ${
                  completed
                    ? `${item.accentBg} ${item.accentBorder} ${item.accentText} shadow-sm`
                    : inProgress
                      ? 'bg-white border-amber-500 text-stone-900 shadow-sm'
                      : 'bg-white border-stone-300 text-stone-800 hover:border-stone-400'
                }`}
              >
                <div className="w-full flex items-center justify-between text-[10px] font-bold">
                  <span className="px-1.5 py-0.5 rounded-md bg-stone-900/10 text-stone-800">
                    0{item.stageNumber}
                  </span>
                  {completed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  ) : (
                    <span
                      className={`px-1.5 py-0.5 rounded-md tabular-nums ${
                        inProgress
                          ? 'bg-amber-100 text-amber-900'
                          : 'text-stone-400'
                      }`}
                    >
                      {solvedCount}/4
                    </span>
                  )}
                </div>

                <div className="text-2xl sm:text-3xl leading-none my-0.5" aria-hidden="true">
                  {item.emoji}
                </div>

                <div className="w-full">
                  <div className="text-xs font-extrabold leading-tight line-clamp-2">
                    {item.shortTitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {lockedNotice && (
          <div className="mt-3 rounded-xl bg-stone-800 text-amber-200 text-xs font-bold text-center py-2.5 px-3 animate-fade-slide">
            🔒 需先完成外圍 8 大關卡集齊地址碎片，才能開啟「追分車站」最終關喔！
          </div>
        )}
      </section>

      {/* 3. 大人領隊工具列 (GM Toolbar) */}
      <footer className="mt-auto pt-4 border-t border-stone-300/80 space-y-2.5">
        <p className="text-[11px] font-bold text-stone-500 uppercase tracking-wider text-center">
          大人領隊工具列 (GM Toolbar)
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOpenTeamBudget}
            className="py-3 px-3 rounded-2xl bg-stone-900 text-amber-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-xs active:scale-[0.98]"
          >
            <Wallet className="w-4 h-4 shrink-0" />
            <span>計分規則與審核</span>
          </button>

          <button
            type="button"
            onClick={onOpenTransport}
            className="py-3 px-3 rounded-2xl bg-white border border-stone-300 text-stone-800 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-xs active:bg-stone-100"
          >
            <Bus className="w-4 h-4 text-amber-700 shrink-0" />
            <span>交通規劃總表</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleOpenLiveMonitorClick}
          className="w-full py-3 px-3 rounded-2xl bg-sky-50 border-2 border-sky-300 text-sky-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs active:scale-[0.98]"
        >
          <Cloud className="w-4 h-4 text-sky-700 shrink-0" />
          <span>
            主辦方監控＆審核後台
            {cloudConfig.dbUrl
              ? syncStatus === 'synced'
                ? '（已連線同步）'
                : syncStatus === 'error'
                  ? '（連線異常）'
                  : '（同步中）'
              : '（未設定）'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setShowResetConfirm(true)}
          className="w-full py-2.5 px-3 rounded-2xl bg-white border border-stone-300 text-stone-500 font-bold text-xs flex items-center justify-center gap-1.5 active:bg-rose-50 hover:text-rose-700"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
          <span>重置 {activeTeam.id} 隊遊戲進度</span>
        </button>
      </footer>

      {/* 主辦方監控密碼驗證彈窗 */}
      {showMonitorPinModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white border-2 border-stone-800 p-6 shadow-2xl animate-fade-slide">
            <h3 className="text-lg font-black text-stone-900 mb-1.5">
              請輸入主辦方密碼
            </h3>
            <p className="text-xs text-stone-600 mb-4">
              監控各隊分數與審核到家／完賽／車票加分僅限主辦方開啟（與領隊跳題密碼不同）。
            </p>
            <form onSubmit={handleConfirmMonitorPin} className="space-y-3">
              <input
                type="password"
                inputMode="numeric"
                value={monitorPinInput}
                onChange={(e) => {
                  setMonitorPinInput(e.target.value);
                  setMonitorPinError(false);
                }}
                placeholder="輸入主辦方密碼"
                autoFocus
                className="w-full px-4 py-2.5 rounded-2xl border-2 border-stone-300 text-center text-lg font-black tracking-widest focus:outline-none focus:border-stone-900"
              />
              {monitorPinError && (
                <p className="text-xs font-bold text-rose-600 text-center">
                  主辦方密碼錯誤，請再試一次
                </p>
              )}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowMonitorPinModal(false)}
                  className="py-3 rounded-2xl bg-stone-100 text-stone-800 font-bold text-sm"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="py-3 rounded-2xl bg-stone-900 text-amber-300 font-bold text-sm"
                >
                  確認開啟
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 重置進度二次確認彈窗 */}
      {showResetConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white border-2 border-stone-800 p-6 shadow-2xl animate-fade-slide">
            <h3
              id="reset-dialog-title"
              className="text-lg font-black text-stone-900 mb-2"
            >
              確定要重置 {activeTeam.id} 隊的所有進度嗎？
            </h3>
            <p className="text-sm text-stone-600 leading-relaxed mb-5">
              重置後，{activeTeam.id} 隊目前收集到的{' '}
              <strong className="text-stone-900">{collectedPuzzleCount}</strong>{' '}
              塊記憶拼圖與計分紀錄將會全部清空，且無法復原。
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="py-3 rounded-2xl bg-stone-100 text-stone-800 font-bold text-sm"
              >
                取消返回
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="py-3 rounded-2xl bg-rose-600 text-white font-bold text-sm active:bg-rose-700"
              >
                確定重置
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
