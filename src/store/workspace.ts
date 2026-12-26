"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Locale } from "@/lib/i18n";
import type { SupportedTimezone } from "@/lib/timezone";
import { DEFAULT_OPPORTUNITY_WEIGHTS, type OpportunityWeights } from "@/lib/scoring";
import type { BusinessOpportunity, ResearchReport, UserBookmark, UserNote } from "@/types/schema";

export interface PocCandidate {
  id: string;
  title: string;
  relatedEntityId: string;
  stage: "Idea" | "Scoping" | "Ready for PoC" | "In Review";
  ownerNote: string;
  createdAt: string;
}

export interface DataIssueReport {
  id: string;
  entityRef: string;
  description: string;
  createdAt: string;
  status: "Logged Locally";
}

interface WorkspaceState {
  locale: Locale;
  theme: "dark" | "light";
  timezone: SupportedTimezone;
  sidebarCollapsed: boolean;

  bookmarks: UserBookmark[];
  compareCompanyIds: string[];
  compareProductIds: string[];
  notes: UserNote[];
  pocCandidates: PocCandidate[];
  customOpportunities: BusinessOpportunity[];
  opportunityWeights: OpportunityWeights;
  visitedBoothIds: string[];
  boothMemos: Record<string, string>;
  savedReports: ResearchReport[];
  dataIssueReports: DataIssueReport[];

  // Actions
  setLocale: (locale: Locale) => void;
  toggleTheme: () => void;
  setTimezone: (tz: SupportedTimezone) => void;
  toggleSidebar: () => void;

  toggleBookmark: (
    entityType: UserBookmark["entityType"],
    entityId: string,
    label: string
  ) => void;
  isBookmarked: (entityType: UserBookmark["entityType"], entityId: string) => boolean;

  toggleCompareCompany: (companyId: string) => { ok: boolean; reason?: string };
  clearCompareCompanies: () => void;
  toggleCompareProduct: (productId: string) => { ok: boolean; reason?: string };
  clearCompareProducts: () => void;

  addNote: (note: Omit<UserNote, "id" | "sourceId" | "sourceLocator" | "sourceAsOf" | "verificationStatus" | "updatedAt" | "createdAt">) => void;
  deleteNote: (id: string) => void;

  addPocCandidate: (candidate: Omit<PocCandidate, "id" | "createdAt">) => void;
  updatePocStage: (id: string, stage: PocCandidate["stage"]) => void;
  deletePocCandidate: (id: string) => void;

  setOpportunityWeights: (weights: OpportunityWeights) => void;
  resetOpportunityWeights: () => void;
  addCustomOpportunity: (opp: BusinessOpportunity) => void;
  deleteCustomOpportunity: (id: string) => void;

  toggleVisitedBooth: (boothId: string) => void;
  setBoothMemo: (boothId: string, memo: string) => void;

  saveReport: (report: ResearchReport) => void;
  deleteReport: (id: string) => void;

  reportDataIssue: (entityRef: string, description: string) => void;

  exportWorkspaceJson: () => string;
  importWorkspaceJson: (jsonStr: string) => { ok: boolean; error?: string };
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      locale: "ko",
      theme: "dark",
      timezone: "Asia/Seoul",
      sidebarCollapsed: false,

      bookmarks: [
        {
          id: "bm-seed-nvidia",
          entityType: "company",
          entityId: "cmp-nvidia",
          label: "엔비디아 (NVIDIA)",
          createdAt: "2026-12-25T00:00:00Z",
          sourceId: "user-workspace",
          sourceLocator: "Workspace Default",
          sourceAsOf: "2026-12-25",
          verificationStatus: "Official Verified",
          updatedAt: "2026-12-25T00:00:00Z",
        },
        {
          id: "bm-seed-aibiz",
          entityType: "company",
          entityId: "cmp-aibiz",
          label: "에이아이비즈 (AIBIZ)",
          createdAt: "2026-12-25T00:00:00Z",
          sourceId: "user-workspace",
          sourceLocator: "Workspace Default",
          sourceAsOf: "2026-12-25",
          verificationStatus: "Official Verified",
          updatedAt: "2026-12-25T00:00:00Z",
        },
        {
          id: "bm-seed-tech",
          entityType: "technology",
          entityId: "tech-agent-security",
          label: "AI 에이전트 실행 제어 및 서명 전 보안",
          createdAt: "2026-12-25T00:00:00Z",
          sourceId: "user-workspace",
          sourceLocator: "Workspace Default",
          sourceAsOf: "2026-12-25",
          verificationStatus: "AI Analysis",
          updatedAt: "2026-12-25T00:00:00Z",
        },
      ],
      compareCompanyIds: ["cmp-nvidia", "cmp-aibiz", "cmp-rumien"],
      compareProductIds: ["prod-nvidia-vera", "prod-aibiz-dutchboy"],
      notes: [
        {
          id: "note-seed-1",
          entityType: "general",
          entityId: "ces-2027",
          title: "CES 2027 CTO 핵심 점검 포인트",
          content:
            "1) 폐쇄망 엣지 AI 진단(에이아이비즈) 및 AI 에이전트 서버 통제(알파카엑스·안암145) PoC 우선 검토\n2) 1월 6일 08:30 기조연설: 스텔란티스 불참(12/22) → WMG 단독 확정 반영 완료, Qualcomm CES Foundry(10:40)·Lenovo Sphere(17:00) 동선 점검",
          tags: ["CTO", "AI Infra", "PoC"],
          createdAt: "2026-12-25T00:00:00Z",
          sourceId: "user-workspace",
          sourceLocator: "Personal Note",
          sourceAsOf: "2026-12-25",
          verificationStatus: "AI Analysis",
          updatedAt: "2026-12-25T00:00:00Z",
        },
      ],
      pocCandidates: [
        {
          id: "poc-seed-1",
          title: "폐쇄망 AI 에이전트 실행 제어·감사 PoC (Alpacon / SignTrail 벤치마크)",
          relatedEntityId: "tech-agent-security",
          stage: "Ready for PoC",
          ownerNote: "보안팀·플랫폼팀 합동 4주 Shadow Audit 검토",
          createdAt: "2026-12-25T00:00:00Z",
        },
      ],
      customOpportunities: [],
      opportunityWeights: { ...DEFAULT_OPPORTUNITY_WEIGHTS },
      visitedBoothIds: [],
      boothMemos: {},
      savedReports: [],
      dataIssueReports: [],

