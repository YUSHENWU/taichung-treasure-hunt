import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  AGE_GROUP_OPTIONS,
  type AgeGroup,
  GAME_CONFIG,
  HIDDEN_STAGE,
  MAIN_STAGES,
  STAGES,
} from '../data/stages';
import {
  type CloudSyncConfig,
  getInitialTeamFromUrl,
  isTeamLockedByUrl,
  loadCloudConfig,
  pushTeamToCloud,
  saveCloudConfig,
} from '../utils/cloudSync';

const STORAGE_KEY = 'taichung_treasure_hunt_v2';

export const HINT_PENALTY = 3;
export const GM_SKIP_PENALTY = 10; // 跳過大扣分
export const DAY1_SAFE_BONUS = 15; // 第一天 17:30 前安全抵達南屯獎勵
export const DAY2_SAFE_BONUS = 15; // 第二天從容安全完賽獎勵（避免奔跑）
export const SAFE_TIME_BONUS = DAY1_SAFE_BONUS + DAY2_SAFE_BONUS;
export const DAY1_CURFEW_MINUTES = 17 * 60 + 30; // 17:30
export const TEAM_BASE_EXPENSE_ALLOWANCE = 2000; // 兩天每組4人公費基準 2000 元

export type TeamId = 'A' | 'B';

export interface GmSkipRecord {
  reason: string;
  timestamp: string;
}

export interface TeamExpenses {
  transport: number;
  food: number;
  other: number;
}

export interface TeamData {
  id: TeamId;
  name: string;
  members: AgeGroup[];
  solvedQuestions: Record<string, string>;
  hintUsedQuestions: Record<string, boolean>;
  gmSkippedQuestions: Record<string, GmSkipRecord>;
  completedStages: string[];
  gameVictory: boolean;
  completedAt?: string;
  day1NantunArrival: string; // HH:mm (目標 17:30 前)
  day2SafeCompleted: boolean;
  expenses: TeamExpenses;
}

export interface GameState {
  activeTeamId: TeamId;
  teams: Record<TeamId, TeamData>;
}

function getDefaultMembers(id: TeamId): AgeGroup[] {
  return id === 'A'
    ? ['junior_high', 'upper', 'middle', 'kindergarten']
    : ['junior_high', 'upper', 'middle', 'lower'];
}

function createDefaultTeam(id: TeamId): TeamData {
  return {
    id,
    name: id === 'A' ? 'A 隊（小隊長領軍）' : 'B 隊（小隊長領軍）',
    members: getDefaultMembers(id),
    solvedQuestions: {},
    hintUsedQuestions: {},
    gmSkippedQuestions: {},
    completedStages: [],
    gameVictory: false,
    day1NantunArrival: '17:00',
    day2SafeCompleted: true,
    expenses: {
      transport: 0,
      food: 0,
      other: 0,
    },
  };
}

const DEFAULT_STATE: GameState = {
  activeTeamId: 'A',
  teams: {
    A: createDefaultTeam('A'),
    B: createDefaultTeam('B'),
  },
};

function loadInitialState(): GameState {
  const urlTeam = getInitialTeamFromUrl();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return urlTeam
        ? { ...DEFAULT_STATE, activeTeamId: urlTeam }
        : DEFAULT_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const teamA = { ...createDefaultTeam('A'), ...(parsed.teams?.A ?? {}) };
    const teamB = { ...createDefaultTeam('B'), ...(parsed.teams?.B ?? {}) };
    if (!Array.isArray(teamA.members) || teamA.members.length === 0) {
      teamA.members = getDefaultMembers('A');
    }
    if (!Array.isArray(teamB.members) || teamB.members.length === 0) {
      teamB.members = getDefaultMembers('B');
    }
    return {
      activeTeamId: urlTeam ?? (parsed.activeTeamId === 'B' ? 'B' : 'A'),
      teams: { A: teamA, B: teamB },
    };
  } catch {
    return urlTeam
      ? { ...DEFAULT_STATE, activeTeamId: urlTeam }
      : DEFAULT_STATE;
  }
}

