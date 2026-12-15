import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Bus,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  HelpCircle,
  KeyRound,
  MapPin,
  Puzzle,
  Send,
  ShieldAlert,
  Sparkles,
  Trophy,
  UserCheck,
} from 'lucide-react';
import {
  getAgeBaseScore,
  GM_SKIP_PENALTY,
  HINT_PENALTY,
  useGame,
} from '../context/GameContext';
import {
  AGE_GROUP_OPTIONS,
  type AgeGroup,
  GAME_CONFIG,
  type PlayerRole,
  type Question,
  type Stage,
} from '../data/stages';
import { isAnswerCorrect } from '../utils/answerMatcher';

interface StageViewProps {
  stage: Stage;
  onBack: () => void;
  onGameVictory: () => void;
}

const ROLE_STYLES: Record<PlayerRole, string> = {
  國小生眼力搜查: 'bg-amber-100 text-amber-950 border-amber-400',
  大小孩合作: 'bg-sky-100 text-sky-950 border-sky-400',
  國中生解碼軍師: 'bg-emerald-100 text-emerald-950 border-emerald-400',
};

function getDefaultAgeGroup(role: PlayerRole): AgeGroup {
  if (role === '國中生解碼軍師') return 'junior_high';
  if (role === '大小孩合作') return 'middle';
  return 'lower';
}

