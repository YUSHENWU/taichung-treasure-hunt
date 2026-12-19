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
  HIDDEN_STAGE,
  MAIN_STAGES,
  STAGES,
} from '../data/stages';
import {
  type CloudSyncConfig,
  fetchTeamFromCloud,
  getInitialTeamFromUrl,
  isTeamLockedByUrl,
  loadCloudConfig,
  type OrganizerApprovalsPayload,
  pushOrganizerApprovalToCloud,
  pushStageMemoryToCloud,
  pushTeamLocationToCloud,
  pushTeamToCloud,
  saveCloudConfig,
  type StageMemory,
  type TeamLocation,
} from '../utils/cloudSync';

const STORAGE_KEY = 'taichung_treasure_hunt_v2';

export const HINT_PENALTY = 3;
export const GM_SKIP_PENALTY = 10; // 跳過大扣分
export const DAY1_SAFE_BONUS = 15; // 第一天 17:30 前準時到家獎勵（由主辦方審核）
export const DAY2_SAFE_BONUS = 15; // 第二天安全完賽獎勵（由主辦方審核）
export const TICKET_BONUS = 20; // 取得「追分成功」車票額外加分（由主辦方審核）

export type TeamId = 'A' | 'B';

export interface GmSkipRecord {
  reason: string;
  timestamp: string;
}

export interface TeamData {
  id: TeamId;
  name: string;
  members: AgeGroup[];
  solvedQuestions: Record<string, string>;
  hintUsedQuestions: Record<string, boolean>;
  gmSkippedQuestions: Record<string, GmSkipRecord>;
  completedStages: string[];
  stageMemories?: Record<string, StageMemory>;
  gameVictory: boolean;
  completedAt?: string;
  /** 主辦方審核：第一天是否於 17:30 前準時到家（預設 false） */
  day1OnTimeConfirmed: boolean;
  /** 主辦方審核：第二天是否無奔跑安全完賽（預設 false） */
  day2SafeCompleted: boolean;
  /** 主辦方審核：是否取得「追分成功」紀念車票（預設 false） */
  zhuifenTicketBonusConfirmed: boolean;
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
    stageMemories: {},
    gameVictory: false,
    day1OnTimeConfirmed: false,
    day2SafeCompleted: false,
    zhuifenTicketBonusConfirmed: false,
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
  if (!Array.isArray(members) || members.length === 0) return '';
  return members
    .map(
      (id) =>
        AGE_GROUP_OPTIONS.find((opt) => opt.id === id)?.shortLabel ?? '高年級'
    )
    .join('、');
}

export interface TeamScoreBreakdown {
  teamBaseScore: number;
  questionScore: number;
  timeBonus: number;
  ticketBonus: number;
  day1OnTime: boolean;
  totalScore: number;
  hintUsedCount: number;
  gmSkipCount: number;
}

export function calculateTeamScore(team: TeamData): TeamScoreBreakdown {
  const members =
    Array.isArray(team?.members) && team.members.length > 0
      ? team.members
      : getDefaultMembers(team?.id === 'B' ? 'B' : 'A');
  const teamBaseScore = getTeamBaseQuestionScore(members);

  const solvedQuestions = team?.solvedQuestions ?? {};
  const gmSkippedQuestions = team?.gmSkippedQuestions ?? {};
  const hintUsedQuestions = team?.hintUsedQuestions ?? {};

  let questionScore = 0;
  for (const stage of STAGES) {
    for (const q of stage.questions) {
      if (!solvedQuestions[q.id]) continue;
      if (gmSkippedQuestions[q.id]) {
        questionScore -= GM_SKIP_PENALTY;
      } else {
        const penalty = hintUsedQuestions[q.id] ? HINT_PENALTY : 0;
        questionScore += Math.max(1, teamBaseScore - penalty);
      }
    }
  }
  questionScore = Math.round(questionScore * 10) / 10;

  const day1OnTime = team?.day1OnTimeConfirmed === true;
  const day1Bonus = day1OnTime ? DAY1_SAFE_BONUS : 0;
  const day2Bonus = team?.day2SafeCompleted === true ? DAY2_SAFE_BONUS : 0;
  const timeBonus = day1Bonus + day2Bonus;
  const ticketBonus = team?.zhuifenTicketBonusConfirmed === true ? TICKET_BONUS : 0;

  const totalScore = Math.max(
    0,
    Math.round((questionScore + timeBonus + ticketBonus) * 10) / 10
  );

  const hintUsedCount = Object.values(hintUsedQuestions).filter(Boolean).length;
  const gmSkipCount = Object.keys(gmSkippedQuestions).length;

  return {
    teamBaseScore,
    questionScore,
    timeBonus,
    ticketBonus,
    day1OnTime,
    totalScore,
    hintUsedCount,
    gmSkipCount,
  };
}

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';
export type LocationStatus =
  | 'idle'
  | 'locating'
  | 'shared'
  | 'denied'
  | 'unsupported';

