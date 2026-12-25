# DATA_DICTIONARY — CES 2027 INSIGHT

모든 데이터 엔티티는 `src/types/schema.ts`에 Zod 스키마로 엄격히 정의되며 `npm run build:data` 실행 시 스키마 검증과 참조 무결성(Foreign Key) 검사를 통과해야 합니다.

## 1. 공통 출처·검증 필드 (`ProvenanceSchema`)
모든 21개 엔티티는 아래 6개 공통 필드를 포함합니다.

| Field | Type | Description |
|---|---|---|
| `id` | `string` | 엔티티 고유 식별자 (예: `cmp-nvidia`, `prod-aibiz-dutchboy`) |
| `sourceId` | `string` | 출처 문서 ID (`src-kotra-2027`, `src-kpmg-2027`, `src-kotra-kpmg-merged`, `src-platform-analysis`) |
| `sourceLocator` | `string` | 정확한 원문 위치 (예: `KOTRA PDF p.34`, `삼정KPMG Slide 23, 31`) |
| `sourceAsOf` | `string` | 자료 발표·집계 기준일 (`2026-11-09`, `2026-11-15`, `2026-12-07` 등) |
| `verificationStatus` | `enum` | `Source Reported` · `Cross Checked` · `Official Verified` · `Conflicting` · `Unverified` · `AI Analysis` |
| `updatedAt` | `string` | ISO 8601 최종 갱신 시각 |

## 2. 21개 정규화 엔티티 목록

| # | Entity | Stored Location | Description & Key Relations |
|---|---|---|---|
| 1 | `SourceDocument` | `sourceDocuments[]` | 원본 문서 메타데이터 3건 (KOTRA 84p, KPMG 71s, 교차검증 데이터셋) |
| 2 | `SourcePage` | `sourcePages[]` | 155개 페이지/슬라이드 요약 인덱스 (원문 전문 비포함, 저작권 준수) |
| 3 | `Speaker` | `speakers[]` | 주요 기조연설자 7인 (`companyId` 연결) |
| 4 | `Event` | `events[]` | 2027-01-04~09 29개 행사 (`startIsoPst`, `venueId`, `speakerIds`, `conflictId`) |
| 5 | `Keynote` | `keynotes[]` | 7대 기조연설 (`eventId`, `speakerId`, `kotraSchedule`, `kpmgSchedule`, `conflictId`) |
| 6 | `TechnologyCategory` | `technologyCategories[]` | CTA 3축, KPMG 5키워드, Enterprise 5관점 다중 분류 체계 (13개 태그) |
| 7 | `Technology` | `technologies[]` | 9대 레이더 영역 22개 핵심 기술 (`companyIds`, `productIds` 다대다 연결) |
| 8 | `TechnologyAssessment` | `technologyAssessments[]` | 레이더 도입 단계(`Adopt/Trial/Assess/Hold`) 및 성숙도·영향도 (`AI Analysis` 명시) |
| 9 | `Company` | `companies[]` | 중복 제거 완료 102개 기업 (한/영 정규화, `aliases`, `venueIds`, `boothNumbers`, `website: null` 미확인 처리) |
| 10 | `Product` | `products[]` | 69개 제품 (최고혁신상 38건 전수 + 확인 혁신상 25건 + 주요 신제품 6건, `enterpriseProfile` 심층 분석 10건) |
| 11 | `Award` | `awards[]` | 원문 개별 확인 수상작 63건 (`tier`, `announcedWave`, `kotraSupported`, `boothNumber`) |
| 12 | `AwardSnapshot` | `awardSnapshots[]` | 날짜별 혁신상 집계 스냅샷 2건 (`2026-11-09` KPMG 353/38 vs `2026-11-15` KOTRA 398/46) |
| 13 | `ExhibitionVenue` | `venues[]` | 11개 공식 전시관·권역 (`campus`, `ces2027ChangesKo`, `conceptualCoords`) |
| 14 | `Booth` | `booths[]` | 원문 확인 부스 번호 49건 (`boothNumber`, `companyId`, `venueId`, `watchPointKo`) |
| 15 | `SupportingOrganization` | `supportingOrganizations[]` | KOTRA 통합한국관 57개 참여 기관 전수 (완전통합 38 / 부분통합 19, 합계 542개사) |
| 16 | `KoreaPavilion` | `koreaPavilion` | 통합한국관 총괄 통계, 권역별 분포, 6대 트랙, KOTRA 지원 6종, 성공사례 3선 |
| 17 | `BusinessOpportunity` | `businessOpportunities[]` | 6대 우선 도메인 8종 신사업 기회 + 14개 분석 항목 + 5대 평가 점수 (`AI Analysis`) |
| 18 | `UserBookmark` | Zustand `localStorage` | 사용자 관심 기업·제품·기술·행사·신사업 북마크 |
| 19 | `UserNote` | Zustand `localStorage` | 사용자 개인 기술 메모 및 태그 |
| 20 | `ResearchReport` | `/api/rag` + Zustand | 7단계 구조화 RAG 분석 리포트 (`sourceEvidence` 실제 검색 근거 연결) |
| 21 | `DataConflict` | `dataConflicts[]` | 출처 간 불일치 6건 (`sourceAClaim`, `sourceBClaim`, `resolutionPolicy`) |
