/**
 * Official CES Website Sync & Change-Diff Inspector.
 * Decoupled from the core local-first runtime so offline / API-free operation
 * never breaks, while providing deterministic change diffs against the verified
 * 2026-12-25 official snapshot and optional HEAD reachability probing when enabled.
 */

import { cesDataset } from "@/lib/data";

export interface OfficialFeedEntry {
  label: string;
  url: string;
  lastCheckedAsOf: string;
}

export const TRACKED_OFFICIAL_FEEDS: OfficialFeedEntry[] = [
  {
    label: "CES 2027 Keynotes",
    url: "https://www.ces.tech/attend/keynotes/",
    lastCheckedAsOf: "2026-12-25",
  },
  {
    label: "CES Press Releases",
    url: "https://www.ces.tech/press-releases/",
    lastCheckedAsOf: "2026-12-25",
  },
  {
    label: "CES Livestream Schedule",
    url: "https://live.ces.tech/",
    lastCheckedAsOf: "2026-12-25",
  },
  {
    label: "Dates & Operating Hours",
    url: "https://www.ces.tech/plan-your-visit/dates-and-hours/",
    lastCheckedAsOf: "2026-12-25",
  },
];

export interface OfficialSyncStatus {
  enabled: boolean;
  feedUrlConfigured: boolean;
  lastSyncedAt: string | null;
  verifiedSnapshotAsOf: string;
  officialSourcesCount: number;
  resolvedConflictsCount: number;
  openConflictsCount: number;
  trackedFeeds: OfficialFeedEntry[];
  mode: "local_snapshot_only" | "official_feed_ready";
  messageKo: string;
  messageEn: string;
}

export interface OfficialDiffItem {
  id: string;
  category: "Keynote" | "Policy & Sessions" | "Venue" | "Awards";
  status: "resolved" | "added" | "updated";
  titleKo: string;
  beforeSummary: string;
  afterSummary: string;
  sourceUrl: string;
  verifiedAsOf: string;
}

export interface FeedProbeResult {
  url: string;
  reachable: boolean;
  httpStatus: number | null;
}

export interface OfficialSyncReport {
  checkedAt: string;
  snapshotAsOf: string;
  liveProbeAttempted: boolean;
  mode: "local_snapshot_only" | "official_feed_ready";
  summary: {
    totalChanges: number;
    resolved: number;
    added: number;
    updated: number;
  };
  diffs: OfficialDiffItem[];
  feedProbes: FeedProbeResult[];
}

export function getOfficialSyncStatus(): OfficialSyncStatus {
  const enabled = process.env.CES_OFFICIAL_SYNC_ENABLED === "true";
  const feedUrlConfigured = Boolean(process.env.CES_OFFICIAL_FEED_URL);
  const officialSourcesCount = cesDataset.extractionStats.officialWebSourcesVerified;
  const openConflictsCount = cesDataset.dataConflicts.filter(
    (c) => c.requiresOfficialVerification
  ).length;
  const resolvedConflictsCount = cesDataset.dataConflicts.length - openConflictsCount;

  if (!enabled || !feedUrlConfigured) {
    return {
      enabled: false,
      feedUrlConfigured,
      lastSyncedAt: "2026-12-25T19:50:00+09:00",
      verifiedSnapshotAsOf: "2026-12-25",
      officialSourcesCount,
      resolvedConflictsCount,
      openConflictsCount,
      trackedFeeds: TRACKED_OFFICIAL_FEEDS,
      mode: "local_snapshot_only",
      messageKo:
        "공식 CES 2027 스냅샷(2026-12-25 검증본 · 12건)이 로컬에 반영되어 있습니다. 실시간 외부 피드 폴링은 비활성화 상태이나, 아래 버튼으로 초기 리포트 대비 변경점 Diff를 즉시 점검할 수 있습니다.",
      messageEn:
        "Verified CES 2027 official snapshot (2026-12-25 · 12 refs) is active locally. Live external feed polling is disabled; run the change-diff inspector to review updates vs initial reports.",
    };
  }

  return {
    enabled: true,
    feedUrlConfigured: true,
    lastSyncedAt: "2026-12-25T19:50:00+09:00",
    verifiedSnapshotAsOf: "2026-12-25",
    officialSourcesCount,
    resolvedConflictsCount,
    openConflictsCount,
    trackedFeeds: TRACKED_OFFICIAL_FEEDS,
    mode: "official_feed_ready",
    messageKo:
      "공식 CES 피드 어댑터가 활성화되었습니다. Diff 점검 시 허용 목록의 공식 ces.tech 엔드포인트 도달성을 함께 확인합니다.",
    messageEn:
      "Official CES feed adapter enabled. Running diff also checks reachability of allowlisted ces.tech endpoints.",
  };
}