interface GameContextValue {
  state: GameState;
  activeTeam: TeamData;
  isTeamLocked: boolean;
  rewardBreakdown: TeamScoreBreakdown;
  collectedPuzzleCount: number;
  isHiddenUnlocked: boolean;
  cloudConfig: CloudSyncConfig;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  locationStatus: LocationStatus;
  lastSharedLocation: TeamLocation | null;
  reportCurrentLocation: () => Promise<boolean>;
  updateCloudConfig: (next: CloudSyncConfig) => void;
  syncNow: () => Promise<void>;
  setActiveTeamId: (id: TeamId) => void;
  setOrganizerApproval: (
    teamId: TeamId,
    approvals: OrganizerApprovalsPayload
  ) => Promise<boolean>;
  updateTeamLogistics: (
    updates: Partial<Pick<TeamData, 'members'>>
  ) => void;
  saveStageMemory: (stageId: string, memory: StageMemory) => Promise<void>;
  finishAdventure: () => void;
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
  const [locationStatus, setLocationStatus] = useState<LocationStatus>('idle');
  const [lastSharedLocation, setLastSharedLocation] =
    useState<TeamLocation | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const activeTeam = state.teams[state.activeTeamId];

  const reportCurrentLocation = useCallback(async (): Promise<boolean> => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setLocationStatus('unsupported');
      return false;
    }

