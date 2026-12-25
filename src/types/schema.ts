import { z } from "zod";

export const VerificationStatusSchema = z.enum([
  "Source Reported",
  "Cross Checked",
  "Official Verified",
  "Conflicting",
  "Unverified",
  "AI Analysis",
]);

export type VerificationStatus = z.infer<typeof VerificationStatusSchema>;

export const ProvenanceSchema = z.object({
  id: z.string().min(1),
  sourceId: z.string().min(1),
  sourceLocator: z.string().min(1),
  sourceAsOf: z.string().min(1),
  verificationStatus: VerificationStatusSchema,
  updatedAt: z.string().min(1),
});

export type Provenance = z.infer<typeof ProvenanceSchema>;

// 1. SourceDocument
export const SourceDocumentSchema = ProvenanceSchema.extend({
  title: z.string(),
  titleEn: z.string(),
  publisher: z.string(),
  fileType: z.enum(["pdf", "pptx", "json", "web"]),
  pageOrSlideCount: z.number().int().positive(),
  publishedDate: z.string(),
  reportCode: z.string().nullable(),
  summary: z.string(),
  copyrightNotice: z.string(),
});
export type SourceDocument = z.infer<typeof SourceDocumentSchema>;

// 2. SourcePage (structured summary/index only — no full raw redistribution)
export const SourcePageSchema = ProvenanceSchema.extend({
  documentId: z.string(),
  unitType: z.enum(["page", "slide", "web"]),
  number: z.number().int().positive(),
  section: z.string(),
  title: z.string(),
  summary: z.string(),
  keywords: z.array(z.string()),
  hasTable: z.boolean(),
  charCount: z.number().int().nonnegative(),
});
export type SourcePage = z.infer<typeof SourcePageSchema>;

// 3. Speaker
export const SpeakerSchema = ProvenanceSchema.extend({
  nameKo: z.string(),
  nameEn: z.string(),
  titleKo: z.string(),
  titleEn: z.string(),
  companyId: z.string().nullable(),
  companyName: z.string(),
  bioSummary: z.string(),
});
export type Speaker = z.infer<typeof SpeakerSchema>;

// 4. Event
export const EventSchema = ProvenanceSchema.extend({
  titleKo: z.string(),
  titleEn: z.string(),
  eventType: z.enum([
    "Media Day",
    "Keynote",
    "Press Conference",
    "Conference",
    "CES Foundry",
    "Startup Pitching",
    "Networking",
  ]),
  industry: z.string(),
  startIsoPst: z.string(), // e.g. "2027-01-05T18:30:00-08:00"
  endIsoPst: z.string().nullable(),
  timeTbd: z.boolean().default(false),
  venueId: z.string().nullable(),
  venueName: z.string(),
  room: z.string().nullable(),
  descriptionKo: z.string(),
  descriptionEn: z.string(),
  speakerIds: z.array(z.string()),
  companyIds: z.array(z.string()),
  importance: z.number().int().min(1).max(5).nullable(),
  conflictId: z.string().nullable(),
  livestreamUrl: z.string().nullable().optional(),
  isCancelled: z.boolean().optional(),
});
export type EventItem = z.infer<typeof EventSchema>;

// 5. Keynote
export const KeynoteSchema = ProvenanceSchema.extend({
  eventId: z.string(),
  speakerId: z.string(),
  companyName: z.string(),
  themeKo: z.string(),
  themeEn: z.string(),
  keyTopics: z.array(z.string()),
  kotraSchedule: z.string().nullable(),
  kpmgSchedule: z.string().nullable(),
  conflictId: z.string().nullable(),
});
export type Keynote = z.infer<typeof KeynoteSchema>;

// 6. TechnologyCategory (CTA / KPMG / Enterprise / Deloitte / PwC taxonomies)
export const TechnologyCategorySchema = ProvenanceSchema.extend({
  taxonomy: z.enum([
    "CTA_PILLAR",
    "KPMG_KEYWORD",
    "ENTERPRISE_ANGLE",
    "RADAR_DOMAIN",
    "DELOITTE_WATCHPOINT",
    "PWC_KOREA_NEXT_8",
  ]),
  nameKo: z.string(),
  nameEn: z.string(),
  descriptionKo: z.string(),
  descriptionEn: z.string(),
  colorToken: z.string(),
  subtopics: z.array(z.string()),
});
export type TechnologyCategory = z.infer<typeof TechnologyCategorySchema>;