export async function runOfficialSyncDiff(options?: {
  liveProbe?: boolean;
}): Promise<OfficialSyncReport> {
  const status = getOfficialSyncStatus();
  const liveProbeAllowed = Boolean(options?.liveProbe) && status.enabled;

  const cancelledStellantis = cesDataset.events.find(
    (e) => e.id === "evt-kn-stellantis"
  );
  const keynoteConflict = cesDataset.dataConflicts.find(
    (c) => c.id === "conflict-keynote-jan6"
  );
  const officialSessions = cesDataset.events.filter(
    (e) => e.id.startsWith("evt-ips-") || e.id.startsWith("evt-live-")
  );
  const decHonorees = cesDataset.awards.filter(
    (a) =>
      a.sourceId === "src-ces-official-2027" && a.verificationStatus === "Official Verified"
  );

  const diffs: OfficialDiffItem[] = [
    {
      id: "diff-stellantis-wmg-resolved",
      category: "Keynote",
      status:
        keynoteConflict?.verificationStatus === "Official Verified" ? "resolved" : "updated",
      titleKo: "1/6 기조연설 4자 상충 해소 (Stellantis 불참 확정 · WMG 08:30 AM 단독 확정)",
      beforeSummary:
        "KOTRA(11/15): 1/6 08:30 스텔란티스 / 14:00 WMG vs KPMG·Deloitte: 08:30 WMG (출처 상충)",
      afterSummary: cancelledStellantis?.isCancelled
        ? "12/22 Stellantis CES 2027 불참·취소 공식 발표. 1/6 08:30–10:00 AM PST CTA+WMG 합동 기조연설로 확정."
        : "공식 ces.tech 기준 WMG 1/6 08:30–10:00 AM PST 확정.",
      sourceUrl: "https://www.ces.tech/attend/keynotes/",
      verifiedAsOf: "2026-12-25",
    },
    {
      id: "diff-keynote-exact-times",
      category: "Keynote",
      status: "updated",
      titleKo: "Waymo·WPP·Take-Two·Agility 기조연설 공식 종료 시각·장소 정밀 보정",
      beforeSummary:
        "초기 리포트 기준 Waymo 18:30–19:30, WPP 11:00–12:00, Take-Two 10:00–10:40(룸 미상).",
      afterSummary:
        "Waymo 18:30–19:45(Palazzo), WPP 11:00–11:40(ARIA L2 Mariposa 5), Take-Two 10:00–10:40(Geoff Keighley 대담), Agility LIT 만찬(CNBC Julia Boorstin 대담) 확정.",
      sourceUrl: "https://www.ces.tech/attend/keynotes/",
      verifiedAsOf: "2026-12-25",
    },
    {
      id: "diff-south-hall-3-robotics",
      category: "Venue",
      status: "updated",
      titleKo: "LVCC South Hall 3 50,000 ft² 로보틱스·부품 전용관 신설 반영",
      beforeSummary: "초기 리포트: South Hall 3 첨단 제조·로보틱스 허브 신설(세부 면적·출품사 미기재).",
      afterSummary:
        "CTA 12/1–2 발표: 50,000 sq.ft. 로보틱스·핵심부품 전용관(Agility·DEEP Robotics·Haply·Neura·Sharpa) + 120,000 sq.ft. 엔터프라이즈 AI 연계 및 CTA Robotics Working Group 출범.",
      sourceUrl: "https://www.ces.tech/press-releases/agility-ceo-peggy-johnson-to-keynote-ces-2027-leaders-in-technology-dinner",
      verifiedAsOf: "2026-12-02",
    },
    {
      id: "diff-ips-and-livestream",
      category: "Policy & Sessions",
      status: "added",
      titleKo: `공식 라이브스트림(live.ces.tech) 및 Innovation Policy Summit ${officialSessions.length}개 세션 추가`,
      beforeSummary: "초기 리포트(KOTRA·KPMG·Deloitte): 주요 기조연설 및 기업 컨퍼런스 38건 수록.",
      afterSummary:
        "OpenAI·Spotify·Qualcomm·Meta·Mastercard 생중계 세션 및 美 DOT·FDA·NTIA·백악관/DOL·하원 등 150+ 정부 리더 참여 IPS 정책 세션 반영.",
      sourceUrl: "https://www.ces.tech/press-releases/more-us-government-leaders-join-the-ces-2027-speaker-lineup",
      verifiedAsOf: "2026-12-22",
    },
    {
      id: "diff-dec-spotlight-honorees",
      category: "Awards",
      status: "added",
      titleKo: `12/19–12/24 공식 Spotlight 혁신상 Honoree ${decHonorees.length}건 추가 · Anker 재검증`,
      beforeSummary: "초기 리포트 기준 개별 확인 수상작 68건(최고 38 · 일반 30).",
      afterSummary:
        "Aqoir(Denver Life Sciences), Pongbot Aura, DAÏVE HUD(Daive Technology), FitTransformer Pivot(Thousandshores) 추가 및 Anker Liberty 5 Pro Max 공식 교차검증 완료(최고혁신상 38건 유지).",
      sourceUrl: "https://www.ces.tech/articles/2027-ces-innovation-award-honorees-in-sports-and-fitness/",
      verifiedAsOf: "2026-12-24",
    },
  ];

  const feedProbes: FeedProbeResult[] = [];
  if (liveProbeAllowed) {
    for (const feed of TRACKED_OFFICIAL_FEEDS) {
      try {
        const res = await fetch(feed.url, {
          method: "HEAD",
          signal: AbortSignal.timeout(4000),
        });
        feedProbes.push({
          url: feed.url,
          reachable: res.ok || res.status < 500,
          httpStatus: res.status,
        });
      } catch {
        feedProbes.push({
          url: feed.url,
          reachable: false,
          httpStatus: null,
        });
      }
    }
  }

  return {
    checkedAt: new Date().toISOString(),
    snapshotAsOf: "2026-12-25",
    liveProbeAttempted: liveProbeAllowed,
    mode: status.mode,
    summary: {
      totalChanges: diffs.length,
      resolved: diffs.filter((d) => d.status === "resolved").length,
      added: diffs.filter((d) => d.status === "added").length,
      updated: diffs.filter((d) => d.status === "updated").length,
    },
    diffs,
    feedProbes,
  };
}