    setLocationStatus('locating');
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const loc: TeamLocation = {
            lat: Math.round(pos.coords.latitude * 100000) / 100000,
            lng: Math.round(pos.coords.longitude * 100000) / 100000,
            accuracy: Math.round(pos.coords.accuracy),
            updatedAt: new Date().toISOString(),
          };
          setLastSharedLocation(loc);
          setLocationStatus('shared');
          if (cloudConfig.dbUrl) {
            await pushTeamLocationToCloud(cloudConfig, activeTeam.id, loc);
          }
          resolve(true);
        },
        (err) => {
          if (err.code === err.PERMISSION_DENIED) {
            setLocationStatus('denied');
          } else {
            setLocationStatus('idle');
          }
          resolve(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 8000,
          maximumAge: 30000,
        }
      );
    });
  }, [cloudConfig, activeTeam.id]);

  // 若已開啟定位分享，網頁在前景開啟時每 60 秒自動更新一次安全位置
  useEffect(() => {
    if (locationStatus !== 'shared' || !cloudConfig.dbUrl) return;
    const timer = window.setInterval(() => {
      void reportCurrentLocation();
    }, 60000);
    return () => clearInterval(timer);
  }, [locationStatus, cloudConfig.dbUrl, reportCurrentLocation]);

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

  // 孩子端自動上傳自己的答題進度（不含主辦方審核欄位）
  useEffect(() => {
    if (!cloudConfig.dbUrl) return;
    const timer = window.setTimeout(() => {
      void syncNow();
    }, 450);
    return () => clearTimeout(timer);
  }, [
    activeTeam.solvedQuestions,
    activeTeam.hintUsedQuestions,
    activeTeam.gmSkippedQuestions,
    activeTeam.completedStages,
    activeTeam.gameVictory,
    cloudConfig.dbUrl,
    cloudConfig.roomCode,
    syncNow,
  ]);

  // 孩子端定期從 Firebase 拉取主辦方審核狀態（到家、完賽、車票加分）
  useEffect(() => {
    if (!cloudConfig.dbUrl) return;
    const pullApprovals = async () => {
      const remote = await fetchTeamFromCloud(cloudConfig, state.activeTeamId);
      if (!remote) return;
      setState((prev) => {
        const cur = prev.teams[prev.activeTeamId];
        const nextDay1 =
          typeof remote.day1OnTimeConfirmed === 'boolean'
            ? remote.day1OnTimeConfirmed
            : cur.day1OnTimeConfirmed;
        const nextDay2 =
          typeof remote.day2SafeCompleted === 'boolean'
            ? remote.day2SafeCompleted
            : cur.day2SafeCompleted;
        const nextTicket =
          typeof remote.zhuifenTicketBonusConfirmed === 'boolean'
            ? remote.zhuifenTicketBonusConfirmed
            : cur.zhuifenTicketBonusConfirmed;
        if (
          nextDay1 === cur.day1OnTimeConfirmed &&
          nextDay2 === cur.day2SafeCompleted &&
          nextTicket === cur.zhuifenTicketBonusConfirmed
        ) {
          return prev;
        }
        return {
          ...prev,
          teams: {
            ...prev.teams,
            [prev.activeTeamId]: {
              ...cur,
              day1OnTimeConfirmed: nextDay1,
              day2SafeCompleted: nextDay2,
              zhuifenTicketBonusConfirmed: nextTicket,
            },
          },
        };
      });
    };
    void pullApprovals();
    const timer = window.setInterval(() => {
      void pullApprovals();
    }, 15000);
    return () => clearInterval(timer);
  }, [cloudConfig, state.activeTeamId]);

  const setOrganizerApproval = async (
    teamId: TeamId,
    approvals: OrganizerApprovalsPayload
  ): Promise<boolean> => {
    setState((prev) => ({
      ...prev,
      teams: {
        ...prev.teams,
        [teamId]: {
          ...prev.teams[teamId],
          ...approvals,
        },
      },
    }));
    if (!cloudConfig.dbUrl) return true;
    return pushOrganizerApprovalToCloud(cloudConfig, teamId, approvals);
  };

  const updateCloudConfig = (next: CloudSyncConfig) => {
    saveCloudConfig(next);
    setCloudConfig(next);
  };

  const rewardBreakdown = useMemo(
    () => calculateTeamScore(activeTeam),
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
    updates: Partial<Pick<TeamData, 'members'>>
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

  const finishAdventure = () => {
    setState((prev) => {
      const current = prev.teams[prev.activeTeamId];
      return {
        ...prev,
        teams: {
          ...prev.teams,
          [prev.activeTeamId]: {
            ...current,
            gameVictory: true,
            completedAt: current.completedAt ?? new Date().toISOString(),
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

    if (cloudConfig.dbUrl && locationStatus !== 'denied') {
      void reportCurrentLocation();
    }

    return { stageJustCompleted, gameJustWon };
  };

  const saveStageMemory = async (stageId: string, memory: StageMemory) => {
    const teamId = state.activeTeamId;
    setState((prev) => {
      const current = prev.teams[teamId];
      return {
        ...prev,
        teams: {
          ...prev.teams,
          [teamId]: {
            ...current,
            stageMemories: {
              ...(current.stageMemories ?? {}),
              [stageId]: memory,
            },
          },
        },
      };
    });
    if (cloudConfig.dbUrl) {
      await pushStageMemoryToCloud(cloudConfig, teamId, stageId, memory);
    }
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
        locationStatus,
        lastSharedLocation,
        reportCurrentLocation,
        updateCloudConfig,
        syncNow,
        setActiveTeamId,
        setOrganizerApproval,
        updateTeamLogistics,
        saveStageMemory,
        finishAdventure,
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