// 7. Technology
export const TechnologySchema = ProvenanceSchema.extend({
  nameKo: z.string(),
  nameEn: z.string(),
  definitionKo: z.string(),
  definitionEn: z.string(),
  keyTraits: z.array(z.string()),
  ctaPillar: z.enum(["Foundation", "Transformation", "Exploration"]),
  kpmgKeywords: z.array(z.string()),
  enterpriseAngles: z.array(z.string()),
  radarDomain: z.enum([
    "AI & Computing",
    "Cloud & Data",
    "Robotics & Physical AI",
    "Cybersecurity",
    "Mobility",
    "Digital Health",
    "XR & Spatial Computing",
    "Energy & Sustainability",
    "Quantum & Frontier Technology",
  ]),
  companyIds: z.array(z.string()),
  productIds: z.array(z.string()),
});
export type Technology = z.infer<typeof TechnologySchema>;

// 8. TechnologyAssessment (explicitly AI Analysis)
export const TechnologyAssessmentSchema = ProvenanceSchema.extend({
  technologyId: z.string(),
  ring: z.enum(["Adopt", "Trial", "Assess", "Hold"]),
  maturityScore: z.number().min(0).max(100),
  enterpriseImpactScore: z.number().min(0).max(100),
  industryUseCases: z.array(z.string()),
  technicalDependencies: z.array(z.string()),
  adoptionRisks: z.array(z.string()),
  expectedScenarios: z.array(z.string()),
  pocRecommendations: z.array(z.string()),
  analysisDisclaimer: z.string(),
});
export type TechnologyAssessment = z.infer<typeof TechnologyAssessmentSchema>;

// 9. Company
export const CompanySchema = ProvenanceSchema.extend({
  nameKo: z.string(),
  nameEn: z.string(),
  aliases: z.array(z.string()),
  country: z.string(),
  countryCode: z.string(),
  industry: z.string(),
  companySize: z.enum(["Enterprise", "Mid-Market", "SME", "Startup", "University/Research", "Unverified"]),
  isStartup: z.boolean(),
  isAwardWinner: z.boolean(),
  isBestOfInnovation: z.boolean(),
  isKoreaPavilion: z.boolean(),
  supportingOrgId: z.string().nullable(),
  supportingOrgName: z.string().nullable(),
  overviewKo: z.string(),
  overviewEn: z.string(),
  participationPurposeKo: z.string().nullable(),
  coreTechnologies: z.array(z.string()),
  ctaPillars: z.array(z.enum(["Foundation", "Transformation", "Exploration"])),
  kpmgKeywords: z.array(z.string()),
  enterpriseAngles: z.array(z.string()),
  pavilionTrack: z.string().nullable(),
  venueIds: z.array(z.string()),
  boothNumbers: z.array(z.string()),
  website: z.string().nullable(),
  similarCompanyIds: z.array(z.string()),
  collaborationAngles: z.array(z.string()),
  reportedAwardTotal: z.number().int().nullable(),
  reportedBestTotal: z.number().int().nullable(),
});
export type Company = z.infer<typeof CompanySchema>;

// 10. Product
export const ProductSchema = ProvenanceSchema.extend({
  name: z.string(),
  nameKo: z.string().nullable(),
  companyId: z.string(),
  companyName: z.string(),
  categoryKo: z.string(),
  categoryEn: z.string(),
  summaryKo: z.string(),
  summaryEn: z.string(),
  keyFeatures: z.array(z.string()),
  awardTier: z.enum(["Best of Innovation", "Honoree", "None"]),
  awardCategories: z.array(z.string()),
  ctaPillar: z.enum(["Foundation", "Transformation", "Exploration"]),
  kpmgKeywords: z.array(z.string()),
  enterpriseAngles: z.array(z.string()),
  preReleaseNote: z.string(),
  enterpriseProfile: z
    .object({
      architectureLayer: z.enum([
        "AI Infrastructure",
        "Model & Inference",
        "Agent Orchestration",
        "Industry Applications",
        "Governance & Ops",
      ]),
      asIs: z.string(),
      toBe: z.string(),
      architectureShift: z.string(),
      adoptionRationale: z.string(),
      infraRequirements: z.string(),
      securityRequirements: z.string(),
      dataFlowArchitecture: z.string(),
      integrationFeasibility: z.string(),
      costAndOpsRisks: z.string(),
      pocChecklist: z.array(z.string()),
      enterpriseStrategy: z.string(),
      unverifiedMetricsNote: z.string(),
    })
    .nullable(),
});
export type Product = z.infer<typeof ProductSchema>;