export const StageView: React.FC<StageViewProps> = ({
  stage,
  onBack,
  onGameVictory,
}) => {
  const {
    activeTeam,
    getStageSolvedCount,
    getStageScore,
    getQuestionScore,
    isStageCompleted,
    isQuestionSolved,
    isHintUsed,
    useHint,
    solveQuestion,
  } = useGame();

  const solvedCount = getStageSolvedCount(stage.id);
  const stageScore = getStageScore(stage.id);
  const stageCompleted = isStageCompleted(stage.id);

  // Inputs and selected solver age group per question
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [selectedAges, setSelectedAges] = useState<Record<string, AgeGroup>>({});
  const [errorQuestionId, setErrorQuestionId] = useState<string | null>(null);
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [showStageClearModal, setShowStageClearModal] = useState(false);

  // GM Skip modal state
  const [gmTargetQuestion, setGmTargetQuestion] = useState<Question | null>(null);
  const [gmPinInput, setGmPinInput] = useState('');
  const [gmReasonInput, setGmReasonInput] = useState('');
  const [gmErrorMsg, setGmErrorMsg] = useState<string | null>(null);

  const longPressTimer = useRef<number | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [stage.id]);

  const firstUnsolvedIndex = stage.questions.findIndex(
    (q) => !isQuestionSolved(q.id)
  );
  const visibleQuestions =
    firstUnsolvedIndex === -1
      ? stage.questions
      : stage.questions.slice(0, firstUnsolvedIndex + 1);

  const triggerStageConfetti = () => {
    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: 0.65 },
    });
  };

  const getAgeForQuestion = (q: Question): AgeGroup =>
    selectedAges[q.id] ?? getDefaultAgeGroup(q.role);

  const handleSubmit = (q: Question, e: React.FormEvent) => {
    e.preventDefault();
    const userVal = inputs[q.id] ?? '';
    if (!isAnswerCorrect(userVal, q.acceptedAnswers)) {
      setErrorQuestionId(q.id);
      return;
    }

    setErrorQuestionId(null);
    const { stageJustCompleted, gameJustWon } = solveQuestion(
      stage.id,
      q.id,
      userVal.trim(),
      getAgeForQuestion(q)
    );

    if (gameJustWon) {
      onGameVictory();
    } else if (stageJustCompleted) {
      triggerStageConfetti();
      setShowStageClearModal(true);
    }
  };

  const handleOpenGmSkip = (q: Question) => {
    setGmTargetQuestion(q);
    setGmPinInput('');
    setGmReasonInput('');
    setGmErrorMsg(null);
  };

  const handleConfirmGmSkip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gmTargetQuestion) return;

    if (gmPinInput.trim() !== GAME_CONFIG.gmPin) {
      setGmErrorMsg('領隊密碼錯誤，請再試一次（預設為 0000）');
      return;
    }

    const trimmedReason = gmReasonInput.trim();
    if (!trimmedReason) {
      setGmErrorMsg('請填寫領隊救援跳過原因，以供後續評分紀錄使用');
      return;
    }

    const { stageJustCompleted, gameJustWon } = solveQuestion(
      stage.id,
      gmTargetQuestion.id,
      '領隊救援跳過',
      getAgeForQuestion(gmTargetQuestion),
      trimmedReason
    );
    setGmTargetQuestion(null);
    setGmPinInput('');
    setGmReasonInput('');
    setGmErrorMsg(null);

    if (gameJustWon) {
      onGameVictory();
    } else if (stageJustCompleted) {
      triggerStageConfetti();
      setShowStageClearModal(true);
    }
  };

  const handleToggleHint = (questionId: string, alreadySolved: boolean) => {
    if (!alreadySolved && !isHintUsed(questionId)) {
      useHint(questionId);
    }
    setOpenHints((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const startLongPress = (q: Question) => {
    longPressTimer.current = window.setTimeout(() => {
      handleOpenGmSkip(q);
    }, 650);
  };

  const cancelLongPress = () => {
    if (longPressTimer.current !== null) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto px-4 pt-3 pb-10">
      {/* 頂部導覽列 */}
      <nav className="sticky top-0 z-20 -mx-4 px-4 py-3 bg-[#FDF8EE]/95 backdrop-blur-xs border-b border-stone-200 flex items-center justify-between gap-2 mb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 py-2 px-3 rounded-xl bg-white border border-stone-300 text-stone-900 font-bold text-sm shadow-2xs active:scale-95 transition-transform"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>返回總部</span>
        </button>

        <div className="flex items-center gap-1.5">
          <span className="px-2 py-1 rounded-lg bg-stone-200 text-stone-800 text-xs font-black">
            {activeTeam.id} 隊
          </span>
          <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-950 text-xs font-black tabular-nums">
            <Trophy className="w-3.5 h-3.5 text-amber-700" />
            <span>{stageScore} 分</span>
          </div>
          <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-stone-900 text-amber-300 text-xs font-black tabular-nums">
            <span>{solvedCount} / 4</span>
          </div>
        </div>
      </nav>

      {/* 1. 關卡資訊卡 */}
      <section className="rounded-3xl bg-white border-2 border-stone-800 p-5 shadow-md mb-5">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-2.5">
            <span className="text-3xl" aria-hidden="true">
              {stage.emoji}
            </span>
            <div>
              <div className="text-xs font-bold text-amber-700 uppercase tracking-wider">
                {stage.isHidden
                  ? '隱藏最終關卡'
                  : `STAGE 0${stage.stageNumber}`}
              </div>
              <h1 className="text-xl font-black text-stone-900 leading-tight">
                {stage.title}
              </h1>
            </div>
          </div>
          {stage.closedBadge && (
            <span className="shrink-0 px-2.5 py-1 rounded-full text-xs font-black bg-rose-100 text-rose-800 border border-rose-300">
              {stage.closedBadge}
            </span>
          )}
        </div>

        <p className="text-sm text-stone-700 leading-relaxed bg-amber-50/80 border border-amber-200 rounded-2xl p-3.5 mb-3">
          {stage.introStory}
        </p>

        <div className="space-y-2 text-xs sm:text-sm text-stone-700">
          <div className="flex items-start gap-2">
            <Bus className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <strong className="text-stone-900">交通：</strong>
              {stage.transport}
            </span>
          </div>
          <div className="flex items-start gap-2">
            <Clock className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
            <span>
              <strong className="text-stone-900">時間：</strong>
              {stage.openingHours}
            </span>
          </div>
        </div>
      </section>

      {/* 2. 漸進式 4 題連鎖介面 */}
      <section aria-label="連鎖解謎題目" className="space-y-4">
        {visibleQuestions.map((q) => {
          const solved = isQuestionSolved(q.id);
          const gmSkipRecord = activeTeam.gmSkippedQuestions[q.id];
          const hintUsed = isHintUsed(q.id);
          const qScore = getQuestionScore(q.id);
          const solvedAnswer = activeTeam.solvedQuestions[q.id];
          const solvedAgeId = activeTeam.questionSolvers[q.id] ?? 'upper';
          const solvedAgeLabel =
            AGE_GROUP_OPTIONS.find((a) => a.id === solvedAgeId)?.shortLabel ??
            '高年級';
          const currentAge = getAgeForQuestion(q);
          const currentBaseScore = getAgeBaseScore(currentAge);
          const expectedScore = Math.max(
            1,
            currentBaseScore - (hintUsed ? HINT_PENALTY : 0)
          );
          const isHintOpen = Boolean(openHints[q.id]);
          const hasError = errorQuestionId === q.id;

          return (
            <article
              key={q.id}
              className={`rounded-3xl border-2 p-5 transition-all animate-fade-slide ${
                solved
                  ? gmSkipRecord
                    ? 'bg-rose-50/60 border-rose-300 shadow-xs'
                    : 'bg-emerald-50/70 border-emerald-500 shadow-xs'
                  : 'bg-white border-stone-800 shadow-md'
              }`}
            >
              {/* 題號與角色標籤 + 領隊救援觸發 */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    onMouseDown={() => !solved && startLongPress(q)}
                    onMouseUp={cancelLongPress}
                    onMouseLeave={cancelLongPress}
                    onTouchStart={() => !solved && startLongPress(q)}
                    onTouchEnd={cancelLongPress}
                    className={`select-none px-2.5 py-1 rounded-xl text-xs font-black ${
                      solved
                        ? gmSkipRecord
                          ? 'bg-rose-700 text-white'
                          : 'bg-emerald-700 text-white'
                        : 'bg-stone-900 text-amber-300'
                    }`}
                  >
                    Q{q.order}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${ROLE_STYLES[q.role]}`}
                  >
                    {q.role}
                  </span>
                </div>

                {solved ? (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-black shrink-0 px-2 py-0.5 rounded-lg ${
                      gmSkipRecord
                        ? 'bg-rose-100 text-rose-800'
                        : hintUsed
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {gmSkipRecord
                      ? `救援跳過・${qScore} 分`
                      : `+${qScore} 分（${solvedAgeLabel}${hintUsed ? '・提示扣3' : ''}）`}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleOpenGmSkip(q)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-stone-500 hover:text-stone-800 hover:bg-stone-100 active:bg-stone-200"
                    title="遇施工或突發狀況時由領隊大人跳過（大扣 10 分）"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>領隊救援跳過</span>
                  </button>
                )}
              </div>

              {/* 題目敘述 */}
              <h2 className="text-base sm:text-lg font-bold text-stone-900 leading-relaxed mb-4">
                {q.prompt}
              </h2>

              {/* 已解開：顯示答案、跳過原因與 chainStory；未解開：顯示年齡選擇器、輸入表單與提示 */}
              {solved ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-stone-300 text-sm font-bold text-stone-800">
                      <span>{gmSkipRecord ? '處理狀態：' : '偵探團答案：'}</span>
                      <span
                        className={`font-black ${
                          gmSkipRecord ? 'text-rose-700' : 'text-emerald-700'
                        }`}
                      >
                        {solvedAnswer}
                      </span>
                    </div>
                  </div>

                  {gmSkipRecord && (
                    <div className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 text-xs text-amber-950">
                      <span className="font-black">領隊跳過原因（評分備查）：</span>
                      <span>{gmSkipRecord.reason}</span>
                    </div>
                  )}

                  <div className="rounded-2xl bg-white border-l-4 border-emerald-600 p-3.5 text-sm text-stone-800 leading-relaxed shadow-2xs">
                    <div className="flex items-center gap-1.5 text-xs font-black text-emerald-800 mb-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>故事線索推進</span>
                    </div>
                    <p>{q.chainStory}</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* 主要功臣年齡選擇（年齡越大分數越低） */}
                  <div className="rounded-2xl bg-stone-50 border border-stone-200 p-2.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-stone-600 mb-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-amber-700" />
                      <span>本題主要功臣（年齡越大分數越低）：</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {AGE_GROUP_OPTIONS.map((opt) => {
                        const active = currentAge === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setSelectedAges((prev) => ({
                                ...prev,
                                [q.id]: opt.id,
                              }))
                            }
                            className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                              active
                                ? 'bg-stone-900 text-amber-300 border-stone-900'
                                : 'bg-white text-stone-700 border-stone-300'
                            }`}
                          >
                            {opt.shortLabel} ({opt.baseScore}分)
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <form onSubmit={(e) => handleSubmit(q, e)} className="space-y-2.5">
                    <input
                      type="text"
                      value={inputs[q.id] ?? ''}
                      onChange={(e) => {
                        setInputs((prev) => ({
                          ...prev,
                          [q.id]: e.target.value,
                        }));
                        if (errorQuestionId === q.id) {
                          setErrorQuestionId(null);
                        }
                      }}
                      placeholder={q.placeholder}
                      aria-label={`第 ${q.order} 題答案輸入框`}
                      className={`w-full px-4 py-3.5 rounded-2xl border-2 text-lg font-bold bg-[#FDFBF7] text-stone-900 placeholder:text-stone-400 placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-amber-400 ${
                        hasError
                          ? 'border-rose-500 bg-rose-50'
                          : 'border-stone-300 focus:border-stone-800'
                      }`}
                    />

                    {hasError && (
                      <p className="text-sm font-bold text-rose-600 px-1">
                        答案好像不太對喔，請再觀察現場或點開下方提示看看！
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-2xl bg-stone-900 text-amber-300 font-black text-base flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-transform"
                    >
                      <Send className="w-4 h-4" />
                      <span>送出答案（可獲 {expectedScore} 分）</span>
                    </button>
                  </form>

                  {/* 可收合提示系統（使用扣 3 分） */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => handleToggleHint(q.id, solved)}
                      className={`inline-flex items-center gap-1.5 text-xs font-bold py-1.5 px-2.5 rounded-lg ${
                        hintUsed
                          ? 'bg-amber-100 text-amber-900'
                          : 'text-amber-800 hover:text-amber-950 hover:bg-amber-50'
                      }`}
                    >
                      <HelpCircle className="w-4 h-4" />
                      <span>
                        {hintUsed
                          ? '查看提示（已扣 3 分）'
                          : `需要提示？（本題將扣 ${HINT_PENALTY} 分）`}
                      </span>
                      {isHintOpen ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {isHintOpen && (
                      <div className="mt-1.5 rounded-2xl bg-amber-50 border border-amber-300 p-3 text-sm text-amber-950 leading-relaxed animate-fade-slide">
                        💡 {q.hint}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </article>
          );
        })}

        {/* 若本關已完成，於底部顯示返回拼圖總部大按鈕 */}
        {stageCompleted && (
          <div className="pt-2">
            <button
              type="button"
              onClick={stage.isHidden ? onGameVictory : onBack}
              className="w-full py-4 rounded-2xl bg-emerald-700 text-white font-black text-base flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-transform"
            >
              <Puzzle className="w-5 h-5" />
              <span>
                {stage.isHidden
                  ? '查看「台中小小尋寶王」頒獎台'
                  : '拼圖已點亮！返回拼圖總部'}
              </span>
            </button>
          </div>
        )}
      </section>

      {/* 領隊救援跳過密碼＋原因彈窗 (GM Skip Modal) */}
      {gmTargetQuestion && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gm-skip-title"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white border-2 border-stone-800 p-6 shadow-2xl animate-fade-slide">
            <div className="flex items-center gap-2 text-rose-700 font-black text-sm mb-1">
              <KeyRound className="w-4 h-4" />
              <span>領隊大人專用救援通道</span>
            </div>
            <h3
              id="gm-skip-title"
              className="text-lg font-black text-stone-900 mb-1.5"
            >
              跳過第 {gmTargetQuestion.order} 題（大扣 {GM_SKIP_PENALTY} 分）
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed mb-4">
              使用領隊救援跳過將<strong>大扣 {GM_SKIP_PENALTY} 分</strong>
              ，請輸入領隊密碼（預設{' '}
              <code className="px-1.5 py-0.5 rounded bg-stone-100 font-mono font-bold text-stone-900">
                0000
              </code>
              ）並填寫跳過原因，以利最後結算評分。
            </p>

            <form onSubmit={handleConfirmGmSkip} className="space-y-3">
              <div>
                <label
                  htmlFor="gm-pin-input"
                  className="block text-xs font-bold text-stone-700 mb-1"
                >
                  領隊密碼
                </label>
                <input
                  id="gm-pin-input"
                  type="password"
                  inputMode="numeric"
                  value={gmPinInput}
                  onChange={(e) => {
                    setGmPinInput(e.target.value);
                    setGmErrorMsg(null);
                  }}
                  placeholder="輸入領隊密碼（0000）"
                  autoFocus
                  className="w-full px-4 py-2.5 rounded-2xl border-2 border-stone-300 text-center text-lg font-black tracking-widest focus:outline-none focus:border-stone-900"
                />
              </div>

              <div>
                <label
                  htmlFor="gm-reason-input"
                  className="block text-xs font-bold text-stone-700 mb-1"
                >
                  跳過原因（必填，供後續評分檢視）
                </label>
                <textarea
                  id="gm-reason-input"
                  rows={2}
                  value={gmReasonInput}
                  onChange={(e) => {
                    setGmReasonInput(e.target.value);
                    setGmErrorMsg(null);
                  }}
                  placeholder="例如：現場施工圍籬無法靠近觀察"
                  className="w-full px-3.5 py-2.5 rounded-2xl border-2 border-stone-300 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-900"
                />
              </div>

              {gmErrorMsg && (
                <p className="text-xs font-bold text-rose-600 text-center">
                  {gmErrorMsg}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setGmTargetQuestion(null)}
                  className="py-3 rounded-2xl bg-stone-100 text-stone-800 font-bold text-sm"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="py-3 rounded-2xl bg-stone-900 text-amber-300 font-bold text-sm"
                >
                  確認跳過
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. 關卡完成彈窗 */}
      {showStageClearModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="stage-clear-title"
        >
          <div className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-amber-50 to-white border-4 border-amber-500 p-6 text-center shadow-2xl animate-fade-slide">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-amber-400 flex items-center justify-center text-3xl shadow-md mb-4">
              {stage.emoji}
            </div>
            <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black mb-2">
              <Puzzle className="w-3.5 h-3.5" />
              關卡任務達成！
            </div>
            <h3
              id="stage-clear-title"
              className="text-2xl font-black text-stone-900 mb-1"
            >
              獲得第 {stage.stageNumber} 塊數位拼圖！
            </h3>
            <p className="text-base font-bold text-amber-800 mb-3">
              「{stage.puzzlePieceName}」
            </p>
            {stage.addressFragment && (
              <div className="rounded-2xl bg-stone-900 text-amber-300 px-3 py-2.5 mb-3 flex items-center justify-center gap-1.5 text-sm font-black">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>解鎖終點 GPS 座標碎片：「{stage.addressFragment}」</span>
              </div>
            )}
            <p className="text-sm font-black text-stone-700 mb-5">
              {activeTeam.id} 隊本關得分：{stageScore} 分
            </p>
            <button
              type="button"
              onClick={() => {
                setShowStageClearModal(false);
                onBack();
              }}
              className="w-full py-4 rounded-2xl bg-stone-900 text-amber-300 font-black text-base shadow-md active:scale-[0.98] transition-transform"
            >
              返回拼圖總部
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
