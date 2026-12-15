import React from 'react';
import { AlertTriangle, Bus, Clock, Lock, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { HIDDEN_STAGE, MAIN_STAGES } from '../data/stages';

interface TransportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TransportModal: React.FC<TransportModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { isHiddenUnlocked, collectedPuzzleCount } = useGame();

  if (!isOpen) return null;

  const visibleStages = isHiddenUnlocked
    ? [...MAIN_STAGES, HIDDEN_STAGE]
    : MAIN_STAGES;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="transport-modal-title"
    >
      <div className="w-full max-w-lg max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#FDF8EE] border-2 border-stone-800 shadow-2xl overflow-hidden animate-fade-slide">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-stone-900 text-amber-50">
          <div className="flex items-center gap-2.5">
            <Bus className="w-6 h-6 text-amber-400 shrink-0" />
            <h2 id="transport-modal-title" className="text-lg font-bold tracking-wide">
              兩日交通規劃與休館提醒
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-stone-700 active:bg-stone-600 transition-colors"
            aria-label="關閉總表"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Highlight Banner */}
        <div className="px-5 py-3 bg-rose-100 border-b border-rose-300 flex items-start gap-2.5 text-rose-950 text-xs sm:text-sm">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">兩日安全與休館提醒：</span>
            <span>
              <strong>第一天需於 17:30 前準時到家</strong>（安全第一、切勿奔跑）。另{' '}
              <strong>臺中市孔廟</strong> 與 <strong>臺中國家歌劇院</strong>{' '}
              週一休館；<strong>國家漫畫博物館</strong> 室內展館週二休館。
            </span>
          </div>
        </div>

        {/* Route List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {visibleStages.map((stage) => (
            <div
              key={stage.id}
              className="rounded-2xl bg-white border border-stone-300 p-4 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl" aria-hidden="true">
                    {stage.emoji}
                  </span>
                  <h3 className="font-bold text-stone-900 text-base">
                    {stage.isHidden
                      ? stage.title
                      : `第 ${stage.stageNumber} 關：${stage.title}`}
                  </h3>
                </div>
                {stage.closedBadge && (
                  <span className="shrink-0 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">
                    {stage.closedBadge}
                  </span>
                )}
              </div>
              <div className="space-y-1.5 text-sm text-stone-700 leading-relaxed">
                <p className="flex items-start gap-2">
                  <Bus className="w-4 h-4 text-amber-700 shrink-0 mt-1" />
                  <span>{stage.transport}</span>
                </p>
                <p className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-stone-500 shrink-0 mt-1" />
                  <span>{stage.openingHours}</span>
                </p>
              </div>
            </div>
          ))}

          {!isHiddenUnlocked && (
            <div className="rounded-2xl bg-stone-200/80 border-2 border-dashed border-stone-400 p-4 flex items-center gap-3 text-stone-700">
              <Lock className="w-5 h-5 text-stone-500 shrink-0" />
              <div className="text-xs sm:text-sm leading-relaxed">
                <strong className="text-stone-900">加分挑戰關（追分車票）：</strong>
                <span>
                  需集齊全部 8 塊記憶拼圖（目前 {collectedPuzzleCount} / 8）後，才會解鎖地點名稱與大眾交通指引（自由前往加分，不影響湊齊終點座標）！
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-stone-200">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3.5 rounded-2xl bg-stone-900 text-white font-bold text-base active:scale-[0.99] transition-transform"
          >
            我知道了，關閉總表
          </button>
        </div>
      </div>
    </div>
  );
};