// 11. Award
export const AwardSchema = ProvenanceSchema.extend({
  productId: z.string(),
  companyId: z.string(),
  productName: z.string(),
  companyName: z.string(),
  country: z.string(),
  tier: z.enum(["Best of Innovation", "Honoree"]),
  categoryEn: z.string(),
  categoryKo: z.string(),
  announcedWave: z.enum(["2026-11-09", "2026-11-10", "2026-11-15"]),
  kotraSupported: z.boolean(),
  boothNumber: z.string().nullable(),
  supportingOrgName: z.string().nullable(),
  summaryKo: z.string(),
});
export type Award = z.infer<typeof AwardSchema>;

// 12. AwardSnapshot
export const AwardSnapshotSchema = ProvenanceSchema.extend({
  snapshotDate: z.string(), // "2026-11-09" | "2026-11-15"
  publisher: z.string(),
  totalCategories: z.number().int(),
  estimatedSubmissions: z.number().int(),
  submissionGrowthYoYPercent: z.number(),
  roboticsGrowthYoYPercent: z.number(),
  enterpriseTechGrowthYoYPercent: z.number(),
  aiGrowthYoYPercent: z.number().nullable(),
  totalHonoreeCount: z.number().int(),
  totalBestOfInnovationCount: z.number().int(),
  koreaBestOfInnovationCount: z.number().int(),
  koreaBestSharePercent: z.number(),
  koreaHonoreeSharePercent: z.number().nullable(),
  koreaStartupSmeUnivBestCount: z.number().int().nullable(),
  aiMentionedSharePercent: z.number().nullable(),
  methodologyNote: z.string(),
  categoryYoYChanges: z.array(
    z.object({
      categoryKo: z.string(),
      categoryEn: z.string(),
      changePercent: z.number(),
    })
  ),
  topCategories: z
    .array(
      z.object({
        categoryKo: z.string(),
        count: z.number().int(),
        representative: z.string(),
      })
    )
    .optional(),
  topCompanies: z
    .array(
      z.object({
        companyKo: z.string(),
        count: z.number().int(),
        highlight: z.string(),
      })
    )
    .optional(),
  awardedCompaniesTotal: z.number().int().nullable().optional(),
});
export type AwardSnapshot = z.infer<typeof AwardSnapshotSchema>;

// 13. ExhibitionVenue
export const ExhibitionVenueSchema = ProvenanceSchema.extend({
  nameKo: z.string(),
  nameEn: z.string(),
  campus: z.enum(["LVCC Campus", "Venetian Campus", "C Space Campus", "Fontainebleau", "Other"]),
  focusThemes: z.array(z.string()),
  ces2027ChangesKo: z.string(),
  ces2027ChangesEn: z.string(),
  transportTipKo: z.string().nullable(),
  conceptualCoords: z.object({ x: z.number(), y: z.number() }),
});
export type ExhibitionVenue = z.infer<typeof ExhibitionVenueSchema>;

// 14. Booth
export const BoothSchema = ProvenanceSchema.extend({
  boothNumber: z.string(),
  companyId: z.string(),
  companyName: z.string(),
  venueId: z.string(),
  venueName: z.string(),
  hallDetail: z.string().nullable(),
  watchPointKo: z.string(),
  watchPointEn: z.string(),
  supportingOrgName: z.string().nullable(),
});
export type Booth = z.infer<typeof BoothSchema>;

// 15. SupportingOrganization
export const SupportingOrganizationSchema = ProvenanceSchema.extend({
  nameKo: z.string(),
  integrationType: z.enum(["완전통합", "부분통합(BI통합)"]),
  zone: z.enum(["Eureka Park", "Global Pavilion", "LVCC"]),
  companyCount: z.number().int().positive(),
});
export type SupportingOrganization = z.infer<typeof SupportingOrganizationSchema>;

// 16. KoreaPavilion
export const KoreaPavilionSchema = ProvenanceSchema.extend({
  totalOrganizations: z.number().int(),
  totalCompanies: z.number().int(),
  priorYearOrganizations: z.number().int(),
  priorYearCompanies: z.number().int(),
  fullIntegrationOrgs: z.number().int(),
  fullIntegrationCompanies: z.number().int(),
  partialIntegrationOrgs: z.number().int(),
  partialIntegrationCompanies: z.number().int(),
  zones: z.array(
    z.object({
      zone: z.enum(["Eureka Park", "Global Pavilion", "LVCC"]),
      organizations: z.number().int(),
      companies: z.number().int(),
      fullIntegrationCompanies: z.number().int(),
      partialIntegrationCompanies: z.number().int(),
    })
  ),
  technologyTracks: z.array(z.string()),
  supportPrograms: z.array(
    z.object({
      phase: z.enum(["사전 지원", "현장 지원", "사후 지원"]),
      titleKo: z.string(),
      descriptionKo: z.string(),
      locator: z.string(),
    })
  ),
  successCases: z.array(
    z.object({
      id: z.string(),
      companyNameKo: z.string(),
      companyNameEn: z.string(),
      ceo: z.string(),
      cesYears: z.array(z.string()),
      mainProduct: z.string(),
      successPoint: z.string(),
      keyOutcome: z.string(),
      strategySummary: z.string(),
      locator: z.string(),
    })
  ),
});
export type KoreaPavilion = z.infer<typeof KoreaPavilionSchema>;

