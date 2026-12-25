#!/usr/bin/env python3
"""
Enrich the CES 2027 normalized dataset and RAG index with:
Samil PwC (삼일PwC경영연구원) — 미래산업 리포트 2027: 대한민국 미래 성장지도 Korea Next 8 (48 pages, Dec 2026, S/N: 2612W-RP-138).

Strictly adheres to zero-fabrication, provenance tracking, deduplication, and copyright rules:
- Raw text stays in data/raw/pwc_future2027_extract.json (gitignored & vercelignored).
- Only structured benchmarks, summaries, and verified facts are emitted to the normalized dataset.
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
RAW_PWC = ROOT / "data" / "raw" / "pwc_future2027_extract.json"

SRC_PWC = "src-pwc-future-2027"
UPDATED_AT = "2026-12-25T12:35:00+09:00"
AS_OF_PWC = "2026-12-01"


def clean_ws(text: str) -> str:
    return re.sub(r"\s+", " ", text or "").strip()


def extract_keywords(text: str) -> list[str]:
    candidates = [
        "AI 인프라", "HBM4", "AIDC", "메가프로젝트", "소버린 AI", "미래 모빌리티", "SDV", "Pleos",
        "자율주행", "UAM", "제조 AI", "M.AX", "스마트팩토리", "디지털 트윈", "휴머노이드",
        "바이오헬스", "AI 신약", "CDMO", "ADC", "딥카스", "K-Culture", "K-뷰티", "팬덤 플랫폼",
        "차세대 에너지", "SMR", "i-SMR", "전고체전지", "나트륨이온전지", "HVDC", "청정수소",
        "우주", "첨단방위", "국방 AI", "LEO", "SAR", "누리호", "프런티어", "양자컴퓨팅",
        "양자내성암호", "PQC", "핵융합", "KSTAR", "SPARC", "경제복잡성", "Korea Next 8",
    ]
    found = [kw for kw in candidates if kw.lower() in text.lower()]
    return found[:8] if found else ["Korea Next 8", "삼일PwC", "미래산업 2027"]


def infer_section(page_num: int) -> str:
    if page_num <= 3:
        return "개요 · 한국 주력 수출산업 변화"
    if page_num <= 9:
        return "Part 1. 대한민국의 다음 성장축 (ECI · Near/Big Jump)"
    if page_num <= 14:
        return "Next 1. AI 인프라"
    if page_num <= 18:
        return "Next 2. 미래 모빌리티"
    if page_num <= 23:
        return "Next 3. 제조 AI"
    if page_num <= 27:
        return "Next 4. 바이오헬스"
    if page_num <= 31:
        return "Next 5. K-Culture"
    if page_num <= 35:
        return "Next 6. 차세대 에너지"
    if page_num <= 39:
        return "Next 7. 우주·첨단방위"
    if page_num <= 43:
        return "Next 8. 프런티어 기술 (양자·핵융합)"
    return "Part 3. 결론 및 시사점"


def enrich_pwc(dataset: dict[str, Any], rag_chunks: list[dict[str, Any]]) -> None:
    if not RAW_PWC.exists():
        print(f"[WARN] {RAW_PWC} not found; skipping Samil PwC enrichment.")
        return

    pwc_raw = json.loads(RAW_PWC.read_text(encoding="utf-8"))
    pages = pwc_raw.get("pages", [])

    # 1. SourceDocument
    existing_doc_ids = {d["id"] for d in dataset["sourceDocuments"]}
    if SRC_PWC not in existing_doc_ids:
        dataset["sourceDocuments"].append(
            {
                "id": SRC_PWC,
                "sourceId": SRC_PWC,
                "sourceLocator": "삼일PwC 미래산업 리포트 2027 PDF (p.1–48)",
                "sourceAsOf": AS_OF_PWC,
                "verificationStatus": "Source Reported",
                "updatedAt": UPDATED_AT,
                "title": "삼일PwC — 미래산업 리포트 2027: 대한민국 미래 성장지도 (Korea Next 8)",
                "titleEn": "Samil PwC — Future Industry Report 2027: Korea Next 8",
                "publisher": "삼일PwC경영연구원 (Samil PwC)",
                "fileType": "pdf",
                "pageOrSlideCount": len(pages),
                "publishedDate": "2026-12",
                "reportCode": "S/N: 2612W-RP-138",
                "summary": (
                    "경제복잡성(ECI) 및 Near Jump/Big Jump 프레임워크 기반으로 도출한 대한민국 미래 성장산업 TOP 8"
                    "(AI 인프라, 미래 모빌리티, 제조 AI, 바이오헬스, K-Culture, 차세대 에너지, 우주·첨단방위, 프런티어 기술)의 "
                    "글로벌 트렌드·국가별 기술격차·국내외 대표 기업·정부/기업 핵심 과제를 제시한 48페이지 전략 보고서."
                ),
                "copyrightNotice": "저작권은 삼일PwC(Samil PwC)에 있습니다. 본 플랫폼은 원문 전문을 재배포하지 않으며 구조화된 요약·벤치마크 지표·페이지 출처만 제공합니다.",
            }
        )

    # 2. SourcePages + RAG Chunks (48 pages)
    existing_page_ids = {p["id"] for p in dataset["sourcePages"]}
    existing_rag_ids = {c["id"] for c in rag_chunks}

    for p in pages:
        pg = int(p["page"])
        txt = p.get("text", "")
        lines = [l.strip() for l in txt.splitlines() if l.strip()]
        title = clean_ws(lines[0] if lines else f"삼일PwC 미래산업 리포트 2027 p.{pg}")[:90]
        if len(lines) > 1 and len(title) < 18:
            title = clean_ws(f"{lines[0]} — {lines[1]}")[:100]
        summary = clean_ws(" ".join(lines[:5]))[:240]
        section = infer_section(pg)
        kws = extract_keywords(txt)
        pid = f"page-pwc-{pg:03d}"
        loc = f"삼일PwC 미래산업 2027 p.{pg}"

        if pid not in existing_page_ids:
            dataset["sourcePages"].append(
                {
                    "id": pid,
                    "sourceId": SRC_PWC,
                    "sourceLocator": loc,
                    "sourceAsOf": AS_OF_PWC,
                    "verificationStatus": "Source Reported",
                    "updatedAt": UPDATED_AT,
                    "documentId": SRC_PWC,
                    "unitType": "page",
                    "number": pg,
                    "section": section,
                    "title": title,
                    "summary": summary or f"삼일PwC 미래산업 리포트 2027 {pg}페이지",
                    "keywords": kws,
                    "hasTable": ("구분" in txt or "순위" in txt or "기술격차" in txt),
                    "charCount": len(txt),
                }
            )
            existing_page_ids.add(pid)

        rid = f"rag-pwc-{pg:03d}"
        if rid not in existing_rag_ids and len(txt.strip()) >= 15:
            rag_chunks.append(
                {
                    "id": rid,
                    "sourceId": SRC_PWC,
                    "publisher": "삼일PwC경영연구원",
                    "locator": loc,
                    "asOf": AS_OF_PWC,
                    "section": section,
                    "title": title,
                    "keywords": kws,
                    "summary": summary,
                    "searchText": clean_ws(txt)[:2400],
                }
            )
            existing_rag_ids.add(rid)

    # 3. TechnologyCategories (PWC_KOREA_NEXT_8) + KoreaNext8Benchmarks
    next8_defs = [
        {
            "rank": 1,
            "id": "pwc-next-1",
            "tier": "Tier 1 (Near Jump · Core Infra)",
            "nameKo": "AI 인프라",
            "nameEn": "AI Infrastructure",
            "ctaPillar": "Foundation",
            "color": "#3B82F6",
            "subtopics": ["AI 반도체", "HBM4·첨단패키징", "AIDC(8.4→18.4GW)", "전력·액체냉각", "소버린 AI"],
            "keyMetrics": [
                "2027 글로벌 AI 인프라 지출 +53% ($1,563B→$2,397B, Gartner)",
                "한국 AI 인프라 종합 경쟁력 세계 11위 (Builder Tier, 미국 1위·중국 2위)",
                "한국 AIDC 목표: 8.4GW('29) → 18.4GW('35) · 3대 메가프로젝트",
            ],
            "koreaPositionSummary": "HBM·메모리·통신망·변압기 기반은 강점이나 AI 가속기·시스템반도체 생태계 열위로 종합 11위(Builder). 2027년부터 3대 메가프로젝트로 AIDC·국산 장비 실증 본격화.",
            "techGapSummary": "컴퓨팅 13/25 · 에너지 12/25 · 반도체 8/20 · 데이터센터 12/15 · 소버린 AI 14/15 (Institute for AI Economics '26)",
            "globalTrendSummary": "개별 부품 성능 경쟁에서 연산·데이터 이동·전력·냉각·운영 효율을 아우르는 통합 시스템 공동설계 경쟁으로 전환.",
            "globalCos": ["NVIDIA", "TSMC", "Broadcom", "Arista", "Equinix", "Schneider Electric", "Google", "AWS"],
            "koreaCos": ["삼성전자", "SK하이닉스", "효성중공업", "LS전선"],
            "govPriorities": [
                "국가 AI 컴퓨팅센터·민간 AIDC 연계 및 전력·입지·계통 인허가 통합 관리",
                "국산 AI 반도체·서버·냉각 장비의 AIDC 실증 및 공공조달 초기 시장 조성",
                "중동·동남아 등 해외 AIDC 통합 수주 금융 지원",
            ],
            "corpPriorities": [
                "HBM·패키징·가속기·네트워크 공동설계(Co-design) 역량 강화",
                "변압기·ESS·직류전력·액체냉각 패키지 및 운영(O&M) 서비스 모델 전환",
                "국내 AIDC 전력·냉각효율 실증 데이터 기반 글로벌 수주 확대",
            ],
            "locator": "삼일PwC 미래산업 2027 p.9, 11–14",
        },
        {
            "rank": 2,
            "id": "pwc-next-2",
            "tier": "Tier 2 (Near Jump · Core Evolution)",
            "nameKo": "미래 모빌리티",
            "nameEn": "Future Mobility",
            "ctaPillar": "Transformation",
            "color": "#06B6D4",
            "subtopics": ["SDV(Pleos)", "레벨4 자율주행", "로보택시", "드론·UAM", "MaaS 구독"],
            "keyMetrics": [
                "자율주행 미국 대비 기술격차: 한국 -13.6개월 (중국 -8.4m, 유럽 -11.0m, 일본 -17.0m)",
                "현대차그룹 차세대 SDV SW 플랫폼 'Pleos' + Boston Dynamics·UAM 연계",
            ],
            "koreaPositionSummary": "자동차·배터리 제조 역량은 강점이나 AI·SW·데이터 기반 플랫폼 역량은 열위. 다수 기술이 실증·시범사업 단계.",
            "techGapSummary": "자율주행 미국 대비 -13.6개월(자율주행기술개발혁신사업단 '25). 로보택시·드론·UAM 시범사업(2/5) 단계.",
            "globalTrendSummary": "차량 판매 중심에서 SDV·OTA·구독·MaaS·생애주기(LTV) 데이터 수익 모델로 가치사슬 확장.",
            "globalCos": ["Waymo", "Tesla", "Baidu", "NVIDIA", "Huawei", "Bosch"],
            "koreaCos": ["현대자동차그룹", "기아", "현대모비스", "네이버", "카카오모빌리티"],
            "govPriorities": [
                "모빌리티 데이터 개방 및 공공 플랫폼 구축·AI/SW 인력 양성",
                "미래 모빌리티 실증 특구 및 규제 샌드박스·지역 자율주행 시범도시 확대",
            ],
            "corpPriorities": [
                "SDV·OTA 전환 및 차량 데이터 기반 구독형 수익모델 발굴",
                "글로벌 빅테크(NVIDIA·Google·AWS) 전략 협업 및 UAM·로보틱스 통합 생태계 확장",
            ],
            "locator": "삼일PwC 미래산업 2027 p.9, 15–18",
        },
        {
            "rank": 3,
            "id": "pwc-next-3",
            "tier": "Tier 2 (Near Jump · Core Evolution)",
            "nameKo": "제조 AI",
            "nameEn": "Manufacturing AI",
            "ctaPillar": "Transformation",
            "color": "#8B5CF6",
            "subtopics": ["자율형 팩토리", "M.AX 얼라이언스", "AI 팩토리 500개", "예지보전·비전검사", "SDF"],
            "keyMetrics": [
                "글로벌 제조 AI 시장 연평균 성장률(CAGR '26–'34) 37.9% (로봇 HW 11.3%)",
                "한국 로봇 밀도 세계 1위(1만 명당 1,066대) vs 중소 제조 AI 도입률 0.1%",
                "'제조AI 2030 전략' 민관 20조 원 · M.AX 1,500개 기업·기관 · AI 팩토리 500개 목표",
            ],
            "koreaPositionSummary": "세계 1위 로봇 밀도와 반도체·자동차·조선 완결형 밸류체인 보유. 단 중소 스마트공장 도입률 19.5%(기초 75.5%)·제조 AI 도입률 0.1%로 양극화 심화.",
            "techGapSummary": "로봇 밀도 세계 1위(IFR '25)이나 산업용 SW·제어기·정밀부품 해외 의존도 높음.",
            "globalTrendSummary": "규칙 기반 자동화(스마트팩토리)에서 AI Agent+피지컬 AI가 라인 전반을 자율 판단·실행하는 지능·자율형 팩토리로 진화.",
            "globalCos": ["NVIDIA", "Siemens", "Dassault Systèmes", "Schneider Electric", "Rockwell", "Agility Robotics", "Unitree"],
            "koreaCos": ["삼성전자", "현대자동차그룹", "HD현대중공업", "두산에너빌리티", "삼성SDS", "LG CNS", "현대오토에버"],
            "govPriorities": [
                "중소기업 바우처·공공 컴퓨팅 연계 및 생산성 성과 기반 후속 지원",
                "제조 데이터·암묵지 거버넌스 표준 및 로봇 안전 인증·보험 제도 정비",
                "정밀 감속기·촉각센서·액추에이터 및 산업용 SW 단계적 국산화",
            ],
            "corpPriorities": [
                "대기업: 작업 성공률·TCO 정량 검증 후 협력사 표준 패키지 확산",
                "중소기업: MES·설비 데이터 정비 후 비전검사·예지보전 구독형 솔루션부터 단계 도입",
                "SI·솔루션: 멀티 제조사 로봇 통합 제어·재학습 업종별 상품화",
            ],
            "locator": "삼일PwC 미래산업 2027 p.9, 19–23",
        },
        {
            "rank": 4,
            "id": "pwc-next-4",
            "tier": "Tier 2 (Near Jump · Core Evolution)",
            "nameKo": "바이오헬스",
            "nameEn": "Biohealth & Digital Health",
            "ctaPillar": "Transformation",
            "color": "#10B981",
            "subtopics": ["AI 신약개발", "특화 CDMO(ADC)", "약물전달(SC)", "AI 병리·정밀의료", "디지털 헬스"],
            "keyMetrics": [
                "'26 1~3Q 바이오의약품 수출 57.1억 달러(YoY +17.0%) · 기술수출 21조 원+",
                "미국 대비 기술격차: AI 신약 1.9년(중국 0.6년), 디지털 헬스·정밀의료 1.7년",
                "뷰노 '딥카스' 180개 병원/6.5만 병상 도입 · 루닛 다이이찌산쿄 AI 병리 협업",
            ],
            "koreaPositionSummary": "바이오의약품 생산·수출·CDMO 강점 및 비만·피하주사 전환 기술 상용화 가시화. AI 신약 효능 입증·후기 임상·인허가/보상 체계가 핵심 과제.",
            "techGapSummary": "미국 대비 AI 신약 1.9년, 단백질치료제 2.6년, 약물전달 2.1년, 정밀의료·디지털헬스 각 1.7년(KEIT '25).",
            "globalTrendSummary": "생성형 AI 설계 신약 세계 최초 임상 3상 진입, 미국 생물보안법·관세로 글로벌 공급망 다변화 가속.",
            "globalCos": ["Eli Lilly", "NVIDIA", "Novo Nordisk", "MSD", "Lonza", "Roche", "Abbott", "Philips"],
            "koreaCos": ["삼성바이오로직스", "알테오젠", "한미약품", "디앤디파마텍", "루닛", "뷰노"],
            "govPriorities": [
                "AI 신약 공용 실험시설·글로벌 다국가 임상 3상 펀드·성공불융자 확대",
                "국가통합바이오빅데이터 이용·성과 귀속 기준 명확화",
                "AI·디지털 의료기기 즉시진입·평가유예 기준 및 성과 연동 보상 예측성 제고",
            ],
            "corpPriorities": [
                "AI 기업–바이오텍–글로벌 제약사 단계별 공동개발 연계",
                "CDMO 국내·미국 거점 연계 및 AI 공정·품질 관리 기반 ADC 통합 수주",
                "디지털 헬스 전향적 임상 근거 축적으로 정식 보험 등재 대응",
            ],
            "locator": "삼일PwC 미래산업 2027 p.9, 24–27",
        },
        {
            "rank": 5,
            "id": "pwc-next-5",
            "tier": "Tier 2 (Near Jump · Core Evolution)",
            "nameKo": "K-Culture",
            "nameEn": "K-Culture (IP & AI Beauty)",
            "ctaPillar": "Transformation",
            "color": "#EC4899",
            "subtopics": ["콘텐츠 IP 자산화", "AI 영상 제작", "팬덤 플랫폼", "AI 맞춤형 뷰티", "콘텐츠 커머스"],
            "keyMetrics": [
                "K-콘텐츠 수출 113억 달러('25) · 넷플릭스 시청시간 세계 2위(11%) · 음악 3위",
                "K-뷰티 '26 1~10월 수출 126억 달러(+34%, 세계 2위)",
                "하이브 위버스 MAU 1,422만 · CJ ENM AI 하이브리드 영화 제작비 20%(5억 원)",
            ],
            "koreaPositionSummary": "콘텐츠·음악·화장품 글로벌 최상위 수요 확보. 단 글로벌 OTT 오리지널의 IP 수익 유출 및 K-뷰티 오프라인 확장 비용 양극화 해소 필요.",
            "techGapSummary": "넷플릭스 시청시간 세계 2위, 음악 수출 영향력 3위, 화장품 수출 세계 2위(프랑스 1위).",
            "globalTrendSummary": "생성형 AI로 제작 문턱이 낮아지며 검증된 IP·팬덤의 희소성 부각, AI 피부진단·주문대행 쇼핑 및 숏폼 커머스 확산.",
            "globalCos": ["Disney", "Netflix", "Universal Music", "L'Oréal", "Shiseido", "YouTube", "TikTok"],
            "koreaCos": ["카카오엔터테인먼트", "CJ ENM", "하이브", "아모레퍼시픽", "CJ올리브영", "한국콜마"],
            "govPriorities": [
                "제작사 후속 사업권 보유 IP 대상 정책펀드·보증 우선 연계",
                "AI 학습 이용 대가 산정 기준 및 AI 활용 콘텐츠 저작권 등록 기준 정립",
                "중소 K-뷰티 해외 공동 입점 및 2028 안전성 평가의 미국·EU 호환 운영",
            ],
            "corpPriorities": [
                "단일 IP를 웹툰·게임·공연·MD로 장기 운영하는 권리 구조 확보",
                "팬덤 멤버십·데이터 기반 투어·MD 반복 매출 고도화",
                "AI 국가별 리뷰·반품 분석 기반 차별화 성분 개발 및 재구매 중심 수익성 확보",
            ],
            "locator": "삼일PwC 미래산업 2027 p.9, 28–31",
        },
        {
            "rank": 6,
            "id": "pwc-next-6",
            "tier": "Tier 2 (Near Jump · Core Evolution)",
            "nameKo": "차세대 에너지",
            "nameEn": "Next-Gen Energy",
            "ctaPillar": "Foundation",
            "color": "#F59E0B",
            "subtopics": ["SMR(i-SMR)", "전고체전지", "나트륨이온전지", "전압형 HVDC", "청정수소"],
            "keyMetrics": [
                "글로벌 데이터센터 전력소비 460TWh('24) → 1,000TWh('30) 전망 (IEA)",
                "한국 기술수준: 이차전지 98.8%(세계 2위, -0.2년) · 차세대 원전 83.0%(-4.0년) · 수소 80.0%(-3.7년)",
                "삼성SDI 휴머노이드 전고체 '27 하반기 양산 · 두산에너빌리티 뉴스케일 SMR 제작계약",
            ],
            "koreaPositionSummary": "이차전지·원전 기자재·초고압 케이블 역량은 글로벌 상위권. i-SMR('28 인가/'35 운전 목표)·2GW HVDC('30 서해안 1단계) 국내 실증과 초기 수요 확보가 관건.",
            "techGapSummary": "이차전지 중국 대비 -0.2년, 차세대 원자력 미국 대비 -4.0년, 수소 미국 대비 -3.7년(과기정통부).",
            "globalTrendSummary": "AI 전력수요 폭증에 대응해 모듈형 무탄소 전원(SMR)·ESS·HVDC·고체전해질 배터리로 전환 가속.",
            "globalCos": ["GE Vernova Hitachi", "NuScale", "CATL", "Siemens Energy", "Hitachi Energy", "Linde"],
            "koreaCos": ["두산에너빌리티", "삼성SDI", "LG에너지솔루션", "효성중공업", "LS전선"],
            "govPriorities": [
                "부산 기장 i-SMR 초도호기 인허가 및 서해안 HVDC 계통 시공 절차 정비",
                "청정수소 발전 입찰(연 500GWh·15년) 및 ESS 성능 기준 공공 조달 정착",
            ],
            "corpPriorities": [
                "해외 SMR·전력망 프로젝트 제작·납품 실적(Track Record) 축적",
                "휴머노이드·ESS용 전고체/나트륨이온 시제품 고객 인증 및 양산 검증 확대",
            ],
            "locator": "삼일PwC 미래산업 2027 p.9, 32–35",
        },
        {
            "rank": 7,
            "id": "pwc-next-7",
            "tier": "Tier 3 (Big Jump · Strategic)",
            "nameKo": "우주·첨단방위",
            "nameEn": "Space & Defense AI",
            "ctaPillar": "Exploration",
            "color": "#6366F1",
            "subtopics": ["저궤도 위성(LEO)", "위성-폰 D2D", "궤도 AI·우주DC", "국방 소버린 AI", "유·무인복합(MUM-T)"],
            "keyMetrics": [
                "글로벌 우주 시장 6,867억 달러('25, YoY +12%, Space Foundation)",
                "한국 우주 기술 미국 대비 65%(-8.4년, 점유율 0.7%) · 방산 82%(-4.2년, 무기수출 세계 9위 3.0%)",
                "국방 소버린 AI 1,244억 원 → '27년 2,000억 원대 확대",
            ],
            "koreaPositionSummary": "누리호 4·5차 성공 및 정찰위성 5기 전력화로 독자 역량 확보했으나 상업 우주 점유율 0.7% 태동 단계. 방산은 수출 성숙·국방 AI는 초기 착수 단계.",
            "techGapSummary": "우주 미국 대비 65%(-8.4년, 5개국 최하위), 국방과학기술 82%(-4.2년, 세계 공동 8위).",
            "globalTrendSummary": "정부 발주에서 민간 위성 서비스 구매·재사용 발사체·궤도 AI로 전환, 전장은 AI 지휘통제(C2)·자율 무인체계로 재편.",
            "globalCos": ["SpaceX", "Palantir", "Anduril", "Lockheed Martin", "Northrop Grumman"],
            "koreaCos": ["한화에어로스페이스", "한화시스템", "한국항공우주산업(KAI)", "쎄트렉아이", "인텔리안테크", "삼성SDS", "KT"],
            "govPriorities": [
                "개발 발주자에서 위성 데이터·지상국·발사 서비스 장기 구매자로 전환",
                "AX 스프린트·국방 AX 거점 개방으로 민간 AI 신속 전력화 및 군 데이터 연계",
            ],
            "corpPriorities": [
                "방산 수출 패키지에 정찰위성·위성통신·AI 지휘통제·무인체계 결합",
                "안테나·지상국·SAR 부품의 SpaceX·아마존 글로벌 양산 공급망 진입",
            ],
            "locator": "삼일PwC 미래산업 2027 p.9, 36–39",
        },
        {
            "rank": 8,
            "id": "pwc-next-8",
            "tier": "Tier 3 (Big Jump · Strategic)",
            "nameKo": "프런티어 기술 (양자·핵융합)",
            "nameEn": "Frontier Tech (Quantum & Fusion)",
            "ctaPillar": "Exploration",
            "color": "#14B8A6",
            "subtopics": ["논리 큐비트", "양자내성암호(PQC)", "양자클러스터 3권역", "핵융합(KSTAR·SPARC)", "핵융합 PPA"],
            "keyMetrics": [
                "'35년 글로벌 양자시장 600~1,000억 달러 · 핵융합 최근 1년 투자 44.8억 달러(+69%)",
                "한국 양자 기술수준 미국 대비 67.8%(-4.0년) · 3대 양자클러스터 지정('26.9)",
                "한국 핵융합 실증 예타 통과('26.11, '27~'36 총 1.5조 원) · KSTAR 1억℃ 300초 목표",
            ],
            "koreaPositionSummary": "양자는 기술·예산 격차(4.0년) 존재하나 3대 클러스터 및 KT 양자암호 회선으로 실증 착수. 핵융합은 KSTAR 세계 최상위 실험역량과 1.5조 원 예타로 상용 검증 가속.",
            "techGapSummary": "양자 기술수준 미국 100% 기준 한국 67.8%(-4.0년), 중국·EU 93.2%(-0.7년), 일본 79.7%(-2.4년).",
            "globalTrendSummary": "IBM '29년 200 논리큐비트(스탈링)·구글 105큐비트 윌로우, 핵융합 미국 SPARC('27)·구글-CFS 200MW PPA·헬리온-MS PPA 등 초기 상용 계약 진입.",
            "globalCos": ["IBM", "Google", "IonQ", "Quantinuum", "Commonwealth Fusion Systems (CFS)", "Helion Energy"],
            "koreaCos": ["KT", "SK텔레콤", "삼성전자", "LG전자"],
            "govPriorities": [
                "공공 암호자산 진단 및 양자내성암호(PQC) 전환 로드맵·단계적 실증",
                "핵융합 실증센터(1.5조 원) 부지·핵심기술 검증 및 3대 양자클러스터 박사급 인력 확충",
            ],
            "corpPriorities": [
                "제약·소재·금융: 클라우드 양자컴퓨팅 정확도·비용 비교 실증",
                "기자재 기업: ITER 납품 경험 기반 글로벌 핵융합 연구장치 자석·진공용기 공급망 진입",
            ],
            "locator": "삼일PwC 미래산업 2027 p.9, 40–43",
        },
    ]

    existing_cat_ids = {c["id"] for c in dataset["technologyCategories"]}
    benchmarks: list[dict[str, Any]] = []
    for item in next8_defs:
        cat_id = f"cat-{item['id']}"
        if cat_id not in existing_cat_ids:
            dataset["technologyCategories"].append(
                {
                    "id": cat_id,
                    "sourceId": SRC_PWC,
                    "sourceLocator": item["locator"],
                    "sourceAsOf": AS_OF_PWC,
                    "verificationStatus": "Source Reported",
                    "updatedAt": UPDATED_AT,
                    "taxonomy": "PWC_KOREA_NEXT_8",
                    "nameKo": f"Next {item['rank']}. {item['nameKo']}",
                    "nameEn": f"Next {item['rank']}. {item['nameEn']}",
                    "descriptionKo": f"{item['tier']} — {item['koreaPositionSummary']}",
                    "descriptionEn": f"{item['tier']} — {item['nameEn']}",
                    "colorToken": item["color"],
                    "subtopics": item["subtopics"],
                }
            )
            existing_cat_ids.add(cat_id)

        benchmarks.append(
            {
                "id": item["id"],
                "sourceId": SRC_PWC,
                "sourceLocator": item["locator"],
                "sourceAsOf": AS_OF_PWC,
                "verificationStatus": "Source Reported",
                "updatedAt": UPDATED_AT,
                "rank": item["rank"],
                "tier": item["tier"],
                "nameKo": item["nameKo"],
                "nameEn": item["nameEn"],
                "ctaPillar": item["ctaPillar"],
                "keyMetrics": item["keyMetrics"],
                "koreaPositionSummary": item["koreaPositionSummary"],
                "techGapSummary": item["techGapSummary"],
                "globalTrendSummary": item["globalTrendSummary"],
                "representativeGlobalCompanies": item["globalCos"],
                "representativeKoreaCompanies": item["koreaCos"],
                "govPriorities": item["govPriorities"],
                "corpPriorities": item["corpPriorities"],
            }
        )

    dataset["koreaNext8Benchmarks"] = benchmarks

    # 4. Add key new companies highlighted in Samil PwC Korea Next 8 (strictly deduplicated)
    existing_comp_ids = {c["id"] for c in dataset["companies"]}
    existing_names = {c["nameKo"].lower() for c in dataset["companies"]} | {c["nameEn"].lower() for c in dataset["companies"]}

    new_companies = [
        (
            "cmp-doosan-enerbility", "두산에너빌리티", "Doosan Enerbility", "한국", "KR",
            "차세대 에너지·SMR·제조 AI", "Enterprise", False,
            "뉴스케일 원자로 상부 본체 제작계약('26.10) 및 '28년 SMR 전용 공장 준공 추진. 자체 AI 예측진단 솔루션 '프리비전'으로 발전설비 이상 조기 감지.",
            "Korean energy leader with NuScale SMR reactor fabrication contract and in-house 'Prevision' AI predictive maintenance platform.",
            ["SMR 기자재 제작", "AI 설비 예측진단(프리비전)", "가스터빈·발전 인프라"],
            ["Foundation", "Transformation"], ["피지컬 AI"], ["AI Infrastructure", "Vertical AI"],
            "삼일PwC 미래산업 2027 p.22, 34",
        ),
        (
            "cmp-hyosung-hi", "효성중공업", "Hyosung Heavy Industries", "한국", "KR",
            "차세대 전력망·HVDC", "Enterprise", False,
            "양주변전소 국산 200MW급 전압형 HVDC 변환설비 준공('24.7)에 이어 2GW급 HVDC 변환설비('30년 시운전 계획) 개발 주도.",
            "Korean grid leader developing 2GW VSC-HVDC converter systems for AI-era power grids.",
            ["전압형 HVDC 변환설비", "초고압 변압기", "AIDC 전력 인프라"],
            ["Foundation"], [], ["AI Infrastructure"],
            "삼일PwC 미래산업 2027 p.34",
        ),
        (
            "cmp-ls-cable", "LS전선", "LS Cable & System", "한국", "KR",
            "차세대 전력망·해저케이블", "Enterprise", False,
            "525kV급 초고압직류송전(HVDC) 해저케이블 양산 역량으로 글로벌 AI 데이터센터·해상풍력 전력망 공급망 주도.",
            "Global supplier mass-producing 525kV HVDC submarine power cables.",
            ["525kV HVDC 해저케이블", "장거리 직류 송전망"],
            ["Foundation"], [], ["AI Infrastructure"],
            "삼일PwC 미래산업 2027 p.34",
        ),
        (
            "cmp-hd-hyundai-hi", "HD현대중공업", "HD Hyundai Heavy Industries", "한국", "KR",
            "스마트 조선·제조 AI", "Enterprise", False,
            "피지컬 AI·비전 용접 로봇·디지털 트윈을 조선 현장에 단계 도입해 2030년까지 생산성 30% 이상 향상 및 생산원가 10% 이상 절감 추진.",
            "Deploying Physical AI welding robots and digital twins to target +30% shipyard productivity by 2030.",
            ["AI 비전 용접 로봇", "자율운영 조선소", "야드 디지털 트윈"],
            ["Transformation"], ["피지컬 AI"], ["Physical AI", "Vertical AI"],
            "삼일PwC 미래산업 2027 p.22",
        ),
        (
            "cmp-samsung-sds", "삼성SDS", "Samsung SDS", "한국", "KR",
            "엔터프라이즈 AX·국방 소버린 AI", "Enterprise", False,
            "제조 AI 플랫폼·디지털 트윈·MLOps 대외 확산 및 국방 소버린 AI 모델·국방통합AI데이터센터 구축 참여.",
            "Korean enterprise SI building manufacturing AX platforms and defense sovereign AI data center infrastructure.",
            ["국방 소버린 AI", "제조 AI·MLOps", "클라우드 MSP"],
            ["Foundation", "Transformation"], [], ["AI Infrastructure", "AI Agent"],
            "삼일PwC 미래산업 2027 p.22, 38",
        ),
        (
            "cmp-lg-cns", "LG CNS", "LG CNS", "한국", "KR",
            "엔터프라이즈 AX·스마트 팩토리", "Enterprise", False,
            "계열사 검증 기반 산업 AI 플랫폼·디지털 트윈·비전 검사 솔루션의 대외 제조 AX 사업 확산.",
            "Enterprise AX and smart-factory AI platform provider scaling industrial digital twins externally.",
            ["스마트 팩토리 AX", "산업 AI 플랫폼", "클라우드·MLOps"],
            ["Foundation", "Transformation"], [], ["AI Infrastructure", "AI Agent"],
            "삼일PwC 미래산업 2027 p.22",
        ),
        (
            "cmp-hyundai-autoever", "현대오토에버", "Hyundai AutoEver", "한국", "KR",
            "모빌리티 SW·SDF 스마트제조", "Enterprise", False,
            "현대차그룹 소프트웨어 정의 공장(SDF) 및 차세대 차량 SW 플랫폼(Pleos) 기반 스마트 제조·모빌리티 SW 생태계 구축.",
            "Hyundai Motor Group SW arm powering Software-Defined Factory (SDF) and vehicle SW platforms.",
            ["SDF 스마트 제조", "차량용 SW 플랫폼", "디지털 트윈"],
            ["Transformation"], ["모빌리티", "피지컬 AI"], ["Vertical AI"],
            "삼일PwC 미래산업 2027 p.17, 22",
        ),
        (
            "cmp-lunit", "루닛", "Lunit", "한국", "KR",
            "AI 정밀의료·바이오헬스", "Mid-Market", False,
            "글로벌 제약사 다이이찌산쿄의 신규 항암제 2건에 AI 병리분석을 적용해 바이오마커를 공동 탐색하는 등 정밀의료 사업화 선도.",
            "Korean medical AI firm applying AI pathology biomarker analysis with Daiichi Sankyo on oncology drugs.",
            ["AI 병리분석", "항암 바이오마커 탐색", "정밀의료 동반진단"],
            ["Transformation"], ["디지털 헬스"], ["Vertical AI"],
            "삼일PwC 미래산업 2027 p.26",
        ),
        (
            "cmp-vuno", "뷰노", "VUNO", "한국", "KR",
            "AI 디지털 헬스·환자 모니터링", "Mid-Market", False,
            "입원환자 심정지 예측 AI '딥카스(DeepCARS)'를 180개 병원·6.5만 병상('26년 10월 발표 기준)에 도입한 국내 대표 디지털 헬스 기업.",
            "Korean digital health company deploying cardiac-arrest prediction AI 'DeepCARS' across 180 hospitals (65,000 beds).",
            ["심정지 예측 AI(딥카스)", "병원 환자 모니터링", "임상 AI"],
            ["Transformation"], ["디지털 헬스"], ["Vertical AI"],
            "삼일PwC 미래산업 2027 p.26",
        ),
        (
            "cmp-samsung-biologics", "삼성바이오로직스", "Samsung Biologics", "한국", "KR",
            "바이오헬스·특화 CDMO", "Enterprise", False,
            "ADC 전용 시설을 통한 개발·생산 통합 서비스 확대 및 미국 공장 인수로 글로벌 공급망 다변화 대응.",
            "Leading global CDMO expanding ADC integrated facilities and US manufacturing footprint.",
            ["ADC 특화 CDMO", "AI 바이오 공정·품질관리"],
            ["Transformation"], ["디지털 헬스"], ["Vertical AI"],
            "삼일PwC 미래산업 2027 p.26",
        ),
        (
            "cmp-alteogen", "알테오젠", "Alteogen", "한국", "KR",
            "바이오신약·약물전달 플랫폼", "Mid-Market", False,
            "MSD에 기술이전한 피하주사(SC) 전환 기술이 항암제 '키트루다 큐렉스'에 적용되어 미국 상용화에 성공한 플랫폼 기업.",
            "Korean biotech whose subcutaneous delivery platform commercialized in the US with MSD.",
            ["피하주사(SC) 제형 전환 플랫폼", "바이오신약 기술수출"],
            ["Transformation"], ["디지털 헬스"], ["Vertical AI"],
            "삼일PwC 미래산업 2027 p.26",
        ),
        (
            "cmp-hanwha-aerospace", "한화에어로스페이스", "Hanwha Aerospace", "한국", "KR",
            "우주 발사체·첨단방위", "Enterprise", False,
            "누리호 체계종합(4·5차 연속 성공), 재사용 차세대 발사체 개발 참여 및 쎄트렉아이 최대주주로서 우주·방산 통합 생태계 주도.",
            "Lead Nuri launch vehicle integrator advancing reusable rockets and integrated defense-space systems.",
            ["누리호 체계종합", "재사용 발사체", "첨단 방산 체계"],
            ["Exploration"], [], ["Physical AI", "Vertical AI"],
            "삼일PwC 미래산업 2027 p.38",
        ),
        (
            "cmp-hanwha-systems", "한화시스템", "Hanwha Systems", "한국", "KR",
            "저궤도 위성통신·SAR·국방 AI", "Enterprise", False,
            "소형 SAR 위성, 저궤도(LEO) 위성통신 단말, 원웹 지분 투자 및 군 저궤도 위성통신망 사업 추진.",
            "Korean defense-space firm building small SAR satellites and LEO military satcom terminals.",
            ["소형 SAR 위성", "저궤도 위성통신(LEO)", "국방 C2·전자전"],
            ["Exploration"], [], ["AI Infrastructure", "Cybersecurity"],
            "삼일PwC 미래산업 2027 p.38",
        ),
        (
            "cmp-kai", "한국항공우주산업(KAI)", "Korea Aerospace Industries", "한국", "KR",
            "우주 위성·항공방산", "Enterprise", False,
            "다목적 실용위성·차세대 중형위성 본체 제작, 누리호 총조립 및 정찰위성 5기 전력화 사업 참여.",
            "Korean aerospace prime building multi-purpose satellites and assembling Nuri launch vehicles.",
            ["중형·정찰위성 본체", "발사체 총조립", "유·무인 복합체계(MUM-T)"],
            ["Exploration"], [], ["Physical AI"],
            "삼일PwC 미래산업 2027 p.38",
        ),
        (
            "cmp-satrec-i", "쎄트렉아이", "Satrec Initiative", "한국", "KR",
            "관측위성·위성영상 AI", "Mid-Market", False,
            "중소형 지구관측 위성 수출, 초고해상도 위성 스페이스아이-T 운용 및 위성영상 AI 분석 서비스 제공.",
            "Korean Earth-observation satellite maker operating SpaceEye-T and satellite imagery AI analytics.",
            ["초고해상도 관측위성", "위성영상 AI 분석"],
            ["Exploration"], [], ["Vertical AI"],
            "삼일PwC 미래산업 2027 p.38",
        ),
        (
            "cmp-intellian", "인텔리안테크", "Intellian Technologies", "한국", "KR",
            "저궤도 위성통신 안테나", "Mid-Market", False,
            "저궤도(LEO) 위상배열 위성통신 안테나 글로벌 공급 기업('26년 1분기 매출 전년비 +49.3%).",
            "Global provider of LEO phased-array satcom antennas (+49.3% YoY Q1 2026 revenue).",
            ["LEO 위상배열 안테나", "위성통신 지상 단말"],
            ["Exploration"], [], ["AI Infrastructure"],
            "삼일PwC 미래산업 2027 p.38",
        ),
        (
            "cmp-palantir", "팔란티어", "Palantir Technologies", "미국", "US",
            "국방 AI·엔터프라이즈 데이터 플랫폼", "Enterprise", False,
            "군 전장 데이터 통합 플랫폼을 기반으로 국방 AI 지휘통제(C2) 표준화 및 대규모 장기 엔터프라이즈 계약 확대.",
            "US defense & enterprise AI platform standardizing battlefield C2 data integration.",
            ["국방 AI 지휘통제(C2)", "엔터프라이즈 온톨로지·데이터 통합"],
            ["Exploration", "Foundation"], [], ["AI Agent", "Cybersecurity"],
            "삼일PwC 미래산업 2027 p.37",
        ),
        (
            "cmp-anduril", "안두릴", "Anduril Industries", "미국", "US",
            "자율 국방 AI·무인체계", "Mid-Market", False,
            "AI 운영체제 '래티스(Lattice OS)'를 중심으로 무인기·감시체계·무인수상함 등 자율·무인 하드웨어와 소프트웨어를 통합 구축.",
            "Defense-tech company unifying autonomous drones, surveillance, and USVs on Lattice OS.",
            ["Lattice OS", "자율 무인무기체계", "전장 엣지 AI"],
            ["Exploration", "Transformation"], ["피지컬 AI"], ["Physical AI", "AI Agent"],
            "삼일PwC 미래산업 2027 p.37",
        ),
        (
            "cmp-ionq", "아이온큐", "IonQ", "미국", "US",
            "이온트랩 양자컴퓨팅", "Mid-Market", False,
            "이온트랩 기반 상용 양자컴퓨팅 선도 기업. 반도체 제조기업 스카이워터 인수로 양자 칩 공급망 수직 통합 추진.",
            "Trapped-ion quantum computing leader vertically integrating chip fabrication via SkyWater acquisition.",
            ["이온트랩 양자컴퓨팅", "클라우드 양자 연산"],
            ["Exploration"], [], ["AI Infrastructure"],
            "삼일PwC 미래산업 2027 p.41",
        ),
        (
            "cmp-cfs", "커먼웰스퓨전시스템스", "Commonwealth Fusion Systems (CFS)", "미국", "US",
            "핵융합 에너지·차세대 전력", "Startup", True,
            "소형 토카막 핵융합 실증장치 SPARC('27년 운전 목표) 조립 중이며 구글과 상업로 ARC 대상 200MW 전력구매약정('25.6) 체결.",
            "Fusion energy pioneer assembling SPARC (2027 target) with a 200MW Google PPA for future ARC plant.",
            ["고자기장 토카막(SPARC)", "상업 핵융합 전력구매계약(PPA)"],
            ["Exploration", "Foundation"], [], ["AI Infrastructure"],
            "삼일PwC 미래산업 2027 p.41",
        ),
    ]

    added_cos = 0
    for row in new_companies:
        cid, name_ko, name_en, country, cc, industry, size, is_startup, ov_ko, ov_en, techs, pillars, kws, angles, loc = row
        if cid in existing_comp_ids or name_ko.lower() in existing_names or name_en.lower() in existing_names:
            continue
        dataset["companies"].append(
            {
                "id": cid,
                "sourceId": SRC_PWC,
                "sourceLocator": loc,
                "sourceAsOf": AS_OF_PWC,
                "verificationStatus": "Source Reported",
                "updatedAt": UPDATED_AT,
                "nameKo": name_ko,
                "nameEn": name_en,
                "aliases": [name_en],
                "country": country,
                "countryCode": cc,
                "industry": industry,
                "companySize": size,
                "isStartup": is_startup,
                "isAwardWinner": False,
                "isBestOfInnovation": False,
                "isKoreaPavilion": False,
                "supportingOrgId": None,
                "supportingOrgName": None,
                "overviewKo": ov_ko,
                "overviewEn": ov_en,
                "participationPurposeKo": "삼일PwC 『미래산업 리포트 2027: Korea Next 8』 핵심 전략 기업으로 인용 (CES 2027 현장 부스 운영 여부는 별도 확인 필요).",
                "coreTechnologies": techs,
                "ctaPillars": pillars,
                "kpmgKeywords": kws,
                "enterpriseAngles": angles,
                "pavilionTrack": None,
                "venueIds": [],
                "boothNumbers": [],
                "website": None,
                "similarCompanyIds": [],
                "collaborationAngles": [f"{industry} 분야 2027 전략 협력 및 벤치마킹"],
                "reportedAwardTotal": None,
                "reportedBestTotal": None,
            }
        )
        existing_comp_ids.add(cid)
        existing_names.add(name_ko.lower())
        existing_names.add(name_en.lower())
        added_cos += 1

    # 5. Add 2 PwC-grounded Business Opportunities
    existing_opp_ids = {o["id"] for o in dataset["businessOpportunities"]}
    new_opps = [
        {
            "id": "opp-pwc-sme-mfg-ax",
            "sourceId": SRC_PWC,
            "sourceLocator": "삼일PwC 미래산업 2027 p.20–23 / KOTRA p.25",
            "sourceAsOf": AS_OF_PWC,
            "verificationStatus": "AI Analysis",
            "updatedAt": UPDATED_AT,
            "titleKo": "중소·중견 제조사 대상 구독형 비전검사·예지보전 제조 AI 패키지",
            "titleEn": "Subscription Vision QC & Predictive Maintenance Manufacturing AI Suite for SMEs",
            "priorityDomain": "스마트 제조",
            "customerProblem": "한국은 로봇 밀도 세계 1위(1,066대)이나 중소기업 제조 AI 도입률은 0.1%에 불과(삼일PwC p.22). 초기 구축비와 전문인력 부족으로 스마트공장 기초 단계(75.5%)에 정체.",
            "appliedTechnologies": ["엣지 AI 비전검사", "진동·전류 예지보전", "MES 데이터 커넥터", "구독형 MLOps"],
            "targetCustomers": ["국내 1·2차 자동차·반도체·기계 부품 중견/중소 제조사", "M.AX 얼라이언스·AI 팩토리 바우처 수요 기업"],
            "competitorsAndPeers": ["Siemens Industrial Copilot", "두산 프리비전", "에이아이비즈 DutchBoy", "모디전스비전 MARU-Gen2"],
            "differentiationStrategy": "고액 SI 대신 기존 MES·PLC에 2주 내 연결되는 엣지 박스 + 성과 연동 월 구독 모델로 초기 CAPEX 장벽 제거.",
            "revenueModel": "라인당 월 구독 SaaS + 엣지 추론 게이트웨이 리스 + 정부 AI 바우처 연계 구축비",
            "mvpScope": "1개 파일럿 공정(용접·외관 불량 비전검사 또는 모터 진동 예지보전) 엣지 모델 + 대시보드 + 불량 알림",
            "requiredTechStack": ["PyTorch/ONNX Edge", "RTSP/OPC-UA Connector", "TimescaleDB", "Next.js Ops Console"],
            "developmentDifficulty": "Medium",
            "pocPlan": "제조AI 2030 바우처·협력사 3개 라인에서 8주간 불량 검출률·다운타임 감소 정량 측정 후 확산.",
            "marketEntryRisks": ["중소 현장 레거시 설비 데이터 표준화 부재", "현장 작업자 암묵지 저항 및 유지보수 인력 부족"],
            "referenceCompanyIds": ["cmp-aibiz", "cmp-modigence", "cmp-doosan-enerbility"],
            "referenceProductNames": ["DutchBoy Semi", "MARU-Gen2"],
            "nextSteps": [
                "M.AX 얼라이언스(1,500개 기업·기관) 및 AI 팩토리 선도 프로젝트 수요처 리스트업",
                "OPC-UA/Modbus 설비 데이터 수집 + 엣지 비전검사 2주 파일럿 키트 패키징",
            ],
            "scores": {
                "marketPotential": 92,
                "customerValue": 90,
                "techFeasibility": 84,
                "monetization": 82,
                "differentiation": 80,
            },
            "isCustomUserIdea": False,
        },
        {
            "id": "opp-pwc-pqc-sovereign-gov",
            "sourceId": SRC_PWC,
            "sourceLocator": "삼일PwC 미래산업 2027 p.38, 41–43 / Deloitte p.27",
            "sourceAsOf": AS_OF_PWC,
            "verificationStatus": "AI Analysis",
            "updatedAt": UPDATED_AT,
            "titleKo": "공공·국방·금융 양자내성암호(PQC) 전환 진단 & 소버린 AI 거버넌스 플랫폼",
            "titleEn": "Public & Defense PQC Migration Audit & Sovereign AI Governance Platform",
            "priorityDomain": "공공 AI",
            "customerProblem": "국방 소버린 AI(2,000억 원대)와 공공 PQC 전환 로드맵이 본격화되나(삼일PwC p.38, 43), 기관별 암호자산(RSA/ECC) 식별과 폐쇄망 AI 모델 감사 체계가 미비.",
            "appliedTechnologies": ["암호자산 자동 탐색(CBOM)", "양자내성암호(PQC) 하이브리드 전환", "폐쇄망 AI 감사·권한 통제"],
            "targetCustomers": ["국방·공공기관(국방통합AI데이터센터 참여기관)", "제1금융권·통신사(양자클러스터 실증기관)"],
            "competitorsAndPeers": ["안암145 SignTrail", "알파카엑스 Alpacon", "KT 양자암호 전용회선", "IBM Quantum Safe"],
            "differentiationStrategy": "암호자산(CBOM) 자동 인벤토리 + PQC 전환 우선순위 스코어링 + 폐쇄망 AI 에이전트 접근통제를 단일 컴플라이언스 콘솔로 통합.",
            "revenueModel": "엔터프라이즈 연간 라이선스(노드/자산 규모 기반) + 공공 PQC 전환 진단 컨설팅 패키지",
            "mvpScope": "TLS/인증서/DB 암호자산 자동 스캐너 + PQC 취약도 리포트 + 폐쇄망 AI API 감사 로그 모듈",
            "requiredTechStack": ["Go/Rust Scanner", "NIST PQC (ML-KEM/ML-DSA)", "PostgreSQL", "Zero-Trust Proxy"],
            "developmentDifficulty": "High",
            "pocPlan": "양자클러스터 3대 권역(서울·전남광주·부울경) 실증사업 또는 금융 보안 테스트베드 12주 파일럿.",
            "marketEntryRisks": ["공공·국방 보안 인증(CC/KCMVP) 획득 리드타임", "대형 SI·통신사 자체 번들 솔루션과의 경쟁"],
            "referenceCompanyIds": ["cmp-anam145", "cmp-samsung-sds", "cmp-ibm"],
            "referenceProductNames": ["SignTrail"],
            "nextSteps": [
                "과기정통부 제1차 양자종합계획('26.1) PQC 전환 가이드라인 요건 매핑",
                "국방 AX 스프린트·공공 클라우드 보안 실증 파트너십(KT·삼성SDS 등) 타진",
            ],
            "scores": {
                "marketPotential": 86,
                "customerValue": 88,
                "techFeasibility": 74,
                "monetization": 80,
                "differentiation": 87,
            },
            "isCustomUserIdea": False,
        },
    ]

    for opp in new_opps:
        if opp["id"] not in existing_opp_ids:
            dataset["businessOpportunities"].append(opp)
            existing_opp_ids.add(opp["id"])

    # 6. Update extractionStats
    st = dataset["extractionStats"]
    st["pwcPagesAnalyzed"] = len(pages)
    st["deduplicatedCompanies"] = len(dataset["companies"])
    st["rawCompanyMentions"] = max(st["rawCompanyMentions"], len(dataset["companies"]) + st["duplicatesMerged"])
    dataset["generatedAt"] = UPDATED_AT
