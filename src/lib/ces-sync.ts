/**
 * Decoupled Official CES Website Sync Adapter (Optional Extension Module).
 * Per specification Section 3 & 14: isolated from core local-first runtime so
 * offline / API-free operation never breaks.
 */

export interface OfficialSyncStatus {
  enabled: boolean;
  feedUrlConfigured: boolean;
  lastSyncedAt: string | null;
  mode: "local_snapshot_only" | "official_feed_ready";
  messageKo: string;
  messageEn: string;
}

export function getOfficialSyncStatus(): OfficialSyncStatus {
  const enabled = process.env.CES_OFFICIAL_SYNC_ENABLED === "true";
  const feedUrlConfigured = Boolean(process.env.CES_OFFICIAL_FEED_URL);

  if (!enabled || !feedUrlConfigured) {
    return {
      enabled: false,
      feedUrlConfigured,
      lastSyncedAt: null,
      mode: "local_snapshot_only",
      messageKo:
        "공식 CES 웹사이트 실시간 갱신 모듈은 현재 비활성화(Local-first 스냅샷 모드) 상태입니다. .env.local에 CES_OFFICIAL_SYNC_ENABLED=true 및 공식 피드 URL을 설정하면 별도 동기화 파이프라인을 연결할 수 있습니다.",
      messageEn:
        "Official CES web sync module is decoupled and disabled in Local-first snapshot mode. Configure CES_OFFICIAL_SYNC_ENABLED=true and feed URL in .env.local to activate.",
    };
  }

  return {
    enabled: true,
    feedUrlConfigured: true,
    lastSyncedAt: null,
    mode: "official_feed_ready",
    messageKo: "공식 CES 피드 어댑터가 설정되었습니다. 수동 동기화 트리거를 통해 최신 일정/수상 내역과 Diff를 비교할 수 있습니다.",
    messageEn: "Official CES feed adapter configured. Trigger manual sync to diff against local snapshots.",
  };
}