// 17. BusinessOpportunity
export const BusinessOpportunitySchema = ProvenanceSchema.extend({
  titleKo: z.string(),
  titleEn: z.string(),
  priorityDomain: z.enum([
    "IT 인프라",
    "공공 AI",
    "엔터프라이즈 AX",
    "AI 에이전트",
    "폐쇄망 RAG",
    "스마트 제조",
  ]),
  customerProblem: z.string(),
  appliedTechnologies: z.array(z.string()),
  targetCustomers: z.array(z.string()),
  competitorsAndPeers: z.array(z.string()),
  differentiationStrategy: z.string(),
  revenueModel: z.string(),
  mvpScope: z.string(),
  requiredTechStack: z.array(z.string()),
  developmentDifficulty: z.enum(["Low", "Medium", "High"]),
  pocPlan: z.string(),
  marketEntryRisks: z.array(z.string()),
  referenceCompanyIds: z.array(z.string()),
  referenceProductNames: z.array(z.string()),
  nextSteps: z.array(z.string()),
  scores: z.object({
    marketPotential: z.number().min(0).max(100),
    customerValue: z.number().min(0).max(100),
    techFeasibility: z.number().min(0).max(100),
    monetization: z.number().min(0).max(100),
    differentiation: z.number().min(0).max(100),
  }),
  isCustomUserIdea: z.boolean().default(false),
});
export type BusinessOpportunity = z.infer<typeof BusinessOpportunitySchema>;

// 18. UserBookmark
export const UserBookmarkSchema = ProvenanceSchema.extend({
  entityType: z.enum(["company", "product", "technology", "event", "opportunity"]),
  entityId: z.string(),
  label: z.string(),
  createdAt: z.string(),
});
export type UserBookmark = z.infer<typeof UserBookmarkSchema>;

// 19. UserNote
export const UserNoteSchema = ProvenanceSchema.extend({
  entityType: z.enum(["company", "product", "technology", "event", "booth", "general"]),
  entityId: z.string(),
  title: z.string(),
  content: z.string(),
  tags: z.array(z.string()),
  createdAt: z.string(),
});
export type UserNote = z.infer<typeof UserNoteSchema>;

// 20. ResearchReport
export const ResearchReportSchema = ProvenanceSchema.extend({
  title: z.string(),
  query: z.string(),
  mode: z.enum(["local_rag", "llm_enhanced"]),
  sections: z.object({
    executiveConclusion: z.string(),
    sourceEvidence: z.array(
      z.object({
        sourceId: z.string(),
        locator: z.string(),
        asOf: z.string(),
        snippet: z.string(),
        score: z.number(),
      })
    ),
    technicalAnalysis: z.string(),
    industryApplicability: z.string(),
    risksAndLimitations: z.string(),
    recommendations: z.array(z.string()),
    citationsSummary: z.string(),
  }),
  createdAt: z.string(),
});
export type ResearchReport = z.infer<typeof ResearchReportSchema>;

// 21. DataConflict
export const DataConflictSchema = ProvenanceSchema.extend({
  topicKo: z.string(),
  topicEn: z.string(),
  category: z.enum(["Schedule", "Award Statistics", "Entity Description", "Spelling/Alias", "Coverage Gap"]),
  severity: z.enum(["High", "Medium", "Low"]),
  sourceAClaim: z.object({
    sourceId: z.string(),
    locator: z.string(),
    asOf: z.string(),
    value: z.string(),
  }),
  sourceBClaim: z.object({
    sourceId: z.string(),
    locator: z.string(),
    asOf: z.string(),
    value: z.string(),
  }),
  resolutionPolicy: z.string(),
  requiresOfficialVerification: z.boolean(),
});
export type DataConflict = z.infer<typeof DataConflictSchema>;