      setLocale: (locale) => set({ locale }),
      toggleTheme: () => set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
      setTimezone: (timezone) => set({ timezone }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

      toggleBookmark: (entityType, entityId, label) =>
        set((state) => {
          const exists = state.bookmarks.some(
            (b) => b.entityType === entityType && b.entityId === entityId
          );
          if (exists) {
            return {
              bookmarks: state.bookmarks.filter(
                (b) => !(b.entityType === entityType && b.entityId === entityId)
              ),
            };
          }
          const now = new Date().toISOString();
          return {
            bookmarks: [
              {
                id: `bm-${entityType}-${entityId}`,
                entityType,
                entityId,
                label,
                createdAt: now,
                sourceId: "user-workspace",
                sourceLocator: "Local Workspace",
                sourceAsOf: now.slice(0, 10),
                verificationStatus: "Official Verified",
                updatedAt: now,
              },
              ...state.bookmarks,
            ],
          };
        }),

      isBookmarked: (entityType, entityId) =>
        get().bookmarks.some((b) => b.entityType === entityType && b.entityId === entityId),

      toggleCompareCompany: (companyId) => {
        const cur = get().compareCompanyIds;
        if (cur.includes(companyId)) {
          set({ compareCompanyIds: cur.filter((id) => id !== companyId) });
          return { ok: true };
        }
        if (cur.length >= 3) {
          return { ok: false, reason: "최대 3개 기업까지 비교할 수 있습니다." };
        }
        set({ compareCompanyIds: [...cur, companyId] });
        return { ok: true };
      },
      clearCompareCompanies: () => set({ compareCompanyIds: [] }),

      toggleCompareProduct: (productId) => {
        const cur = get().compareProductIds;
        if (cur.includes(productId)) {
          set({ compareProductIds: cur.filter((id) => id !== productId) });
          return { ok: true };
        }
        if (cur.length >= 3) {
          return { ok: false, reason: "최대 3개 제품까지 비교할 수 있습니다." };
        }
        set({ compareProductIds: [...cur, productId] });
        return { ok: true };
      },
      clearCompareProducts: () => set({ compareProductIds: [] }),

      addNote: (note) =>
        set((state) => {
          const now = new Date().toISOString();
          return {
            notes: [
              {
                ...note,
                id: `note-${Date.now()}`,
                createdAt: now,
                sourceId: "user-workspace",
                sourceLocator: "Personal Note",
                sourceAsOf: now.slice(0, 10),
                verificationStatus: "AI Analysis",
                updatedAt: now,
              },
              ...state.notes,
            ],
          };
        }),
      deleteNote: (id) => set((state) => ({ notes: state.notes.filter((n) => n.id !== id) })),

      addPocCandidate: (candidate) =>
        set((state) => ({
          pocCandidates: [
            { ...candidate, id: `poc-${Date.now()}`, createdAt: new Date().toISOString() },
            ...state.pocCandidates,
          ],
        })),
      updatePocStage: (id, stage) =>
        set((state) => ({
          pocCandidates: state.pocCandidates.map((p) => (p.id === id ? { ...p, stage } : p)),
        })),
      deletePocCandidate: (id) =>
        set((state) => ({ pocCandidates: state.pocCandidates.filter((p) => p.id !== id) })),

      setOpportunityWeights: (opportunityWeights) => set({ opportunityWeights }),
      resetOpportunityWeights: () => set({ opportunityWeights: { ...DEFAULT_OPPORTUNITY_WEIGHTS } }),
      addCustomOpportunity: (opp) =>
        set((state) => ({ customOpportunities: [opp, ...state.customOpportunities] })),
      deleteCustomOpportunity: (id) =>
        set((state) => ({
          customOpportunities: state.customOpportunities.filter((o) => o.id !== id),
        })),

      toggleVisitedBooth: (boothId) =>
        set((state) => ({
          visitedBoothIds: state.visitedBoothIds.includes(boothId)
            ? state.visitedBoothIds.filter((id) => id !== boothId)
            : [...state.visitedBoothIds, boothId],
        })),
      setBoothMemo: (boothId, memo) =>
        set((state) => ({ boothMemos: { ...state.boothMemos, [boothId]: memo } })),

      saveReport: (report) =>
        set((state) => ({
          savedReports: [report, ...state.savedReports.filter((r) => r.id !== report.id)].slice(0, 20),
        })),
      deleteReport: (id) =>
        set((state) => ({ savedReports: state.savedReports.filter((r) => r.id !== id) })),

      reportDataIssue: (entityRef, description) =>
        set((state) => ({
          dataIssueReports: [
            {
              id: `issue-${Date.now()}`,
              entityRef,
              description,
              createdAt: new Date().toISOString(),
              status: "Logged Locally",
            },
            ...state.dataIssueReports,
          ],
        })),

      exportWorkspaceJson: () => {
        const s = get();
        return JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            platform: "CES 2027 INSIGHT",
            bookmarks: s.bookmarks,
            compareCompanyIds: s.compareCompanyIds,
            compareProductIds: s.compareProductIds,
            notes: s.notes,
            pocCandidates: s.pocCandidates,
            customOpportunities: s.customOpportunities,
            opportunityWeights: s.opportunityWeights,
            visitedBoothIds: s.visitedBoothIds,
            boothMemos: s.boothMemos,
            savedReports: s.savedReports,
            dataIssueReports: s.dataIssueReports,
          },
          null,
          2
        );
      },

      importWorkspaceJson: (jsonStr) => {
        try {
          const parsed = JSON.parse(jsonStr);
          if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.bookmarks)) {
            return { ok: false, error: "올바른 CES 2027 INSIGHT 백업 JSON 형식이 아닙니다." };
          }
          const rawWeights = parsed.opportunityWeights;
          const weightKeys: Array<keyof OpportunityWeights> = [
            "marketPotential",
            "customerValue",
            "techFeasibility",
            "monetization",
            "differentiation",
          ];
          const hasValidWeights =
            rawWeights &&
            typeof rawWeights === "object" &&
            weightKeys.every(
              (k) =>
                typeof rawWeights[k] === "number" &&
                Number.isFinite(rawWeights[k]) &&
                rawWeights[k] >= 0 &&
                rawWeights[k] <= 100
            );
          set({
            bookmarks: parsed.bookmarks ?? [],
            compareCompanyIds: Array.isArray(parsed.compareCompanyIds) ? parsed.compareCompanyIds.slice(0, 3) : [],
            compareProductIds: Array.isArray(parsed.compareProductIds) ? parsed.compareProductIds.slice(0, 3) : [],
            notes: Array.isArray(parsed.notes) ? parsed.notes : [],
            pocCandidates: Array.isArray(parsed.pocCandidates) ? parsed.pocCandidates : [],
            customOpportunities: Array.isArray(parsed.customOpportunities) ? parsed.customOpportunities : [],
            opportunityWeights: hasValidWeights
              ? {
                  marketPotential: rawWeights.marketPotential,
                  customerValue: rawWeights.customerValue,
                  techFeasibility: rawWeights.techFeasibility,
                  monetization: rawWeights.monetization,
                  differentiation: rawWeights.differentiation,
                }
              : { ...DEFAULT_OPPORTUNITY_WEIGHTS },
            visitedBoothIds: Array.isArray(parsed.visitedBoothIds) ? parsed.visitedBoothIds : [],
            boothMemos: parsed.boothMemos && typeof parsed.boothMemos === "object" ? parsed.boothMemos : {},
            savedReports: Array.isArray(parsed.savedReports) ? parsed.savedReports : [],
            dataIssueReports: Array.isArray(parsed.dataIssueReports) ? parsed.dataIssueReports : [],
          });
          return { ok: true };
        } catch {
          return { ok: false, error: "JSON 파싱에 실패했습니다." };
        }
      },
    }),
    {
      name: "ces2027-insight-workspace-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        locale: state.locale,
        theme: state.theme,
        timezone: state.timezone,
        bookmarks: state.bookmarks,
        compareCompanyIds: state.compareCompanyIds,
        compareProductIds: state.compareProductIds,
        notes: state.notes,
        pocCandidates: state.pocCandidates,
        customOpportunities: state.customOpportunities,
        opportunityWeights: state.opportunityWeights,
        visitedBoothIds: state.visitedBoothIds,
        boothMemos: state.boothMemos,
        savedReports: state.savedReports,
        dataIssueReports: state.dataIssueReports,
      }),
    }
  )
);
