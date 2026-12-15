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
  // 1. 優先讀取網址參數 (?db=...&room=...&team=...)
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

export interface SyncedTeamPayload extends TeamData {
  updatedAt: string;
}

export async function pushTeamToCloud(
  config: CloudSyncConfig,
  team: TeamData
): Promise<boolean> {
  const base = normalizeDbUrl(config.dbUrl);
  if (!base || !config.roomCode) return false;

  const payload: SyncedTeamPayload = {
    ...team,
    updatedAt: new Date().toISOString(),
  };

  try {
    const res = await fetch(
      `${base}/sessions/${encodeURIComponent(config.roomCode)}/teams/${team.id}.json`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    );
    return res.ok;
  } catch {
    return false;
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