// 22. KoreaNext8Benchmark (Samil PwC Future Industry Report 2027)
export const KoreaNext8BenchmarkSchema = ProvenanceSchema.extend({
  rank: z.number().int().min(1).max(8),
  tier: z.enum(["Tier 1 (Near Jump · Core Infra)", "Tier 2 (Near Jump · Core Evolution)", "Tier 3 (Big Jump · Strategic)"]),
  nameKo: z.string(),
  nameEn: z.string(),
  ctaPillar: z.enum(["Foundation", "Transformation", "Exploration"]),
  keyMetrics: z.array(z.string()),
  koreaPositionSummary: z.string(),
  techGapSummary: z.string(),
  globalTrendSummary: z.string(),
  representativeGlobalCompanies: z.array(z.string()),
  representativeKoreaCompanies: z.array(z.string()),
  govPriorities: z.array(z.string()),
  corpPriorities: z.array(z.string()),
});
export type KoreaNext8Benchmark = z.infer<typeof KoreaNext8BenchmarkSchema>;

// Root Dataset Container
export const CesDatasetSchema = z.object({
  generatedAt: z.string(),
  eventOverview: z.object({
    name: z.string(),
    anniversary: z.number().int(),
    locationKo: z.string(),
    locationEn: z.string(),
    organizer: z.string(),
    slogan: z.string(),
    subSlogan: z.string(),
    mediaDaysPst: z.string(),
    expoDaysPst: z.string(),
    mediaDaysKst: z.string(),
    expoDaysKst: z.string(),
    ces2026Baseline: z.object({
      attendees: z.number().int(),
      internationalAttendees: z.number().int(),
      internationalSharePercent: z.number(),
      countriesAndRegions: z.number().int(),
      exhibitors: z.number().int(),
      startups: z.number().int(),
      executiveRatioPercent: z.number(),
      fortune500Count: z.number().int(),
      aiInterestGrowthPercent: z.number(),
    }),
    ces2027Metrics: z.object({
      officialVenues: z.number().int(),
      campuses: z.number().int(),
      exhibitAreaSqFt: z.number().int(),
      mobilityAreaSqFt: z.number().int(),
      innovationCategories: z.number().int(),
      estimatedSubmissions: z.number().int(),
      submissionGrowthPercent: z.number(),
      roboticsSubmissionGrowthPercent: z.number(),
      enterpriseSubmissionGrowthPercent: z.number(),
      aiSubmissionGrowthPercent: z.number(),
      koreaOfficeWorkerAiUsagePercent: z.number(),
    }),
    anniversaryTimeline: z.array(
      z.object({
        year: z.string(),
        titleKo: z.string(),
        titleEn: z.string(),
        detailKo: z.string(),
        debutedTech: z.string().nullable(),
        sourceLocator: z.string(),
      })
    ),
    recentTrendEvolution: z.array(
      z.object({
        year: z.string(),
        themeKo: z.string(),
        highlightKo: z.string(),
        spotlightExample: z.string(),
        sourceLocator: z.string(),
      })
    ),
  }),
  sourceDocuments: z.array(SourceDocumentSchema),
  sourcePages: z.array(SourcePageSchema),
  speakers: z.array(SpeakerSchema),
  events: z.array(EventSchema),
  keynotes: z.array(KeynoteSchema),
  technologyCategories: z.array(TechnologyCategorySchema),
  technologies: z.array(TechnologySchema),
  technologyAssessments: z.array(TechnologyAssessmentSchema),
  companies: z.array(CompanySchema),
  products: z.array(ProductSchema),
  awards: z.array(AwardSchema),
  awardSnapshots: z.array(AwardSnapshotSchema),
  venues: z.array(ExhibitionVenueSchema),
  booths: z.array(BoothSchema),
  supportingOrganizations: z.array(SupportingOrganizationSchema),
  koreaPavilion: KoreaPavilionSchema,
  businessOpportunities: z.array(BusinessOpportunitySchema),
  dataConflicts: z.array(DataConflictSchema),
  koreaNext8Benchmarks: z.array(KoreaNext8BenchmarkSchema).optional(),
  extractionStats: z.object({
    kotraPagesAnalyzed: z.number().int(),
    kpmgSlidesAnalyzed: z.number().int(),
    deloittePagesAnalyzed: z.number().int(),
    pwcPagesAnalyzed: z.number().int().optional(),
    officialWebSourcesVerified: z.number().int(),
    kpmgTablesParsed: z.number().int(),
    rawCompanyMentions: z.number().int(),
    deduplicatedCompanies: z.number().int(),
    duplicatesMerged: z.number().int(),
    confirmedBestOfInnovationProducts: z.number().int(),
    confirmedHonoreeProducts: z.number().int(),
    confirmedBoothMappings: z.number().int(),
    conflictsDetected: z.number().int(),
    extractionCompletionPercent: z.number(),
  }),
});

export type CesDataset = z.infer<typeof CesDatasetSchema>;
