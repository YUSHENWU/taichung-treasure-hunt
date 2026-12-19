import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  Gift,
  MapPin,
  ShieldAlert,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import {
  formatMembersSummary,
  GM_SKIP_PENALTY,
  HINT_PENALTY,
  useGame,
} from '../context/GameContext';
import { GAME_CONFIG, STAGES } from '../data/stages';

interface VictoryModalProps {
  isOpen: boolean;
  completedAt?: string;
  onClose: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  isOpen,
  completedAt,
  onClose,
}) => {
  const { activeTeam, rewardBreakdown } = useGame();

  useEffect(() => {
    if (!isOpen) return;
    const duration = 2200;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
      });
      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  }, [isOpen]);

  if (!isOpen) return null;

  const formattedDate = completedAt
    ? new Date(completedAt).toLocaleDateString('zh-TW', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : new Date().toLocaleDateString('zh-TW', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

  const skipEntries = STAGES.flatMap((stage) =>
    stage.questions
      .filter((q) => Boolean(activeTeam.gmSkippedQuestions[q.id]))
      .map((q) => ({
        stageTitle: stage.shortTitle,
        questionOrder: q.order,
        reason: activeTeam.gmSkippedQuestions[q.id].reason,
      }))
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-title"
    >
      <div className="relative w-full max-w-md rounded-3xl bg-gradient-to-b from-amber-50 via-[#FFFDF7] to-amber-100 border-4 border-amber-500 shadow-2xl p-5 sm:p-6 text-center animate-fade-slide my-auto max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 p-2 rounded-full text-stone-500 hover:bg-amber-200/60"
          aria-label="關閉證書"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Trophy Badge */}
        <div className="mx-auto w-16 h-16 rounded-full bg-amber-400 border-4 border-white shadow-lg flex items-center justify-center mb-3">
          <Award className="w-9 h-9 text-amber-950" />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-200 text-amber-950 text-xs font-bold tracking-wider uppercase mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          {activeTeam.id} 隊・全關卡制霸榮譽證書
        </div>

        <h2
          id="victory-title"
          className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight mb-1"
        >
          台中小小尋寶王
        </h2>
        <p className="text-xs font-medium text-stone-600 mb-4">
          {formatMembersSummary(activeTeam.members)}（共 4 人）
        </p>

        {/* 計分結算卡 */}
        <div className="rounded-2xl bg-stone-900 text-amber-50 p-4 mb-4 text-left">
          <div className="flex items-center justify-between mb-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <Trophy className="w-4 h-4" />
              最終冒險總分
            </span>
            <span className="text-2xl font-black text-amber-300 tabular-nums">
              {rewardBreakdown.totalScore} 分
            </span>
          </div>
          <div className="text-xs text-stone-300 mb-2">
            答題得分：{rewardBreakdown.questionScore} 分 ＋ 時間安全加分：{rewardBreakdown.timeBonus} 分 ＋ 追分車票加分：{rewardBreakdown.ticketBonus} 分
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px] text-stone-300 pt-2 border-t border-stone-700">
            <div>
              提示：{rewardBreakdown.hintUsedCount} 次（每次 -{HINT_PENALTY} 分）
            </div>
            <div>
              跳過：{rewardBreakdown.gmSkipCount} 次（每次 -{GM_SKIP_PENALTY} 分）
            </div>
            <div>
              Day 1 17:30 到家：{rewardBreakdown.day1OnTime ? '準時達陣' : '未達標'}
            </div>
            <div>
              Day 2 安全完賽：{activeTeam.day2SafeCompleted ? '已通過' : '未達標'}
            </div>
          </div>
        </div>

        {/* 終點 GPS 座標與最終揭曉地址 */}
        <div className="rounded-2xl bg-amber-100 border border-amber-400 p-3.5 mb-4 text-left">
          <div className="flex items-center gap-1.5 text-xs font-black text-amber-900 mb-1">
            <MapPin className="w-4 h-4 text-rose-600 shrink-0" />
            <span>終極 GPS 座標揭曉</span>
          </div>
          <div className="text-base font-black font-mono text-stone-900 mb-0.5">
            {GAME_CONFIG.finalGpsCoordinates}
          </div>
          <div className="text-xs font-bold text-stone-700 mb-2">
            對應地點：{GAME_CONFIG.finalDestinationAddress}
          </div>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              GAME_CONFIG.finalGpsCoordinates
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center w-full py-2 rounded-xl bg-stone-900 text-amber-300 text-xs font-black"
          >
            開啟 Google 地圖導航前往終點
          </a>
        </div>

        {/* 若有領隊救援跳過紀錄，顯示明細供大人評分 */}
        {skipEntries.length > 0 && (
          <div className="rounded-2xl bg-rose-50 border border-rose-300 p-3.5 mb-4 text-left">
            <div className="flex items-center gap-1.5 text-xs font-black text-rose-900 mb-2">
              <ShieldAlert className="w-4 h-4 text-rose-700" />
              <span>領隊救援跳過原因紀錄（評分參考）</span>
            </div>
            <ul className="space-y-1.5 text-xs text-stone-700">
              {skipEntries.map((entry, idx) => (
                <li key={idx} className="leading-relaxed">
                  <strong className="text-stone-900">
                    {entry.stageTitle} Q{entry.questionOrder}：
                  </strong>
                  <span>{entry.reason}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 兩日尋寶紀念相簿 */}
        {activeTeam.stageMemories &&
          Object.keys(activeTeam.stageMemories).length > 0 && (
            <div className="rounded-2xl bg-white border border-amber-300 p-3.5 mb-4 text-left">
              <div className="text-xs font-black text-amber-900 mb-2">
                📸 兩日尋寶全員紀念相簿
              </div>
              <div className="grid grid-cols-2 gap-2">
                {STAGES.filter(
                  (st) =>
                    Boolean(activeTeam.stageMemories?.[st.id]?.photoDataUrl)
                ).map((st) => {
                  const mem = activeTeam.stageMemories![st.id];
                  return (
                    <div
                      key={st.id}
                      className="rounded-xl bg-amber-50/60 border border-amber-200 overflow-hidden"
                    >
                      <img
                        src={mem.photoDataUrl}
                        alt={`${st.shortTitle} 合照`}
                        className="w-full h-24 object-cover"
                      />
                      <div className="p-1.5 text-[10px]">
                        <div className="font-bold text-stone-900 truncate">
                          {st.shortTitle}
                        </div>
                        {typeof mem.lat === 'number' &&
                          typeof mem.lng === 'number' && (
                            <div className="text-stone-500 font-mono truncate">
                              📍 {mem.lat}, {mem.lng}
                            </div>
                          )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        {/* Certificate Frame */}
        <div className="rounded-2xl bg-white border-2 border-dashed border-amber-400 p-4 mb-5 text-left shadow-inner">
          <div className="flex items-center gap-2 text-amber-800 font-bold text-sm mb-2">
            <Gift className="w-5 h-5 text-rose-600 shrink-0" />
            <span>帶隊大人的終極秘寶指令</span>
          </div>
          <p className="text-stone-800 text-sm leading-relaxed font-medium">
            {GAME_CONFIG.finalTreasureMessage}
          </p>
          <div className="mt-3 pt-2.5 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
            <span>認證單位：時空偵探團總部</span>
            <span>頒發日期：{formattedDate}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-4 rounded-2xl bg-stone-900 text-amber-300 font-black text-base shadow-md active:scale-[0.98] transition-transform"
        >
          返回拼圖總部
        </button>
      </div>
    </div>
  );
};