export function getAgeBaseScore(ageGroup: AgeGroup): number {
  return (
    AGE_GROUP_OPTIONS.find((opt) => opt.id === ageGroup)?.baseScore ?? 10
  );
}

/**
 * 依整組4位成員年齡結構，在遊戲開始時即固定該組每題基礎分數（年齡越大分數越低）
 */
export function getTeamBaseQuestionScore(members: AgeGroup[]): number {
  if (!members || members.length === 0) return 10;
  const total = members.reduce((sum, age) => sum + getAgeBaseScore(age), 0);
  return Math.round((total / members.length) * 10) / 10;
}

export function formatMembersSummary(members: AgeGroup[]): string {
  return members
    .map(
      (id) =>
        AGE_GROUP_OPTIONS.find((opt) => opt.id === id)?.shortLabel ?? '高年級'
    )
    .join('、');
}

function parseMinutes(hhmm: string): number | null {
  if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return null;
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export interface TeamRewardBreakdown {
  teamBaseScore: number;
  questionScore: number;
  timeBonus: number;
  day1OnTime: boolean;
  totalScore: number;
  totalExpense: number;
  rewardPerPerson: number;
  teamTotalReward: number;
  hintUsedCount: number;
  gmSkipCount: number;
}

export function calculateTeamReward(team: TeamData): TeamRewardBreakdown {
  const members =
    Array.isArray(team.members) && team.members.length > 0
      ? team.members
      : getDefaultMembers(team.id);
  const teamBaseScore = getTeamBaseQuestionScore(members);

  let questionScore = 0;
  for (const stage of STAGES) {
    for (const q of stage.questions) {
      if (!team.solvedQuestions[q.id]) continue;
      if (team.gmSkippedQuestions[q.id]) {
        questionScore -= GM_SKIP_PENALTY;
      } else {
        const penalty = team.hintUsedQuestions[q.id] ? HINT_PENALTY : 0;
        questionScore += Math.max(1, teamBaseScore - penalty);
      }
    }
  }
  questionScore = Math.round(questionScore * 10) / 10;

  const arrivalMin = parseMinutes(team.day1NantunArrival);
  let day1Bonus = DAY1_SAFE_BONUS;
  let day1OnTime = true;
  if (arrivalMin !== null && arrivalMin > DAY1_CURFEW_MINUTES) {
    day1OnTime = false;
    const lateBlocks = Math.ceil((arrivalMin - DAY1_CURFEW_MINUTES) / 15);
    day1Bonus = Math.max(0, DAY1_SAFE_BONUS - lateBlocks * 3);
  }

  const day2Bonus = team.day2SafeCompleted ? DAY2_SAFE_BONUS : 0;
  const timeBonus = day1Bonus + day2Bonus;

  const totalScore = Math.max(
    0,
    Math.round((questionScore + timeBonus) * 10) / 10
  );
  const totalExpense =
    (team.expenses.transport || 0) +
    (team.expenses.food || 0) +
    (team.expenses.other || 0);

  // 換算每人可用金額：保底 300 元，上限 800 元
  const scoreRatio = Math.max(0, Math.min(1, totalScore / 430));
  const overspendPerPerson = Math.max(
    0,
    (totalExpense - TEAM_BASE_EXPENSE_ALLOWANCE) / 4
  );
  const rawReward =
    GAME_CONFIG.minRewardPerPerson +
    scoreRatio *
      (GAME_CONFIG.maxRewardPerPerson - GAME_CONFIG.minRewardPerPerson) -
    overspendPerPerson * 0.5;

  const rewardPerPerson = Math.min(
    GAME_CONFIG.maxRewardPerPerson,
    Math.max(
      GAME_CONFIG.minRewardPerPerson,
      Math.round(rawReward / 10) * 10
    )
  );

  const hintUsedCount = Object.values(team.hintUsedQuestions).filter(
    Boolean
  ).length;
  const gmSkipCount = Object.keys(team.gmSkippedQuestions).length;

  return {
    teamBaseScore,
    questionScore,
    timeBonus,
    day1OnTime,
    totalScore,
    totalExpense,
    rewardPerPerson,
    teamTotalReward: rewardPerPerson * 4,
    hintUsedCount,
    gmSkipCount,
  };
}

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

interface GameContextValue {
  state: GameState;
  activeTeam: TeamData;
  isTeamLocked: boolean;
  rewardBreakdown: TeamRewardBreakdown;
  collectedPuzzleCount: number;
  isHiddenUnlocked: boolean;
  cloudConfig: CloudSyncConfig;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  updateCloudConfig: (next: CloudSyncConfig) => void;
  syncNow: () => Promise<void>;
  setActiveTeamId: (id: TeamId) => void;
  updateTeamLogistics: (
    updates: Partial<
      Pick<
        TeamData,
        'day1NantunArrival' | 'day2SafeCompleted' | 'expenses' | 'members'
      >
    >
  ) => void;
  getStageSolvedCount: (stageId: string) => number;
  getStageScore: (stageId: string) => number;
  getQuestionScore: (questionId: string) => number;
  isStageCompleted: (stageId: string) => boolean;
  isQuestionSolved: (questionId: string) => boolean;
  isHintUsed: (questionId: string) => boolean;
  useHint: (questionId: string) => void;
  solveQuestion: (
    stageId: string,
    questionId: string,
    answer: string,
    gmSkipReason?: string
  ) => { stageJustCompleted: boolean; gameJustWon: boolean };
  resetGame: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<GameState>(loadInitialState);
  const [isTeamLocked] = useState<boolean>(isTeamLockedByUrl);
  const [cloudConfig, setCloudConfig] = useState<CloudSyncConfig>(loadCloudConfig);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const activeTeam = state.teams[state.activeTeamId];

  const syncNow = useCallback(async () => {
    if (!cloudConfig.dbUrl) return;
    setSyncStatus('syncing');
    const ok = await pushTeamToCloud(cloudConfig, activeTeam);
    if (ok) {
      setSyncStatus('synced');
      setLastSyncedAt(new Date().toISOString());
    } else {
      setSyncStatus('error');
    }
  }, [cloudConfig, activeTeam]);

  useEffect(() => {
    if (!cloudConfig.dbUrl) return;
    const timer = window.setTimeout(() => {
      void syncNow();
    }, 450);
    return () => clearTimeout(timer);
  }, [activeTeam, cloudConfig.dbUrl, cloudConfig.roomCode, syncNow]);

  const updateCloudConfig = (next: CloudSyncConfig) => {
    saveCloudConfig(next);
    setCloudConfig(next);
  };

  const rewardBreakdown = useMemo(
    () => calculateTeamReward(activeTeam),
    [activeTeam]
  );

  const collectedPuzzleCount = useMemo(
    () =>
      MAIN_STAGES.filter((stage) =>
        activeTeam.completedStages.includes(stage.id)
      ).length,
    [activeTeam.completedStages]
  );

  const isHiddenUnlocked = collectedPuzzleCount === MAIN_STAGES.length;

  const setActiveTeamId = (id: TeamId) => {
    if (isTeamLocked) return;
    setState((prev) => ({ ...prev, activeTeamId: id }));
  };

  const updateTeamLogistics = (
    updates: Partial<
      Pick<
        TeamData,
        'day1NantunArrival' | 'day2SafeCompleted' | 'expenses' | 'members'
      >
    >
  ) => {
    setState((prev) => {
      const current = prev.teams[prev.activeTeamId];
      return {
        ...prev,
        teams: {
          ...prev.teams,
          [prev.activeTeamId]: {
            ...current,
            ...updates,
          },
        },
      };
    });
  };

  const getQuestionScore = (questionId: string): number => {
    if (!activeTeam.solvedQuestions[questionId]) return 0;
    if (activeTeam.gmSkippedQuestions[questionId]) return -GM_SKIP_PENALTY;
    const penalty = activeTeam.hintUsedQuestions[questionId] ? HINT_PENALTY : 0;
    return Math.max(1, rewardBreakdown.teamBaseScore - penalty);
  };

  const getStageScore = (stageId: string): number => {
    const stage = STAGES.find((s) => s.id === stageId);
    if (!stage) return 0;
    const sum = stage.questions.reduce(
      (acc, q) => acc + getQuestionScore(q.id),
      0
    );
    return Math.round(sum * 10) / 10;
  };

  const getStageSolvedCount = (stageId: string): number => {
    const stage = STAGES.find((s) => s.id === stageId);
    if (!stage) return 0;
    return stage.questions.filter((q) =>
      Boolean(activeTeam.solvedQuestions[q.id])
    ).length;
  };

  const isStageCompleted = (stageId: string): boolean =>
    activeTeam.completedStages.includes(stageId);

  const isQuestionSolved = (questionId: string): boolean =>
    Boolean(activeTeam.solvedQuestions[questionId]);

  const isHintUsed = (questionId: string): boolean =>
    Boolean(activeTeam.hintUsedQuestions[questionId]);

  const useHint = (questionId: string) => {
    setState((prev) => {
      const team = prev.teams[prev.activeTeamId];
      if (
        team.hintUsedQuestions[questionId] ||
        team.solvedQuestions[questionId]
      ) {
        return prev;
      }
      return {
        ...prev,
        teams: {
          ...prev.teams,
          [prev.activeTeamId]: {
            ...team,
            hintUsedQuestions: {
              ...team.hintUsedQuestions,
              [questionId]: true,
            },
          },
        },
      };
    });
  };

  const solveQuestion = (
    stageId: string,
    questionId: string,
    answer: string,
    gmSkipReason?: string
  ): { stageJustCompleted: boolean; gameJustWon: boolean } => {
    const stage = STAGES.find((s) => s.id === stageId);
    if (!stage) {
      return { stageJustCompleted: false, gameJustWon: false };
    }

    const nextSolved = {
      ...activeTeam.solvedQuestions,
      [questionId]: answer,
    };
    const nextGmSkipped = gmSkipReason
      ? {
          ...activeTeam.gmSkippedQuestions,
          [questionId]: {
            reason: gmSkipReason,
            timestamp: new Date().toISOString(),
          },
        }
      : activeTeam.gmSkippedQuestions;

    const allQuestionsSolved = stage.questions.every((q) =>
      Boolean(nextSolved[q.id])
    );
    const wasStageCompleted = activeTeam.completedStages.includes(stageId);
    const stageJustCompleted = allQuestionsSolved && !wasStageCompleted;

    const nextCompletedStages =
      allQuestionsSolved && !wasStageCompleted
        ? [...activeTeam.completedStages, stageId]
        : activeTeam.completedStages;

    const isHidden = stageId === HIDDEN_STAGE.id;
    const gameJustWon =
      isHidden && allQuestionsSolved && !activeTeam.gameVictory;

    setState((prev) => ({
      ...prev,
      teams: {
        ...prev.teams,
        [prev.activeTeamId]: {
          ...prev.teams[prev.activeTeamId],
          solvedQuestions: nextSolved,
          gmSkippedQuestions: nextGmSkipped,
          completedStages: nextCompletedStages,
          gameVictory: prev.teams[prev.activeTeamId].gameVictory || gameJustWon,
          completedAt: gameJustWon
            ? new Date().toISOString()
            : prev.teams[prev.activeTeamId].completedAt,
        },
      },
    }));

    return { stageJustCompleted, gameJustWon };
  };

  const resetGame = () => {
    setState((prev) => ({
      ...prev,
      teams: {
        ...prev.teams,
        [prev.activeTeamId]: createDefaultTeam(prev.activeTeamId),
      },
    }));
  };

  return (
    <GameContext.Provider
      value={{
        state,
        activeTeam,
        isTeamLocked,
        rewardBreakdown,
        collectedPuzzleCount,
        isHiddenUnlocked,
        cloudConfig,
        syncStatus,
        lastSyncedAt,
        updateCloudConfig,
        syncNow,
        setActiveTeamId,
        updateTeamLogistics,
        getStageSolvedCount,
        getStageScore,
        getQuestionScore,
        isStageCompleted,
        isQuestionSolved,
        isHintUsed,
        useHint,
        solveQuestion,
        resetGame,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return ctx;
}
