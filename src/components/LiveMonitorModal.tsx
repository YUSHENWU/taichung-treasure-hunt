import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Cloud,
  Copy,
  MapPin,
  RefreshCw,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Trophy,
  X,
} from 'lucide-react';
import {
  calculateTeamScore,
  DAY1_SAFE_BONUS,
  DAY2_SAFE_BONUS,
  TICKET_BONUS,
  useGame,
} from '../context/GameContext';
import { GAME_CONFIG, MAIN_STAGES, STAGES } from '../data/stages';
import {
  buildTeamShareUrl,
  fetchAllTeamsFromCloud,
  normalizeDbUrl,
  type OrganizerApprovalsPayload,
  type SyncedTeamPayload,
} from '../utils/cloudSync';

interface LiveMonitorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LiveMonitorModal: React.FC<LiveMonitorModalProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    cloudConfig,
    updateCloudConfig,
    syncNow,
    setOrganizerApproval,
  } = useGame();
  const [dbInput, setDbInput] = useState(cloudConfig.dbUrl);
  const [roomInput, setRoomInput] = useState(cloudConfig.roomCode);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedTeam, setCopiedTeam] = useState<'A' | 'B' | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const [remoteTeams, setRemoteTeams] = useState<
    Partial<Record<'A' | 'B', SyncedTeamPayload>>
  >({});

  useEffect(() => {
    setDbInput(cloudConfig.dbUrl);
    setRoomInput(cloudConfig.roomCode);
  }, [cloudConfig.dbUrl, cloudConfig.roomCode]);

  const refreshRemote = useCallback(async () => {
    if (!cloudConfig.dbUrl) return;
    setIsLoading(true);
    setFetchError(false);
    const data = await fetchAllTeamsFromCloud(cloudConfig);
    setIsLoading(false);
    if (data === null) {
      setFetchError(true);
    } else {
      setRemoteTeams(data);
    }
  }, [cloudConfig]);

  useEffect(() => {
    if (!isOpen || !cloudConfig.dbUrl) return;
    void refreshRemote();
    const timer = window.setInterval(() => {
      void refreshRemote();
    }, 10000);
    return () => clearInterval(timer);
  }, [isOpen, cloudConfig.dbUrl, refreshRemote]);

  if (!isOpen) return null;

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    const next = {
      dbUrl: normalizeDbUrl(dbInput),
      roomCode: roomInput.trim() || 'TC2026',
    };
    updateCloudConfig(next);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
    if (next.dbUrl) {
      await syncNow();
      const data = await fetchAllTeamsFromCloud(next);
      if (data) setRemoteTeams(data);
    }
  };

  const handleCopyLink = async (teamId: 'A' | 'B') => {
    const shareUrl = buildTeamShareUrl(
      {
        dbUrl: normalizeDbUrl(dbInput),
        roomCode: roomInput.trim() || 'TC2026',
      },
      teamId
    );
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedTeam(teamId);
      setTimeout(() => setCopiedTeam(null), 2200);
    } catch {
      window.prompt(`複製 ${teamId} 隊專屬連結：`, shareUrl);
    }
  };

  const handleToggleApproval = async (
    teamId: 'A' | 'B',
    patch: OrganizerApprovalsPayload
  ) => {
    setRemoteTeams((prev) => {
      const existing = prev[teamId];
      if (!existing) return prev;
      return {
        ...prev,
        [teamId]: {
          ...existing,
          ...patch,
        },
      };
    });
    await setOrganizerApproval(teamId, patch);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 p-0 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="live-monitor-title"
    >
      <div className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#FDF8EE] border-2 border-stone-800 shadow-2xl overflow-hidden animate-fade-slide">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-stone-900 text-amber-50">
          <div className="flex items-center gap-2.5">
            <Cloud className="w-6 h-6 text-amber-400 shrink-0" />
            <h2 id="live-monitor-title" className="text-lg font-bold tracking-wide">
              主辦方監控＆審核後台
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-stone-700"
            aria-label="關閉監控"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* 1. 雲端設定表單 */}
          <form
            onSubmit={handleSaveConfig}
            className="rounded-2xl bg-white border border-stone-300 p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-black text-stone-900">
                Firebase 雲端即時同步設定
              </span>
              {cloudConfig.dbUrl ? (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  已連線
                </span>
              ) : (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
                  尚未設定
                </span>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">
                Firebase Realtime Database URL
              </label>
              <input
                type="url"
                value={dbInput}
                onChange={(e) => setDbInput(e.target.value)}
                placeholder="https://your-project-default-rtdb.firebaseio.com"
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs font-mono text-stone-900"
              />
            </div>

            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  場次代碼（兩隊須相同）
                </label>
                <input
                  type="text"
                  value={roomInput}
                  onChange={(e) => setRoomInput(e.target.value)}
                  placeholder="TC2026"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm font-bold uppercase"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-stone-900 text-amber-300 font-black text-xs shrink-0"
              >
                {savedNotice ? '已儲存！' : '儲存連線'}
              </button>
            </div>
          </form>

          {/* 2. 分發給兩組手機的專屬連結 */}
          <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 space-y-2.5">
            <div className="flex items-center gap-1.5 text-sm font-black text-amber-950">
              <Share2 className="w-4 h-4 text-amber-700" />
              <span>傳送專屬連結給兩組手機</span>
            </div>
            <p className="text-xs text-amber-900 leading-relaxed">
              點擊複製連結貼到 LINE 群組，各組用手機打開後會<strong>自動鎖定組別並隱藏他隊進度</strong>：
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {(['A', 'B'] as const).map((tid) => (
                <button
                  key={tid}
                  type="button"
                  onClick={() => handleCopyLink(tid)}
                  className="py-2.5 px-3 rounded-xl bg-white border-2 border-amber-400 text-stone-900 font-black text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
                >
                  {copiedTeam === tid ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>已複製 {tid} 隊連結</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-amber-700" />
                      <span>複製 {tid} 隊連結</span>
                    </>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* 3. 兩隊即時戰況監控與主辦方加分審核 */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-sm font-black text-stone-900">
                各隊即時進度與主辦方審核（每 10 秒自動更新）
              </h3>
              <button
                type="button"
                onClick={refreshRemote}
                disabled={!cloudConfig.dbUrl || isLoading}
                className="inline-flex items-center gap-1 text-xs font-bold text-stone-700 px-2.5 py-1 rounded-lg bg-white border border-stone-300 disabled:opacity-40"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`}
                />
                <span>重新整理</span>
              </button>
            </div>

            {!cloudConfig.dbUrl ? (
              <div className="rounded-2xl bg-stone-100 border border-stone-300 p-4 text-center text-xs text-stone-600">
                尚未填入 Firebase Database URL，無法遠端讀取其他手機進度。
              </div>
            ) : fetchError ? (
              <div className="rounded-2xl bg-rose-50 border border-rose-300 p-4 text-center text-xs font-bold text-rose-700">
                無法連線至雲端資料庫，請確認 Database URL 是否正確且已開啟測試模式讀寫權限。
              </div>
            ) : (
              <div className="space-y-3">
                {(['A', 'B'] as const).map((tid) => {
                  const remote = remoteTeams?.[tid];
                  if (!remote || typeof remote !== 'object') {
                    return (
                      <div
                        key={tid}
                        className="rounded-2xl bg-white border border-stone-300 p-4 text-xs text-stone-500"
                      >
                        <strong className="text-stone-900 text-sm">
                          {tid} 隊
                        </strong>
                        ：尚未有雲端回報紀錄（等待該組答題或同步中）。
                      </div>
                    );
                  }

                  const scoreInfo = calculateTeamScore(remote);
                  const completedStages = Array.isArray(remote.completedStages)
                    ? remote.completedStages
                    : [];
                  const mainDone = MAIN_STAGES.filter((s) =>
                    completedStages.includes(s.id)
                  ).length;
                  const solvedTotal = Object.keys(
                    remote.solvedQuestions ?? {}
                  ).length;
                  const skipEntries = STAGES.flatMap((st) =>
                    st.questions
                      .filter((q) => Boolean(remote.gmSkippedQuestions?.[q.id]))
                      .map((q) => {
                        const rawSkip = remote.gmSkippedQuestions?.[q.id];
                        const reason =
                          typeof rawSkip === 'object' && rawSkip !== null
                            ? rawSkip.reason ?? '領隊跳過'
                            : '領隊跳過';
                        return {
                          stageTitle: st.shortTitle,
                          order: q.order,
                          reason,
                        };
                      })
                  );

                  return (
                    <div
                      key={tid}
                      className="rounded-2xl bg-white border-2 border-stone-800 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-base font-black text-stone-900">
                          {tid} 隊
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-stone-900 text-amber-300 text-xs font-black">
                          <Trophy className="w-3.5 h-3.5" />
                          {scoreInfo.totalScore} 分
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-center text-xs">
                        <div className="rounded-xl bg-amber-50 p-2 border border-amber-200">
                          <div className="text-[10px] text-stone-500">主關拼圖</div>
                          <div className="font-black text-stone-900">
                            {mainDone} / 8
                          </div>
                        </div>
                        <div className="rounded-xl bg-sky-50 p-2 border border-sky-200">
                          <div className="text-[10px] text-stone-500">累計答題</div>
                          <div className="font-black text-stone-900">
                            {solvedTotal} / 36
                          </div>
                        </div>
                        <div className="rounded-xl bg-stone-50 p-2 border border-stone-200">
                          <div className="text-[10px] text-stone-500">提示 / 跳過</div>
                          <div className="font-black text-stone-900">
                            {scoreInfo.hintUsedCount} / {scoreInfo.gmSkipCount}
                          </div>
                        </div>
                      </div>

                      {/* 該隊最新回報 GPS 位置 */}
                      <div className="rounded-xl bg-sky-50/80 border border-sky-200 p-3 space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-black text-sky-950">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-sky-700" />
                            <span>最新安全位置</span>
                          </span>
                          {remote.lastLocation?.updatedAt && (
                            <span className="text-[10px] font-bold text-sky-700">
                              {new Date(
                                remote.lastLocation.updatedAt
                              ).toLocaleTimeString('zh-TW')}
                            </span>
                          )}
                        </div>
                        {remote.lastLocation &&
                        typeof remote.lastLocation.lat === 'number' &&
                        typeof remote.lastLocation.lng === 'number' ? (
                          <div className="space-y-1.5">
                            <div className="text-[11px] font-mono text-stone-700">
                              {remote.lastLocation.lat}, {remote.lastLocation.lng}
                              {remote.lastLocation.accuracy
                                ? `（誤差約 ±${remote.lastLocation.accuracy}m）`
                                : ''}
                            </div>
                            <a
                              href={`https://www.google.com/maps?q=${remote.lastLocation.lat},${remote.lastLocation.lng}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center w-full py-1.5 rounded-lg bg-sky-700 text-white text-xs font-black"
                            >
                              在 Google 地圖查看 {tid} 隊位置
                            </a>
                          </div>
                        ) : (
                          <div className="text-[11px] text-stone-500">
                            尚未收到位置回報（需該隊手機開啟定位權限並點選回報或答題）
                          </div>
                        )}
                      </div>

                      {/* 主辦方後台審核控制（預設皆為 false，須由主辦方確認後加入） */}
                      <div className="rounded-xl bg-emerald-50/70 border border-emerald-300 p-3 space-y-2">
                        <div className="flex items-center gap-1.5 text-xs font-black text-emerald-950">
                          <ShieldCheck className="w-4 h-4 text-emerald-700" />
                          <span>主辦方審核加分（領隊回報後勾選）</span>
                        </div>
                        <label className="flex items-center gap-2 text-xs font-bold text-stone-800 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={remote.day1OnTimeConfirmed === true}
                            onChange={(e) =>
                              void handleToggleApproval(tid, {
                                day1OnTimeConfirmed: e.target.checked,
                              })
                            }
                            className="w-4 h-4 accent-emerald-700"
                          />
                          <span>
                            第一天 {GAME_CONFIG.day1Curfew} 前準時到家 (+{DAY1_SAFE_BONUS} 分)
                          </span>
                        </label>
                        <label className="flex items-center gap-2 text-xs font-bold text-stone-800 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={remote.day2SafeCompleted === true}
                            onChange={(e) =>
                              void handleToggleApproval(tid, {
                                day2SafeCompleted: e.target.checked,
                              })
                            }
                            className="w-4 h-4 accent-emerald-700"
                          />
                          <span>
                            第二天安全完賽 (+{DAY2_SAFE_BONUS} 分)
                          </span>
                        </label>
                        <label className="flex items-center gap-2 text-xs font-bold text-amber-950 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={remote.zhuifenTicketBonusConfirmed === true}
                            onChange={(e) =>
                              void handleToggleApproval(tid, {
                                zhuifenTicketBonusConfirmed: e.target.checked,
                              })
                            }
                            className="w-4 h-4 accent-amber-700"
                          />
                          <span>
                            取得「追分成功」紀念車票 (+{TICKET_BONUS} 分)
                          </span>
                        </label>
                      </div>

                      {skipEntries.length > 0 && (
                        <div className="rounded-xl bg-rose-50 border border-rose-200 p-2.5 text-[11px] text-rose-900 space-y-1">
                          <div className="flex items-center gap-1 font-black">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            <span>跳過原因：</span>
                          </div>
                          {skipEntries.map((sk, i) => (
                            <div key={i}>
                              • {sk.stageTitle} Q{sk.order}：{sk.reason}
                            </div>
                          ))}
                        </div>
                      )}

                      {remote.stageMemories &&
                        Object.keys(remote.stageMemories).length > 0 && (
                          <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-3 space-y-2">
                            <div className="text-xs font-black text-amber-950">
                              📸 各關過關紀念合照（
                              {Object.keys(remote.stageMemories).length} 張）
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              {STAGES.filter(
                                (st) =>
                                  Boolean(
                                    remote.stageMemories?.[st.id]?.photoDataUrl
                                  )
                              ).map((st) => {
                                const mem = remote.stageMemories![st.id]!;
                                return (
                                  <div
                                    key={st.id}
                                    className="rounded-lg bg-white border border-amber-200 overflow-hidden"
                                  >
                                    <img
                                      src={mem.photoDataUrl}
                                      alt={`${st.shortTitle} 合照`}
                                      className="w-full h-24 object-cover"
                                    />
                                    <div className="p-1.5 text-[10px] space-y-0.5">
                                      <div className="font-bold text-stone-900 truncate">
                                        {st.shortTitle}
                                      </div>
                                      {typeof mem.lat === 'number' &&
                                      typeof mem.lng === 'number' ? (
                                        <a
                                          href={`https://www.google.com/maps?q=${mem.lat},${mem.lng}`}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-sky-700 underline font-mono block truncate"
                                        >
                                          📍 {mem.lat}, {mem.lng}
                                        </a>
                                      ) : (
                                        <span className="text-stone-400">
                                          {new Date(
                                            mem.capturedAt
                                          ).toLocaleTimeString('zh-TW', {
                                            hour: '2-digit',
                                            minute: '2-digit',
                                          })}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                      <div className="text-[10px] text-stone-400 text-right">
                        最後更新：
                        {remote.updatedAt
                          ? new Date(remote.updatedAt).toLocaleTimeString(
                              'zh-TW'
                            )
                          : '未知'}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="p-4 bg-white border-t border-stone-200">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3.5 rounded-2xl bg-stone-900 text-white font-bold text-base"
          >
            關閉監控面板
          </button>
        </div>
      </div>
    </div>
  );
};
