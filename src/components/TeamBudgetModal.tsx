import React from 'react';
import { Award, ShieldCheck, Users, X } from 'lucide-react';
import {
  calculateTeamScore,
  DAY1_SAFE_BONUS,
  DAY2_SAFE_BONUS,
  formatMembersSummary,
  GM_SKIP_PENALTY,
  HINT_PENALTY,
  TICKET_BONUS,
  useGame,
} from '../context/GameContext';
import { AGE_GROUP_OPTIONS, type AgeGroup, GAME_CONFIG } from '../data/stages';

interface TeamBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TeamBudgetModal: React.FC<TeamBudgetModalProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    state,
    activeTeam,
    isTeamLocked,
    rewardBreakdown,
    setActiveTeamId,
    updateTeamLogistics,
  } = useGame();

  if (!isOpen) return null;

  const teamA = calculateTeamScore(state.teams.A);
  const teamB = calculateTeamScore(state.teams.B);

  const handleMemberAgeChange = (idx: number, age: AgeGroup) => {
    const nextMembers = [...activeTeam.members];
    nextMembers[idx] = age;
    updateTeamLogistics({ members: nextMembers });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 p-0 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="team-budget-title"
    >
      <div className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#FDF8EE] border-2 border-stone-800 shadow-2xl overflow-hidden animate-fade-slide">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-stone-900 text-amber-50">
          <div className="flex items-center gap-2.5">
            <Award className="w-6 h-6 text-amber-400 shrink-0" />
            <h2 id="team-budget-title" className="text-lg font-bold tracking-wide">
              {isTeamLocked
                ? `${activeTeam.id} 隊計分規則與得分`
                : '計分規則與主辦方審核設定'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-stone-700"
            aria-label="關閉視窗"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* 未鎖定隊伍時（主辦方總控模式）才顯示 A / B 兩隊切換 */}
          {!isTeamLocked && (
            <div className="grid grid-cols-2 gap-2.5">
              {(['A', 'B'] as const).map((tid) => {
                const t = state.teams[tid];
                const calc = tid === 'A' ? teamA : teamB;
                const isSelected = state.activeTeamId === tid;
                return (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => setActiveTeamId(tid)}
                    className={`rounded-2xl p-3 text-left border-2 transition-all ${
                      isSelected
                        ? 'bg-stone-900 text-amber-50 border-stone-900 shadow-md'
                        : 'bg-white text-stone-800 border-stone-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-black text-sm">{tid} 隊</span>
                      <span
                        className={`text-xs font-black px-2 py-0.5 rounded-full ${
                          isSelected
                            ? 'bg-amber-400 text-stone-950'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {calc.totalScore} 分
                      </span>
                    </div>
                    <div
                      className={`text-[11px] ${
                        isSelected ? 'text-stone-300' : 'text-stone-500'
                      }`}
                    >
                      已完成 {t.completedStages.length} 關
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* 當前隊伍成員配置與固定每題基礎分 */}
          <div className="rounded-2xl bg-white border border-stone-300 p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 font-black text-stone-900 text-sm">
                <Users className="w-4 h-4 text-amber-700" />
                <span>{activeTeam.id} 隊成員與基礎分</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 text-xs font-black">
                每題 {rewardBreakdown.teamBaseScore} 分
              </span>
            </div>

            {isTeamLocked ? (
              <p className="text-xs font-bold text-stone-700 mb-3">
                成員：{formatMembersSummary(activeTeam.members)}（共 4 人）
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2 mb-3">
                {activeTeam.members.map((memberAge, idx) => (
                  <div key={idx}>
                    <label className="block text-[10px] font-bold text-stone-500 mb-0.5">
                      隊員 {idx + 1}
                    </label>
                    <select
                      value={memberAge}
                      onChange={(e) =>
                        handleMemberAgeChange(idx, e.target.value as AgeGroup)
                      }
                      className="w-full px-2.5 py-1.5 rounded-xl border border-stone-300 text-xs font-bold bg-stone-50"
                    >
                      {AGE_GROUP_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label} ({opt.baseScore}分)
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}

            {/* 加分與扣分規則說明 */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-950 space-y-1.5">
              <div className="font-black text-amber-900">加分與扣分規則說明：</div>
              <ul className="space-y-1 text-stone-700 leading-relaxed">
                <li>
                  • <strong>答對加分：</strong>依組別開局年齡結構固定，本組每題答對得{' '}
                  <strong className="text-emerald-800">+{rewardBreakdown.teamBaseScore} 分</strong>（年齡越大基礎分越低）。
                </li>
                <li>
                  • <strong>時間安全加分：</strong>第一天於 {GAME_CONFIG.day1Curfew} 前準時到家{' '}
                  <strong className="text-emerald-800">+{DAY1_SAFE_BONUS} 分</strong>；第二天無奔跑安全完賽{' '}
                  <strong className="text-emerald-800">+{DAY2_SAFE_BONUS} 分</strong>。
                </li>
                <li>
                  • <strong>使用提示扣分：</strong>每使用一次提示，該題扣{' '}
                  <strong className="text-rose-700">-{HINT_PENALTY} 分</strong>。
                </li>
                <li>
                  • <strong>領隊救援跳過大扣分：</strong>跳過該題不得分並額外大扣{' '}
                  <strong className="text-rose-700">-{GM_SKIP_PENALTY} 分</strong>（須填寫原因供主辦方審核）。
                </li>
                <li>
                  • <strong>追分成功車票加分題：</strong>前往第 9 關並取得「追分成功」紀念車票，主辦方確認後額外{' '}
                  <strong className="text-emerald-800">+{TICKET_BONUS} 分</strong>（自由前往，未前往仍可湊齊終點座標）。
                </li>
                <li>
                  • <strong>獎項影響：</strong>最終總分將直接影響各組獲得的獎項。
                </li>
              </ul>
            </div>
          </div>

          {/* 主辦方審核狀態 */}
          <div className="rounded-2xl bg-white border border-stone-300 p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 font-black text-stone-900 text-sm">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>主辦方審核項目</span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                額外加分 +{rewardBreakdown.timeBonus + rewardBreakdown.ticketBonus} 分
              </span>
            </div>

            {isTeamLocked ? (
              <div className="space-y-1.5 text-xs text-stone-700">
                <div>
                  • 第一天 {GAME_CONFIG.day1Curfew} 前準時到家：
                  <strong
                    className={
                      activeTeam.day1OnTimeConfirmed
                        ? 'text-emerald-700'
                        : 'text-rose-700'
                    }
                  >
                    {activeTeam.day1OnTimeConfirmed
                      ? `已通過 (+${DAY1_SAFE_BONUS} 分)`
                      : '未達標 (0 分)'}
                  </strong>
                </div>
                <div>
                  • 第二天安全完賽：
                  <strong
                    className={
                      activeTeam.day2SafeCompleted
                        ? 'text-emerald-700'
                        : 'text-rose-700'
                    }
                  >
                    {activeTeam.day2SafeCompleted
                      ? `已通過 (+${DAY2_SAFE_BONUS} 分)`
                      : '未達標 (0 分)'}
                  </strong>
                </div>
                <div>
                  • 「追分成功」紀念車票（加分題）：
                  <strong
                    className={
                      activeTeam.zhuifenTicketBonusConfirmed
                        ? 'text-emerald-700'
                        : 'text-stone-500'
                    }
                  >
                    {activeTeam.zhuifenTicketBonusConfirmed
                      ? `已取得 (+${TICKET_BONUS} 分)`
                      : '未取得 (0 分)'}
                  </strong>
                </div>
                <p className="text-[11px] text-stone-500 pt-1">
                  （以上時間與車票等項目由主辦方統一審核確認）
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                <label className="flex items-center gap-2.5 p-2.5 rounded-xl border border-stone-300 bg-stone-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeTeam.day1OnTimeConfirmed}
                    onChange={(e) =>
                      updateTeamLogistics({
                        day1OnTimeConfirmed: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-emerald-700"
                  />
                  <span className="text-xs font-bold text-stone-800">
                    第一天 {GAME_CONFIG.day1Curfew} 前準時到家 (+{DAY1_SAFE_BONUS} 分)
                  </span>
                </label>
                <label className="flex items-center gap-2.5 p-2.5 rounded-xl border border-stone-300 bg-stone-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeTeam.day2SafeCompleted}
                    onChange={(e) =>
                      updateTeamLogistics({
                        day2SafeCompleted: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-emerald-700"
                  />
                  <span className="text-xs font-bold text-stone-800">
                    第二天無奔跑安全完賽 (+{DAY2_SAFE_BONUS} 分)
                  </span>
                </label>
                <label className="flex items-center gap-2.5 p-2.5 rounded-xl border border-amber-300 bg-amber-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeTeam.zhuifenTicketBonusConfirmed}
                    onChange={(e) =>
                      updateTeamLogistics({
                        zhuifenTicketBonusConfirmed: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-amber-700"
                  />
                  <span className="text-xs font-bold text-amber-950">
                    取得「追分成功」紀念車票 (+{TICKET_BONUS} 分)
                  </span>
                </label>
              </div>
            )}
          </div>

          {/* 總分顯示 */}
          <div className="rounded-2xl bg-stone-900 text-amber-50 p-4 flex items-center justify-between">
            <span className="text-sm font-bold text-amber-300">
              {activeTeam.id} 隊目前總分
            </span>
            <span className="text-2xl font-black text-amber-300 tabular-nums">
              {rewardBreakdown.totalScore} 分
            </span>
          </div>
        </div>

        <div className="p-4 bg-white border-t border-stone-200">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3.5 rounded-2xl bg-stone-900 text-white font-bold text-base"
          >
            關閉
          </button>
        </div>
      </div>
    </div>
  );
};
