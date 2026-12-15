import React from 'react';
import { Clock, Coins, ShieldCheck, Users, Wallet, X } from 'lucide-react';
import {
  calculateTeamReward,
  DAY1_SAFE_BONUS,
  DAY2_SAFE_BONUS,
  formatMembersSummary,
  GM_SKIP_PENALTY,
  HINT_PENALTY,
  TEAM_BASE_EXPENSE_ALLOWANCE,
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

  const teamA = calculateTeamReward(state.teams.A);
  const teamB = calculateTeamReward(state.teams.B);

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
            <Wallet className="w-6 h-6 text-amber-400 shrink-0" />
            <h2 id="team-budget-title" className="text-lg font-bold tracking-wide">
              {isTeamLocked
                ? `${activeTeam.id} 隊計分與獎金明細`
                : '兩日分組計分與獎金結算'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-stone-700"
            aria-label="關閉結算中心"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* 未鎖定隊伍時（領隊總控模式）才顯示 A / B 兩隊切換與對比 */}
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
                        NT${calc.rewardPerPerson}/人
                      </span>
                    </div>
                    <div
                      className={`text-[11px] ${
                        isSelected ? 'text-stone-300' : 'text-stone-500'
                      }`}
                    >
                      總分 {calc.totalScore} 分・共 {t.completedStages.length} 關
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
                <span>{activeTeam.id} 隊成員與固定基礎分</span>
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

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-[11px] text-amber-950 space-y-1">
              <div className="font-bold">
                組別固定計分規則（開局決定，年齡越大基礎分越低）：
              </div>
              <div className="text-stone-700">
                本組每題答對固定得 <strong>{rewardBreakdown.teamBaseScore} 分</strong>
                ；使用提示扣 <strong>{HINT_PENALTY} 分</strong>；領隊跳過大扣{' '}
                <strong>{GM_SKIP_PENALTY} 分</strong>。過關保底每人{' '}
                <strong>NT$ {GAME_CONFIG.minRewardPerPerson}</strong>～上限{' '}
                <strong>NT$ {GAME_CONFIG.maxRewardPerPerson}</strong>。
              </div>
            </div>
          </div>

          {/* 兩日安全行程與第一天 17:30 南屯檢核 */}
          <div className="rounded-2xl bg-white border border-stone-300 p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 font-black text-stone-900 text-sm">
                <Clock className="w-4 h-4 text-emerald-700" />
                <span>兩日安全行程檢核</span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" />
                安全獎勵 +{rewardBreakdown.timeBonus} 分
              </span>
            </div>
            <p className="text-[11px] text-stone-600 mb-3 leading-relaxed">
              以兩天從容探索為主（避免奔跑發生危險）。規定{' '}
              <strong className="text-rose-700">
                第一天需於 {GAME_CONFIG.day1Curfew} 前抵達南屯
              </strong>{' '}
              （+{DAY1_SAFE_BONUS} 分），第二天安全完賽再加 +{DAY2_SAFE_BONUS}{' '}
              分。
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  第一天抵達南屯時間（17:30 前）
                </label>
                <input
                  type="time"
                  value={activeTeam.day1NantunArrival}
                  onChange={(e) =>
                    updateTeamLogistics({ day1NantunArrival: e.target.value })
                  }
                  className={`w-full px-3 py-2 rounded-xl border text-sm font-bold ${
                    rewardBreakdown.day1OnTime
                      ? 'border-stone-300'
                      : 'border-rose-400 bg-rose-50 text-rose-800'
                  }`}
                />
                {!rewardBreakdown.day1OnTime && (
                  <p className="mt-1 text-[11px] font-bold text-rose-600">
                    超過 17:30 抵達南屯，安全時間分已酌扣
                  </p>
                )}
              </div>
              <div className="flex flex-col justify-end">
                <label className="flex items-center gap-2 p-2.5 rounded-xl border border-stone-300 bg-stone-50 cursor-pointer">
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
                    第二天無奔跑安全完賽 (+{DAY2_SAFE_BONUS}分)
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* 兩天實際花費經費紀錄（以 2000 元為單位） */}
          <div className="rounded-2xl bg-white border border-stone-300 p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 font-black text-stone-900 text-sm">
                <Coins className="w-4 h-4 text-amber-700" />
                <span>兩日實支經費紀錄（元）</span>
              </div>
              <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                兩天公費單位 NT$ {TEAM_BASE_EXPENSE_ALLOWANCE}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  兩日交通費
                </label>
                <input
                  type="number"
                  min={0}
                  value={activeTeam.expenses.transport || ''}
                  placeholder="0"
                  onChange={(e) =>
                    updateTeamLogistics({
                      expenses: {
                        ...activeTeam.expenses,
                        transport: Math.max(0, Number(e.target.value) || 0),
                      },
                    })
                  }
                  className="w-full px-2.5 py-2 rounded-xl border border-stone-300 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  兩日餐飲費
                </label>
                <input
                  type="number"
                  min={0}
                  value={activeTeam.expenses.food || ''}
                  placeholder="0"
                  onChange={(e) =>
                    updateTeamLogistics({
                      expenses: {
                        ...activeTeam.expenses,
                        food: Math.max(0, Number(e.target.value) || 0),
                      },
                    })
                  }
                  className="w-full px-2.5 py-2 rounded-xl border border-stone-300 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  其他補給
                </label>
                <input
                  type="number"
                  min={0}
                  value={activeTeam.expenses.other || ''}
                  placeholder="0"
                  onChange={(e) =>
                    updateTeamLogistics({
                      expenses: {
                        ...activeTeam.expenses,
                        other: Math.max(0, Number(e.target.value) || 0),
                      },
                    })
                  }
                  className="w-full px-2.5 py-2 rounded-xl border border-stone-300 text-sm font-bold"
                />
              </div>
            </div>
          </div>

          {/* 即時獎金試算結果 */}
          <div className="rounded-2xl bg-stone-900 text-amber-50 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-amber-300">
                {activeTeam.id} 隊目前結算可用金額
              </span>
              <span className="text-xl font-black text-amber-300 tabular-nums">
                每人 NT$ {rewardBreakdown.rewardPerPerson}
              </span>
            </div>
            <div className="text-xs text-stone-300 flex items-center justify-between pt-2 border-t border-stone-700">
              <span>全組 4 人合計：NT$ {rewardBreakdown.teamTotalReward}</span>
              <span>總分：{rewardBreakdown.totalScore} 分</span>
            </div>
          </div>
        </div>

        <div className="p-4 bg-white border-t border-stone-200">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3.5 rounded-2xl bg-stone-900 text-white font-bold text-base"
          >
            完成設定，返回畫面
          </button>
        </div>
      </div>
    </div>
  );
};
