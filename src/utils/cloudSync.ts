import type { TeamData, TeamId } from '../context/GameContext';

export interface CloudSyncConfig {
  dbUrl: string;
  roomCode: string;
}

const SYNC_CONFIG_KEY = 'taichung_treasure_cloud_config_v1';
const DEFAULT_DB_URL = 'https://taichungcitytour-71580-default-rtdb.firebaseio.com';

export function normalizeDbUrl(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

export function loadCloudConfig(): CloudSyncConfig {
  const params = new URLSearchParams(window.location.search);
  const urlDb = params.get('db');
  const urlRoom = params.get('room');

  let saved: Partial<CloudSyncConfig> = {};
  try {
    const raw = localStorage.getItem(SYNC_CONFIG_KEY);
    if (raw) saved = JSON.parse(raw) as Partial<CloudSyncConfig>;
  } catch {
    // ignore
  }

  const envDb = import.meta.env.VITE_FIREBASE_DB_URL as string | undefined;
  const dbUrl = normalizeDbUrl(
    urlDb ?? saved.dbUrl ?? envDb ?? DEFAULT_DB_URL
  );
  const roomCode = (urlRoom ?? saved.roomCode ?? 'TC2026').trim() || 'TC2026';

  const config = { dbUrl, roomCode };
  if (urlDb || urlRoom) {
    saveCloudConfig(config);
  }
  return config;
}

export function saveCloudConfig(config: CloudSyncConfig): void {
  try {
    localStorage.setItem(
      SYNC_CONFIG_KEY,
      JSON.stringify({
        dbUrl: normalizeDbUrl(config.dbUrl),
        roomCode: config.roomCode.trim() || 'TC2026',
      })
    );
  } catch {
    // ignore
  }
}

export function getInitialTeamFromUrl(): TeamId | null {
  const params = new URLSearchParams(window.location.search);
  const team = params.get('team')?.toUpperCase();
  if (team === 'A' || team === 'B') return team;
  return null;
}

export function isTeamLockedByUrl(): boolean {
  return getInitialTeamFromUrl() !== null;
}

export interface TeamLocation {
  lat: number;
  lng: number;
  accuracy?: number;
  updatedAt: string;
}

export interface StageMemory {
  photoDataUrl?: string;
  lat?: number;
  lng?: number;
  capturedAt: string;
}

export interface SyncedTeamPayload extends TeamData {
  lastLocation?: TeamLocation;
  stageMemories?: Record<string, StageMemory>;
  updatedAt: string;
}

export async function pushStageMemoryToCloud(
  config: CloudSyncConfig,
  teamId: TeamId,
  stageId: string,
  memory: StageMemory
): Promise<boolean> {
  const base = normalizeDbUrl(config.dbUrl);
  if (!base || !config.roomCode) return false;

  try {
    const res = await fetch(
      `${base}/sessions/${encodeURIComponent(config.roomCode)}/teams/${teamId}/stageMemories/${encodeURIComponent(stageId)}.json`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(memory),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

export async function pushTeamLocationToCloud(
  config: CloudSyncConfig,
  teamId: TeamId,
  location: TeamLocation
): Promise<boolean> {
  const base = normalizeDbUrl(config.dbUrl);
  if (!base || !config.roomCode) return false;

  try {
    const res = await fetch(
      `${base}/sessions/${encodeURIComponent(config.roomCode)}/teams/${teamId}.json`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lastLocation: location,
          updatedAt: location.updatedAt,
        }),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * 孩子端只 PATCH 自己的答題進度欄位，不會覆蓋主辦方後台的審核欄位
 */
export async function pushTeamToCloud(
  config: CloudSyncConfig,
  team: TeamData
): Promise<boolean> {
  const base = normalizeDbUrl(config.dbUrl);
  if (!base || !config.roomCode) return false;

  const payload = {
    id: team.id,
    name: team.name,
    members: team.members,
    solvedQuestions: team.solvedQuestions,
    hintUsedQuestions: team.hintUsedQuestions,
    gmSkippedQuestions: team.gmSkippedQuestions,
    completedStages: team.completedStages,
    gameVictory: team.gameVictory,
    completedAt: team.completedAt ?? null,
    updatedAt: new Date().toISOString(),
  };

  try {
    const res = await fetch(
      `${base}/sessions/${encodeURIComponent(config.roomCode)}/teams/${team.id}.json`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

export interface OrganizerApprovalsPayload {
  day1OnTimeConfirmed?: boolean;
  day2SafeCompleted?: boolean;
  zhuifenTicketBonusConfirmed?: boolean;
}

/**
 * 主辦方後台 PATCH 審核欄位（到家、完賽、車票加分），不會覆蓋孩子端答題進度
 */
export async function pushOrganizerApprovalToCloud(
  config: CloudSyncConfig,
  teamId: TeamId,
  approvals: OrganizerApprovalsPayload
): Promise<boolean> {
  const base = normalizeDbUrl(config.dbUrl);
  if (!base || !config.roomCode) return false;

  try {
    const res = await fetch(
      `${base}/sessions/${encodeURIComponent(config.roomCode)}/teams/${teamId}.json`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...approvals,
          updatedAt: new Date().toISOString(),
        }),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchTeamFromCloud(
  config: CloudSyncConfig,
  teamId: TeamId
): Promise<Partial<SyncedTeamPayload> | null> {
  const base = normalizeDbUrl(config.dbUrl);
  if (!base || !config.roomCode) return null;

  try {
    const res = await fetch(
      `${base}/sessions/${encodeURIComponent(config.roomCode)}/teams/${teamId}.json`
    );
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<SyncedTeamPayload> | null;
    return data;
  } catch {
    return null;
  }
}

export async function fetchAllTeamsFromCloud(
  config: CloudSyncConfig
): Promise<Partial<Record<TeamId, SyncedTeamPayload>> | null> {
  const base = normalizeDbUrl(config.dbUrl);
  if (!base || !config.roomCode) return null;

  try {
    const res = await fetch(
      `${base}/sessions/${encodeURIComponent(config.roomCode)}/teams.json`
    );
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<
      Record<TeamId, SyncedTeamPayload>
    > | null;
    return data ?? {};
  } catch {
    return null;
  }
}

export function buildTeamShareUrl(
  config: CloudSyncConfig,
  teamId: TeamId
): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.searchParams.set('team', teamId);
  url.searchParams.set('room', config.roomCode || 'TC2026');
  if (config.dbUrl) {
    url.searchParams.set('db', normalizeDbUrl(config.dbUrl));
  }
  return url.toString();
}
