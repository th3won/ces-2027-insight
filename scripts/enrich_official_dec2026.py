#!/usr/bin/env python3
"""
Idempotent enrichment script applying verified CES 2027 official announcements
as of 2026-12-25 (ces.tech, live.ces.tech, cta.tech, and Dec 20–24 press coverage).

Works both standalone (reading/writing src/data/normalized/ces2027-dataset.json
and src/data/server/rag-chunks.json without needing gitignored data/raw/) and as
an imported module from scripts/build_normalized_data.py.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
OUT_DATASET = ROOT / "src" / "data" / "normalized" / "ces2027-dataset.json"
OUT_RAG = ROOT / "src" / "data" / "server" / "rag-chunks.json"

SRC_OFFICIAL = "src-ces-official-2027"
UPDATED_AT = "2026-12-25T19:50:00+09:00"
AS_OF = "2026-12-25"


def _upsert_by_id(items: list[dict[str, Any]], entry: dict[str, Any]) -> None:
    for idx, existing in enumerate(items):
        if existing.get("id") == entry["id"]:
            items[idx] = entry
            return
    items.append(entry)


def _find_by_id(items: list[dict[str, Any]], target_id: str) -> dict[str, Any] | None:
    for item in items:
        if item.get("id") == target_id:
            return item
    return None


def enrich_official_dec2026(dataset: dict[str, Any], rag_chunks: list[dict[str, Any]]) -> None:
    dataset["generatedAt"] = UPDATED_AT

    # 1. Update src-ces-official-2027 SourceDocument
    official_doc = _find_by_id(dataset["sourceDocuments"], SRC_OFFICIAL)
    if official_doc is not None:
        official_doc.update({
            "sourceLocator": "ces.tech / live.ces.tech / cta.tech 공식 발표 12건 (2026-12-25 기준)",
            "sourceAsOf": AS_OF,
            "updatedAt": UPDATED_AT,
            "pageOrSlideCount": 12,
            "publishedDate": "2026-12-25",
            "summary": (
                "Stellantis 12/22 불참·기조연설 철회 확정 및 WMG(1/6 08:30–10:00 AM PST) 공식 확정, "
                "Qualcomm Cristiano Amon CES Foundry 기조연설(1/6 10:40 AM), Take-Two·WPP·Waymo·Lenovo 공식 시간표, "
                "live.ces.tech 생중계 세션, Innovation Policy Summit(12/15·12/22, 美·글로벌 정부 리더 150+명), "
                "South Hall 3 50,000 ft² 로보틱스 전용관 신설(12/1) 및 CTA Robotics Working Group(12/2), "
                "CES Health Hub(60,000+ ft²), 12/19·12/24 공식 Spotlight 혁신상 수상작 반영."
            ),
            "copyrightNotice": "공식 공개 보도자료·일정표·기사 및 12/20–24 언론 보도 기반 사실 교차 검증(기준일 2026-12-25).",
        })

    # 2. Upsert 6 official web SourcePages (unitType: "web")
    web_pages: list[dict[str, Any]] = [
        {
            "id": "web-official-dec25-01",
            "sourceId": SRC_OFFICIAL,
            "sourceLocator": "ces.tech/attend/keynotes/ (2026-12-25)",
            "sourceAsOf": AS_OF,
            "verificationStatus": "Official Verified",
            "updatedAt": UPDATED_AT,
            "documentId": SRC_OFFICIAL,
            "unitType": "web",
            "number": 1,
            "section": "Official Keynotes & Schedule",
            "title": "CES 2027 공식 기조연설 최종 라인업 (WMG 1/6 08:30 확정 · Waymo 6:30–7:45 PM)",
            "summary": "Waymo(1/5 18:30–19:45), CTA+WMG(1/6 08:30–10:00), Qualcomm CES Foundry(1/6 10:40–11:05), WPP(1/6 11:00–11:40), Lenovo Sphere(1/6 17:00–18:30), Take-Two(1/7 10:00–10:40) 확정. Stellantis 불참 확정(12/22) 반영.",
            "keywords": ["Keynotes", "WMG", "Waymo", "Qualcomm", "Lenovo", "Take-Two", "Stellantis"],
            "hasTable": False,
            "charCount": 920,
        },
        {
            "id": "web-official-dec25-02",
            "sourceId": SRC_OFFICIAL,
            "sourceLocator": "ces.tech/press-releases/ (2026-12-15, 2026-12-22)",
            "sourceAsOf": AS_OF,
            "verificationStatus": "Official Verified",
            "updatedAt": UPDATED_AT,
            "documentId": SRC_OFFICIAL,
            "unitType": "web",
            "number": 2,
            "section": "Innovation Policy Summit (IPS)",
            "title": "美·글로벌 정부 정책 리더 150+명 참여 — Innovation Policy Summit 라인업",
            "summary": "네바다 주지사 당선인 Aaron Ford, Darrell Issa 하원의원(AI Fair Use), DOT 차관보 Seval Oz, NTIA 부청장 Tricia Paoletta, FDA CDRH 국장 Michelle Tarver, 백악관/DOL Taylor Stockton, CMS·HHS·국무부 인사 참여.",
            "keywords": ["Policy", "IPS", "FDA", "DOT", "NTIA", "AI Fair Use", "Super Intelligence"],
            "hasTable": False,
            "charCount": 1150,
        },
        {
            "id": "web-official-dec25-03",
            "sourceId": SRC_OFFICIAL,
            "sourceLocator": "ces.tech/press-releases/ & cta.tech (2026-12-01, 2026-12-02)",
            "sourceAsOf": "2026-12-02",
            "verificationStatus": "Official Verified",
            "updatedAt": UPDATED_AT,
            "documentId": SRC_OFFICIAL,
            "unitType": "web",
            "number": 3,
            "section": "Robotics & South Hall 3 Expansion",
            "title": "Agility CEO LIT 만찬 기조연설 & South Hall 3 50,000 ft² 로보틱스 전용관 신설",
            "summary": "Agility Peggy Johnson CEO(CNBC Julia Boorstin 대담, 1/7 LIT Dinner) 발표와 함께 South Hall 3에 50,000 sq.ft. 로보틱스·핵심부품 전용관 신설 및 120,000 sq.ft. 엔터프라이즈 AI 공간 연계, CTA Robotics & Physical AI Working Group 출범.",
            "keywords": ["Agility", "South Hall 3", "Robotics", "Physical AI", "DEEP Robotics", "Neura Robotics"],
            "hasTable": False,
            "charCount": 980,
        },
        {
            "id": "web-official-dec25-04",
            "sourceId": SRC_OFFICIAL,
            "sourceLocator": "live.ces.tech (2026-12-25)",
            "sourceAsOf": AS_OF,
            "verificationStatus": "Official Verified",
            "updatedAt": UPDATED_AT,
            "documentId": SRC_OFFICIAL,
            "unitType": "web",
            "number": 4,
            "section": "Official Livestream Schedule",
            "title": "CES 2027 공식 라이브스트림 일정 (live.ces.tech, 1/5–1/8 PST)",
            "summary": "OpenAI·Spotify·Publicis Sapient 참여 AI 마케팅 세션(1/5 09:00), Qualcomm·Waymo·Meta·Mastercard 마케팅 스코어카드(1/5 11:00), Waymo·WMG·Lenovo 기조연설 등 생중계 및 일별 VOD 제공.",
            "keywords": ["Livestream", "live.ces.tech", "OpenAI", "Spotify", "Meta", "Mastercard"],
            "hasTable": True,
            "charCount": 860,
        },
        {
            "id": "web-official-dec25-05",
            "sourceId": SRC_OFFICIAL,
            "sourceLocator": "ces.tech/plan-your-visit/dates-and-hours/ (2026-12-25)",
            "sourceAsOf": AS_OF,
            "verificationStatus": "Official Verified",
            "updatedAt": UPDATED_AT,
            "documentId": SRC_OFFICIAL,
            "unitType": "web",
            "number": 5,
            "section": "Venue Operating Hours",
            "title": "CES 2027 공식 구역별 운영 시간표 (Jan 4–9, 2027 PST)",
            "summary": "Media Days(1/4–5), Exhibits(1/6 10–18시, 1/7–8 09–18시, 1/9 09–16시), C Space(1/5–8 09–18시), Conference(1/5 10–17시, 1/6–8 09–17시), CES Foundry(1/6 10–18시, 1/7–8 09–18시).",
            "keywords": ["Hours", "Schedule", "Exhibits", "C Space", "CES Foundry", "Media Days"],
            "hasTable": True,
            "charCount": 640,
        },
        {
            "id": "web-official-dec25-06",
            "sourceId": SRC_OFFICIAL,
            "sourceLocator": "ces.tech/articles/ (2026-12-19, 2026-12-24)",
            "sourceAsOf": "2026-12-24",
            "verificationStatus": "Official Verified",
            "updatedAt": UPDATED_AT,
            "documentId": SRC_OFFICIAL,
            "unitType": "web",
            "number": 6,
            "section": "Innovation Awards Spotlight Honorees",
            "title": "12월 하순 공식 혁신상 Spotlight 수상작 (Audio · Sports & Fitness)",
            "summary": "Anker Liberty 5 Pro Max(지능형 오디오, 12/19), Aqoir(광학 센서 수분 측정 보틀), Pongbot Aura(AI 테니스·피클볼 코칭 로봇), DAÏVE HUD(수중 풀컬러 다이빙 HUD, 12/24) 소개.",
            "keywords": ["Honoree", "Sports & Fitness", "Audio", "Aqoir", "Pongbot", "DAIVE HUD", "Anker"],
            "hasTable": False,
            "charCount": 780,
        },
    ]
    for wp in web_pages:
        _upsert_by_id(dataset["sourcePages"], wp)

    # 3. Resolve conflict-keynote-jan6 in-place (keep audit trail!)
    conflict = _find_by_id(dataset["dataConflicts"], "conflict-keynote-jan6")
    if conflict is not None:
        conflict.update({
            "sourceAsOf": AS_OF,
            "verificationStatus": "Official Verified",
            "updatedAt": UPDATED_AT,
            "sourceBClaim": {
                "sourceId": SRC_OFFICIAL,
                "locator": "ces.tech/attend/keynotes/ & Just Auto·Automotive World (2026-12-22~25)",
                "asOf": AS_OF,
                "value": (
                    "Stellantis가 현금흐름 방어·비용 절감(FaSTLAne 2030)으로 2026-12-21~22 CES 2027 불참 및 안토니오 필로사 CEO "
                    "기조연설 취소를 공식 발표. 공식 ces.tech/attend/keynotes/는 1/6 08:30–10:00 AM PST 슬롯을 "
                    "CTA State of the Industry Address(Kinsey Fabrizio·Gary Shapiro) + 워너뮤직그룹(로버트 킨슬 CEO)으로 단독 확정."
                ),
            },
            "resolutionPolicy": (
                "[공식 해소 완료 · 2026-12-25] Stellantis의 12/22 불참·취소 확정으로 4자 상충이 해소되었습니다. "
                "감사 추적을 위해 KOTRA 초기 기록(11/15)은 취소·변경 태그와 함께 보존하고, 공식 확정 일정인 WMG 1/6 08:30–10:00 AM PST를 기준으로 표시합니다."
            ),
            "requiresOfficialVerification": False,
        })

    # 4. Update existing 8 keynotes in-place (PRESERVE len == 8!)
    keynote_updates: dict[str, dict[str, Any]] = {
        "kn-waymo": {
            "verificationStatus": "Official Verified",
            "sourceAsOf": AS_OF,
            "updatedAt": UPDATED_AT,
            "kpmgSchedule": "공식 확정: 1/5(화) 6:30–7:45 PM PST · Venetian Level 5 Palazzo Ballroom (live.ces.tech 생중계)",
        },
        "kn-stellantis": {
            "verificationStatus": "Official Verified",
            "sourceAsOf": AS_OF,
            "updatedAt": UPDATED_AT,
            "themeKo": "[참가 철회 · 2026-12-22 공식 취소] 당초 인간 중심 모빌리티 및 SDV 전략 예정이었으나 현금흐름 방어·비용절감(FaSTLAne 2030)으로 CES 2027 불참 확정",
            "themeEn": "[Withdrawn Dec 22, 2026] Cancelled CES 2027 attendance & keynote amid cash-preservation cost cuts",
            "kpmgSchedule": "공식 취소 확정 (2026-12-22): Stellantis CES 2027 불참 · WMG가 1/6 8:30 AM 슬롯 단독 진행",
        },
        "kn-wmg": {
            "verificationStatus": "Official Verified",
            "sourceAsOf": AS_OF,
            "updatedAt": UPDATED_AT,
            "kpmgSchedule": "공식 확정: 1/6(수) 8:30–10:00 AM PST · Venetian Level 5 Palazzo Ballroom (CTA 산업현황 합동 · live.ces.tech)",
        },
        "kn-wpp": {
            "verificationStatus": "Official Verified",
            "sourceAsOf": AS_OF,
            "updatedAt": UPDATED_AT,
            "kpmgSchedule": "공식 확정: 1/6(수) 11:00–11:40 AM PST · ARIA Level 2 Mariposa 5",
        },
        "kn-lenovo": {
            "verificationStatus": "Official Verified",
            "sourceAsOf": AS_OF,
            "updatedAt": UPDATED_AT,
            "kpmgSchedule": "공식 확정: 1/6(수) 5:00–6:30 PM PST · Sphere (별도 티켓 필수 · live.ces.tech)",
        },
        "kn-taketwo": {
            "verificationStatus": "Official Verified",
            "sourceAsOf": AS_OF,
            "updatedAt": UPDATED_AT,
            "kpmgSchedule": "공식 확정: 1/7(목) 10:00–10:40 AM PST · ARIA Level 2 Mariposa 5 (Geoff Keighley 대담)",
        },
        "kn-agility": {
            "verificationStatus": "Official Verified",
            "sourceAsOf": AS_OF,
            "updatedAt": UPDATED_AT,
            "kpmgSchedule": "공식 확정: 1/7(목) Leaders in Technology Dinner (초청 전용 · CNBC Julia Boorstin 대담)",
        },
        "kn-qualcomm-foundry": {
            "verificationStatus": "Official Verified",
            "sourceAsOf": AS_OF,
            "updatedAt": UPDATED_AT,
            "kpmgSchedule": "공식 확정: 1/6(수) 10:40–11:05 AM PST · Fontainebleau Level 4 Azure Ballroom (Bloomberg Ed Ludlow 대담)",
        },
    }
    for kn_id, patch in keynote_updates.items():
        kn = _find_by_id(dataset["keynotes"], kn_id)
        if kn is not None:
            kn.update(patch)

    # 5. Update existing keynote events in-place (KEEP evt-kn-stellantis & evt-kn-wmg-kpmg at 2027-01-06T08:30:00-08:00!)
    event_updates: dict[str, dict[str, Any]] = {
        "evt-kn-waymo": {
            "endIsoPst": "2027-01-05T19:45:00-08:00",
            "room": "Level 5, Palazzo Ballroom",
            "verificationStatus": "Official Verified",
            "sourceAsOf": AS_OF,
            "updatedAt": UPDATED_AT,
            "livestreamUrl": "https://live.ces.tech/",
        },
        "evt-kn-stellantis": {
            "titleKo": "⛔ [참가 철회·취소] 스텔란티스 기조연설 — 안토니오 필로사 CEO (KOTRA 초기 기록)",
            "titleEn": "[Cancelled Dec 22] Stellantis Keynote — Antonio Filosa (Historical KOTRA Record)",
            "startIsoPst": "2027-01-06T08:30:00-08:00",
            "endIsoPst": "2027-01-06T10:00:00-08:00",
            "descriptionKo": "KOTRA 초기(11/15) 보고서에 기재되었으나, 2026-12-21~22 Stellantis가 비용 절감 및 현금흐름 방어(FaSTLAne 2030)를 이유로 CES 2027 불참 및 기조연설 취소를 공식 발표했습니다. 동일 슬롯은 CTA+WMG 합동 무대로 확정되었습니다.",
            "descriptionEn": "Originally listed in KOTRA Nov 15 preview, but Stellantis formally withdrew from CES 2027 and cancelled CEO Antonio Filosa's keynote on Dec 21–22, 2026 to preserve cash. The slot is now confirmed for CTA + WMG.",
            "verificationStatus": "Official Verified",
            "sourceAsOf": AS_OF,
            "updatedAt": UPDATED_AT,
            "isCancelled": True,
            "conflictId": "conflict-keynote-jan6",
        },
        "evt-kn-wmg-kpmg": {
            "titleKo": "⭐ [공식 확정] CTA 산업현황 발표 + 워너뮤직그룹 기조연설 — 로버트 킨슬 CEO",
            "titleEn": "CTA State of the Industry Address & Warner Music Group Keynote — Robert Kyncl",
            "startIsoPst": "2027-01-06T08:30:00-08:00",
            "endIsoPst": "2027-01-06T10:00:00-08:00",
            "room": "Level 5, Palazzo Ballroom",
            "verificationStatus": "Official Verified",
            "sourceAsOf": AS_OF,
            "updatedAt": UPDATED_AT,
            "livestreamUrl": "https://live.ces.tech/",
        },
        "evt-kn-wmg-kotra": {
            "titleKo": "↪ [일정 변경·통합] 워너뮤직그룹 기조연설 (KOTRA 초기 14:00 → 08:30 AM 통합 확정)",
            "titleEn": "[Rescheduled] Warner Music Group Keynote (Moved from 2:00 PM to 8:30 AM PST)",
            "verificationStatus": "Official Verified",
            "sourceAsOf": AS_OF,
            "updatedAt": UPDATED_AT,
            "isCancelled": True,
        },
        "evt-kn-wpp": {
            "endIsoPst": "2027-01-06T11:40:00-08:00",
            "room": "Level 2, Mariposa 5",
            "verificationStatus": "Official Verified",
            "sourceAsOf": AS_OF,
            "updatedAt": UPDATED_AT,
        },
        "evt-kn-lenovo": {
            "verificationStatus": "Official Verified",
            "sourceAsOf": AS_OF,
            "updatedAt": UPDATED_AT,
            "livestreamUrl": "https://live.ces.tech/",
        },
        "evt-kn-taketwo": {
            "endIsoPst": "2027-01-07T10:40:00-08:00",
            "room": "Level 2, Mariposa 5",
            "descriptionKo": "스트라우스 젤닉 Take-Two 회장 겸 CEO와 게임 산업 기업가 Geoff Keighley가 대표 프랜차이즈·몰입형 세계관 등 인터랙티브 엔터테인먼트의 차세대 비전을 대담합니다.",
            "descriptionEn": "Take-Two Chairman & CEO Strauss Zelnick and Geoff Keighley explore the next era of interactive entertainment, iconic franchises, and immersive worlds.",
            "verificationStatus": "Official Verified",
            "sourceAsOf": AS_OF,
            "updatedAt": UPDATED_AT,
        },
        "evt-kn-agility": {
            "descriptionKo": "초청 전용 Leaders in Technology(LIT) 만찬 기조연설. CNBC Julia Boorstin 수석 기자와의 대담으로 휴머노이드 로봇 Digit의 제조·물류 현장 상용화와 피지컬 AI 공급망 변화를 다룹니다.",
            "descriptionEn": "Invitation-only Leaders in Technology Dinner keynote fireside chat with CNBC's Julia Boorstin covering Digit humanoid deployment and physical AI supply chains.",
            "verificationStatus": "Official Verified",
            "sourceAsOf": AS_OF,
            "updatedAt": UPDATED_AT,
        },
        "evt-kn-qualcomm-foundry": {
            "room": "Level 4, Azure Ballroom, Breakthrough Stage",
            "verificationStatus": "Official Verified",
            "sourceAsOf": AS_OF,
            "updatedAt": UPDATED_AT,
        },
    }
    for ev_id, patch in event_updates.items():
        ev = _find_by_id(dataset["events"], ev_id)
        if ev is not None:
            ev.update(patch)

    # 6. Add 8 verified Official Livestream & Innovation Policy Summit (IPS) events
    new_events: list[dict[str, Any]] = [
        {
            "id": "evt-live-ai-marketing",
            "sourceId": SRC_OFFICIAL,
            "sourceLocator": "live.ces.tech (2026-12-25)",
            "sourceAsOf": AS_OF,
            "verificationStatus": "Official Verified",
            "updatedAt": UPDATED_AT,
            "titleKo": "[공식 생중계] The AI-Powered Marketing Revolution",
            "titleEn": "The AI-Powered Marketing Revolution (Livestream)",
            "eventType": "Conference",
            "industry": "AI 마케팅 · 에이전틱 커머스",
            "startIsoPst": "2027-01-05T09:00:00-08:00",
            "endIsoPst": "2027-01-05T09:40:00-08:00",
            "timeTbd": False,
            "venueId": "venue-cspace",
            "venueName": "C Space (ARIA) / live.ces.tech",
            "room": "Livestream",
            "descriptionKo": "생성형 AI와 에이전틱 마케팅이 브랜드 탐색의 미래를 어떻게 재편하는지 논의. OpenAI(Dave Dugan)·Spotify(Katie English)·Publicis Sapient(Teresa Barreira) 참여(사회: EMARKETER Nate Elliott).",
            "descriptionEn": "From generative AI and agentic marketing to brand discovery with OpenAI, Spotify, and Publicis Sapient executives.",
            "speakerIds": [],
            "companyIds": [],
            "importance": 4,
            "conflictId": None,
            "livestreamUrl": "https://live.ces.tech/",
        },
        {
            "id": "evt-live-marketing-scorecard",
            "sourceId": SRC_OFFICIAL,
            "sourceLocator": "live.ces.tech (2026-12-25)",
            "sourceAsOf": AS_OF,
            "verificationStatus": "Official Verified",
            "updatedAt": UPDATED_AT,
            "titleKo": "[공식 생중계] The New Marketing Scorecard",
            "titleEn": "The New Marketing Scorecard (Livestream)",
            "eventType": "Conference",
            "industry": "책임 있는 AI · 데이터 신뢰",
            "startIsoPst": "2027-01-05T11:00:00-08:00",
            "endIsoPst": "2027-01-05T11:40:00-08:00",
            "timeTbd": False,
            "venueId": "venue-cspace",
            "venueName": "C Space (ARIA) / live.ces.tech",
            "room": "Livestream",
            "descriptionKo": "측정 가능한 성장과 소비자 신뢰·책임 있는 AI의 결합. Qualcomm CMO Don McGuire, Waymo CMO Suzanne Philion, Meta VP Simon Whitcombe, Mastercard EVP Nili Klenoff 참여.",
            "descriptionEn": "Connecting measurable growth with consumer trust, responsible AI, and accountability (Qualcomm, Waymo, Meta, Mastercard).",
            "speakerIds": [],
            "companyIds": ["cmp-qualcomm"],
            "importance": 4,
            "conflictId": None,
            "livestreamUrl": "https://live.ces.tech/",
        },
        {
            "id": "evt-ips-transport",
            "sourceId": SRC_OFFICIAL,
            "sourceLocator": "ces.tech/press-releases/ (2026-12-22)",
            "sourceAsOf": "2026-12-22",
            "verificationStatus": "Official Verified",
            "updatedAt": UPDATED_AT,
            "titleKo": "[IPS 정책] Transportation Leaders Summit — 美 교통부(DOT) Seval Oz 차관보",
            "titleEn": "Transportation Leaders Summit — U.S. DOT Assistant Secretary Seval Oz",
            "eventType": "Conference",
            "industry": "자율주행 · 모빌리티 정책",
            "startIsoPst": "2027-01-06T09:10:00-08:00",
            "endIsoPst": "2027-01-06T09:50:00-08:00",
            "timeTbd": False,
            "venueId": "venue-lvcc-north",
            "venueName": "LVCC North Hall",
            "room": "Innovation Policy Summit",
            "descriptionKo": "美 교통부(DOT) 연구·기술 차관보 Seval Oz가 자율주행 및 차세대 교통 인프라 정책 방향을 제시하는 공식 Innovation Policy Summit 세션.",
            "descriptionEn": "U.S. DOT Assistant Secretary for Research & Technology Seval Oz addresses autonomous mobility policy.",
            "speakerIds": [],
            "companyIds": [],
            "importance": 4,
            "conflictId": None,
        },
        {
            "id": "evt-ips-ai-workforce",
            "sourceId": SRC_OFFICIAL,
            "sourceLocator": "ces.tech/press-releases/ (2026-12-22)",
            "sourceAsOf": "2026-12-22",
            "verificationStatus": "Official Verified",
            "updatedAt": UPDATED_AT,
            "titleKo": "[IPS 정책] AI in the Workforce: Expanding Opportunity (백악관·美 노동부)",
            "titleEn": "AI in the Workforce: Expanding Opportunity (White House / DOL)",
            "eventType": "Conference",
            "industry": "AI 거버넌스 · 노동 정책",
            "startIsoPst": "2027-01-06T13:00:00-08:00",
            "endIsoPst": "2027-01-06T13:40:00-08:00",
            "timeTbd": False,
            "venueId": "venue-lvcc-north",
            "venueName": "LVCC North Hall",
            "room": "Innovation Policy Summit",
            "descriptionKo": "백악관 Super Intelligence Force 선임 정책보좌관 겸 美 노동부(DOL) CIO Taylor Stockton이 AI 전환기 인력 재교육과 일자리 확장 정책을 발표.",
            "descriptionEn": "White House Super Intelligence Force Senior Policy Advisor & DOL CIO Taylor Stockton discusses AI workforce policy.",
            "speakerIds": [],
            "companyIds": [],
            "importance": 4,
            "conflictId": None,
        },
        {
            "id": "evt-ips-fda-health",
            "sourceId": SRC_OFFICIAL,
            "sourceLocator": "ces.tech/press-releases/ (2026-12-22)",
            "sourceAsOf": "2026-12-22",
            "verificationStatus": "Official Verified",
            "updatedAt": UPDATED_AT,
            "titleKo": "[IPS 정책] AI is Rebuilding Health Care. Is Policy Ready? (美 FDA)",
            "titleEn": "AI is Rebuilding Health Care. Is Policy Ready? (U.S. FDA CDRH)",
            "eventType": "Conference",
            "industry": "디지털 헬스 · 의료기기 규제",
            "startIsoPst": "2027-01-06T15:20:00-08:00",
            "endIsoPst": "2027-01-06T16:00:00-08:00",
            "timeTbd": False,
            "venueId": "venue-lvcc-north",
            "venueName": "LVCC North Hall",
            "room": "Innovation Policy Summit",
            "descriptionKo": "美 FDA 의료기기·방사선보건센터(CDRH) 국장 Dr. Michelle Tarver가 AI 기반 디지털 헬스케어·의료기기 인허가 규제 준비도를 진단.",
            "descriptionEn": "FDA CDRH Director Dr. Michelle Tarver examines AI healthcare regulatory readiness.",
            "speakerIds": [],
            "companyIds": [],
            "importance": 4,
            "conflictId": None,
        },
        {
            "id": "evt-ips-american-innovation",
            "sourceId": SRC_OFFICIAL,
            "sourceLocator": "ces.tech/press-releases/ (2026-12-22)",
            "sourceAsOf": "2026-12-22",
            "verificationStatus": "Official Verified",
            "updatedAt": UPDATED_AT,
            "titleKo": "[IPS 정책] Government Leaders on the Future of American Innovation",
            "titleEn": "Government Leaders on the Future of American Innovation",
            "eventType": "Conference",
            "industry": "혁신 정책 · 산업 전략",
            "startIsoPst": "2027-01-07T14:00:00-08:00",
            "endIsoPst": "2027-01-07T14:40:00-08:00",
            "timeTbd": False,
            "venueId": "venue-lvcc-west",
            "venueName": "LVCC West Hall",
            "room": "Great Minds Stage",
            "descriptionKo": "네바다 주지사 당선인 Aaron Ford 등 150+ 연방·주·글로벌 정부 리더가 AI·양자·에너지·사이버보안·무역 정책의 미래를 논의.",
            "descriptionEn": "Nevada Governor-elect Aaron Ford joins policymakers on the future of American technology innovation.",
            "speakerIds": [],
            "companyIds": [],
            "importance": 4,
            "conflictId": None,
        },
        {
            "id": "evt-ips-fair-use",
            "sourceId": SRC_OFFICIAL,
            "sourceLocator": "ces.tech/press-releases/ (2026-12-22)",
            "sourceAsOf": "2026-12-22",
            "verificationStatus": "Official Verified",
            "updatedAt": UPDATED_AT,
            "titleKo": "[IPS 정책] Fair Use and the Future of AI Innovation (Darrell Issa 의원)",
            "titleEn": "Fair Use and the Future of AI Innovation (Rep. Darrell Issa)",
            "eventType": "Conference",
            "industry": "AI 저작권 · IP 정책",
            "startIsoPst": "2027-01-08T13:00:00-08:00",
            "endIsoPst": "2027-01-08T13:40:00-08:00",
            "timeTbd": False,
            "venueId": "venue-lvcc-north",
            "venueName": "LVCC North Hall",
            "room": "Innovation Policy Summit",
            "descriptionKo": "캘리포니아 Darrell Issa 연방 하원의원이 AI 학습 데이터의 공정이용(Fair Use) 법제화와 콘텐츠 IP 보상 체계의 균형을 논의.",
            "descriptionEn": "Rep. Darrell Issa examines fair use and copyright frameworks shaping AI innovation.",
            "speakerIds": [],
            "companyIds": [],
            "importance": 4,
            "conflictId": None,
        },
        {
            "id": "evt-ips-superintelligence",
            "sourceId": SRC_OFFICIAL,
            "sourceLocator": "ces.tech/press-releases/ (2026-12-22)",
            "sourceAsOf": "2026-12-22",
            "verificationStatus": "Official Verified",
            "updatedAt": UPDATED_AT,
            "titleKo": "[IPS 정책] The Global Race to Lead in Super Intelligence (美 NTIA)",
            "titleEn": "The Global Race to Lead in Super Intelligence (U.S. NTIA)",
            "eventType": "Conference",
            "industry": "초지능 · 글로벌 AI 패권",
            "startIsoPst": "2027-01-08T16:10:00-08:00",
            "endIsoPst": "2027-01-08T16:50:00-08:00",
            "timeTbd": False,
            "venueId": "venue-lvcc-north",
            "venueName": "LVCC North Hall",
            "room": "Innovation Policy Summit",
            "descriptionKo": "美 상무부 통신정보관리청(NTIA) 부청장 Tricia Paoletta가 초지능(Super Intelligence) 글로벌 주도권 경쟁 및 표준·인프라 전략을 제시.",
            "descriptionEn": "NTIA Deputy Administrator Tricia Paoletta explores the global race for leadership in super intelligence.",
            "speakerIds": [],
            "companyIds": [],
            "importance": 5,
            "conflictId": None,
        },
    ]
    for ev in new_events:
        _upsert_by_id(dataset["events"], ev)

    dataset["events"].sort(key=lambda e: e.get("startIsoPst", ""))

    # 7. Enrich South Hall 3 venue with Dec 1–2 CTA announcement
    south = _find_by_id(dataset["venues"], "venue-lvcc-south")
    if south is not None:
        note_ko = " [12/1–2 CTA 공식] 50,000 sq.ft. 로보틱스·핵심부품 전용관 신설(Agility·DEEP Robotics·Haply·Neura·Sharpa), 120,000 sq.ft. 엔터프라이즈 AI 연계 및 CTA Robotics & Physical AI Working Group 출범."
        note_en = " [CTA Dec 1–2] Debuts a 50,000 sq.ft. dedicated robotics & components space alongside 120,000 sq.ft. of enterprise AI and CTA's Robotics & Physical AI Working Group."
        if "50,000 sq.ft." not in south["ces2027ChangesKo"]:
            south["ces2027ChangesKo"] = south["ces2027ChangesKo"] + note_ko
            south["ces2027ChangesEn"] = south["ces2027ChangesEn"] + note_en
        south["sourceAsOf"] = AS_OF
        south["updatedAt"] = UPDATED_AT
        south["verificationStatus"] = "Official Verified"

    # 8. Add 4 verified Dec 19–24 Official Spotlight Honoree companies/products/awards (Honoree ONLY — keep Best == 38!)
    spotlight_entries = [
        {
            "company": {
                "id": "cmp-denver-life-sciences",
                "sourceId": SRC_OFFICIAL,
                "sourceLocator": "ces.tech/articles/ (2026-12-24)",
                "sourceAsOf": "2026-12-24",
                "verificationStatus": "Official Verified",
                "updatedAt": UPDATED_AT,
                "nameKo": "덴버 라이프 사이언스",
                "nameEn": "Denver Life Sciences",
                "aliases": ["Denver Life Sciences", "Aqoir"],
                "country": "미국",
                "countryCode": "US",
                "industry": "디지털 헬스 · 스포츠 테크",
                "companySize": "Startup",
                "isStartup": True,
                "isAwardWinner": True,
                "isBestOfInnovation": False,
                "isKoreaPavilion": False,
                "supportingOrgId": None,
                "supportingOrgName": None,
                "overviewKo": "손가락 터치 광학 센서와 머신러닝으로 생리학적 수분 상태를 직접 측정하는 스마트 보틀 'Aqoir'로 CES 2027 스포츠·피트니스 혁신상(Honoree) 수상.",
                "overviewEn": "Developer of Aqoir, a smart water bottle measuring physiological hydration via finger-touch optical sensors and ML (Sports & Fitness Honoree).",
                "participationPurposeKo": "CES 2027 공식 Spotlight 혁신상(Sports & Fitness) 전시.",
                "coreTechnologies": ["광학 생체센서", "머신러닝 수분 분석", "웨어러블 헬스"],
                "ctaPillars": ["Transformation"],
                "kpmgKeywords": ["헬스케어"],
                "enterpriseAngles": ["Vertical AI"],
                "pavilionTrack": None,
                "venueIds": ["venue-venetian"],
                "boothNumbers": [],
                "website": "https://www.ces.tech/articles/2027-ces-innovation-award-honorees-in-sports-and-fitness/",
                "similarCompanyIds": [],
                "collaborationAngles": ["스포츠·웰니스 생체데이터 SaaS 연동"],
                "reportedAwardTotal": 1,
                "reportedBestTotal": 0,
            },
            "product": {
                "id": "prod-aqoir",
                "sourceId": SRC_OFFICIAL,
                "sourceLocator": "ces.tech/articles/ (2026-12-24)",
                "sourceAsOf": "2026-12-24",
                "verificationStatus": "Official Verified",
                "updatedAt": UPDATED_AT,
                "name": "Aqoir",
                "nameKo": "Aqoir 스마트 수분 측정 보틀",
                "companyId": "cmp-denver-life-sciences",
                "companyName": "덴버 라이프 사이언스",
                "categoryKo": "스포츠 및 피트니스",
                "categoryEn": "Sports & Fitness",
                "summaryKo": "섭취량 추정 대신 손가락 터치 광학 센서와 ML로 실제 생리학적 수분 상태를 정밀 측정하는 지능형 워터보틀(공식 12/24 Spotlight Honoree).",
                "summaryEn": "Intelligent water bottle measuring real physiological hydration levels through optical sensors and ML via finger touch.",
                "keyFeatures": ["손가락 터치 광학 센서", "머신러닝 생리신호 분석", "실시간 수분 상태 평가"],
                "awardTier": "Honoree",
                "awardCategories": ["Sports & Fitness"],
                "ctaPillar": "Transformation",
                "kpmgKeywords": ["헬스케어"],
                "enterpriseAngles": ["Vertical AI"],
                "preReleaseNote": "ces.tech 공식 2026-12-24 Innovation Awards Spotlight 기사 기준.",
                "enterpriseProfile": None,
            },
            "award": {
                "id": "awd-aqoir",
                "sourceId": SRC_OFFICIAL,
                "sourceLocator": "ces.tech/articles/ (2026-12-24)",
                "sourceAsOf": "2026-12-24",
                "verificationStatus": "Official Verified",
                "updatedAt": UPDATED_AT,
                "productId": "prod-aqoir",
                "companyId": "cmp-denver-life-sciences",
                "productName": "Aqoir",
                "companyName": "덴버 라이프 사이언스",
                "country": "미국",
                "tier": "Honoree",
                "categoryEn": "Sports & Fitness",
                "categoryKo": "스포츠 및 피트니스",
                "announcedWave": "2026-11-09",
                "kotraSupported": False,
                "boothNumber": None,
                "supportingOrgName": None,
                "summaryKo": "광학 센서·머신러닝 기반 생리학적 수분 상태 직접 측정 스마트 워터보틀(12/24 공식 Spotlight).",
            },
        },
        {
            "company": {
                "id": "cmp-pongbot",
                "sourceId": SRC_OFFICIAL,
                "sourceLocator": "ces.tech/articles/ (2026-12-24)",
                "sourceAsOf": "2026-12-24",
                "verificationStatus": "Official Verified",
                "updatedAt": UPDATED_AT,
                "nameKo": "퐁봇",
                "nameEn": "Pongbot",
                "aliases": ["Pongbot", "Pongbot Aura"],
                "country": "글로벌",
                "countryCode": "GL",
                "industry": "스포츠 로보틱스 · 피지컬 AI",
                "companySize": "SME",
                "isStartup": False,
                "isAwardWinner": True,
                "isBestOfInnovation": False,
                "isKoreaPavilion": False,
                "supportingOrgId": None,
                "supportingOrgName": None,
                "overviewKo": "테니스·피클볼·파델 플레이어용 초경량 AI 코칭 로봇 'Pongbot Aura'로 CES 2027 스포츠·피트니스 혁신상(Honoree) 수상.",
                "overviewEn": "Sports robotics maker of Pongbot Aura, an ultra-lightweight AI coaching robot for tennis, pickleball, and padel.",
                "participationPurposeKo": "CES 2027 공식 Spotlight 혁신상(Sports & Fitness) 전시.",
                "coreTechnologies": ["실시간 자세 분석 AI", "음성 가이드 코칭", "스포츠 로보틱스"],
                "ctaPillars": ["Transformation"],
                "kpmgKeywords": ["피지컬 AI"],
                "enterpriseAngles": ["Physical AI"],
                "pavilionTrack": None,
                "venueIds": ["venue-lvcc-south"],
                "boothNumbers": [],
                "website": "https://www.ces.tech/articles/2027-ces-innovation-award-honorees-in-sports-and-fitness/",
                "similarCompanyIds": [],
                "collaborationAngles": ["스포츠 아카데미·리조트 B2B 코칭 자동화"],
                "reportedAwardTotal": 1,
                "reportedBestTotal": 0,
            },
            "product": {
                "id": "prod-pongbot-aura",
                "sourceId": SRC_OFFICIAL,
                "sourceLocator": "ces.tech/articles/ (2026-12-24)",
                "sourceAsOf": "2026-12-24",
                "verificationStatus": "Official Verified",
                "updatedAt": UPDATED_AT,
                "name": "Pongbot Aura",
                "nameKo": "Pongbot Aura AI 코칭 로봇",
                "companyId": "cmp-pongbot",
                "companyName": "퐁봇",
                "categoryKo": "스포츠 및 피트니스",
                "categoryEn": "Sports & Fitness",
                "summaryKo": "실시간 기술 분석과 맞춤형 훈련 프로그램, 음성 가이드 코칭·모의 매치 시나리오를 제공하는 초경량 AI 라켓 스포츠 코칭 로봇.",
                "summaryEn": "Ultra-lightweight AI coaching robot with real-time technique analysis, voice tips, and simulated match scenarios.",
                "keyFeatures": ["실시간 스윙·기술 분석", "음성 가이드 코칭", "테니스·피클볼·파델 겸용"],
                "awardTier": "Honoree",
                "awardCategories": ["Sports & Fitness"],
                "ctaPillar": "Transformation",
                "kpmgKeywords": ["피지컬 AI"],
                "enterpriseAngles": ["Physical AI"],
                "preReleaseNote": "ces.tech 공식 2026-12-24 Innovation Awards Spotlight 기사 기준.",
                "enterpriseProfile": None,
            },
            "award": {
                "id": "awd-pongbot-aura",
                "sourceId": SRC_OFFICIAL,
                "sourceLocator": "ces.tech/articles/ (2026-12-24)",
                "sourceAsOf": "2026-12-24",
                "verificationStatus": "Official Verified",
                "updatedAt": UPDATED_AT,
                "productId": "prod-pongbot-aura",
                "companyId": "cmp-pongbot",
                "productName": "Pongbot Aura",
                "companyName": "퐁봇",
                "country": "글로벌",
                "tier": "Honoree",
                "categoryEn": "Sports & Fitness",
                "categoryKo": "스포츠 및 피트니스",
                "announcedWave": "2026-11-09",
                "kotraSupported": False,
                "boothNumber": None,
                "supportingOrgName": None,
                "summaryKo": "테니스·피클볼·파델 실시간 기술 분석 및 음성 코칭 초경량 AI 로봇(12/24 공식 Spotlight).",
            },
        },
        {
            "company": {
                "id": "cmp-daive",
                "sourceId": SRC_OFFICIAL,
                "sourceLocator": "ces.tech/articles/ (2026-12-24)",
                "sourceAsOf": "2026-12-24",
                "verificationStatus": "Official Verified",
                "updatedAt": UPDATED_AT,
                "nameKo": "다이브 테크놀로지",
                "nameEn": "Daive Technology PTE. LTD.",
                "aliases": ["DAIVE", "DAÏVE HUD", "Daive Technology"],
                "country": "싱가포르",
                "countryCode": "SG",
                "industry": "XR · 수중 웨어러블",
                "companySize": "Startup",
                "isStartup": True,
                "isAwardWinner": True,
                "isBestOfInnovation": False,
                "isKoreaPavilion": False,
                "supportingOrgId": None,
                "supportingOrgName": None,
                "overviewKo": "기존 다이빙 마스크에 탈착해 수심·시간·탱크 압력·안전 경고를 시야에 직접 투사하는 수중 풀컬러 클립온 HUD 'DAÏVE HUD' 개발사.",
                "overviewEn": "Maker of DAÏVE HUD, a clip-on full-color underwater heads-up display for compatible dive masks.",
                "participationPurposeKo": "CES 2027 공식 Spotlight 혁신상(Sports & Fitness) 전시.",
                "coreTechnologies": ["수중 광학 HUD", "실시간 다이빙 안전 텔레메트리", "웨어러블 디스플레이"],
                "ctaPillars": ["Exploration"],
                "kpmgKeywords": ["디지털 헬스"],
                "enterpriseAngles": ["Physical AI"],
                "pavilionTrack": None,
                "venueIds": ["venue-venetian"],
                "boothNumbers": [],
                "website": "https://www.ces.tech/articles/2027-ces-innovation-award-honorees-in-sports-and-fitness/",
                "similarCompanyIds": [],
                "collaborationAngles": ["해양·산업 잠수 안전 모니터링 장비 연계"],
                "reportedAwardTotal": 1,
                "reportedBestTotal": 0,
            },
            "product": {
                "id": "prod-daive-hud",
                "sourceId": SRC_OFFICIAL,
                "sourceLocator": "ces.tech/articles/ (2026-12-24)",
                "sourceAsOf": "2026-12-24",
                "verificationStatus": "Official Verified",
                "updatedAt": UPDATED_AT,
                "name": "DAÏVE HUD",
                "nameKo": "DAÏVE 수중 풀컬러 HUD",
                "companyId": "cmp-daive",
                "companyName": "다이브 테크놀로지",
                "categoryKo": "스포츠 및 피트니스",
                "categoryEn": "Sports & Fitness",
                "summaryKo": "호환 다이빙 마스크에 클립온 부착해 수심·다이빙 시간·탱크 압력·수온·안전 경고를 시야 내 풀컬러로 표시하는 스마트 다이빙 HUD.",
                "summaryEn": "Clip-on underwater full-color HUD displaying depth, dive time, tank pressure, temperature, and safety alerts.",
                "keyFeatures": ["클립온 마스크 호환", "풀컬러 시야 투사", "실시간 탱크 압력·수온 안전 경고"],
                "awardTier": "Honoree",
                "awardCategories": ["Sports & Fitness"],
                "ctaPillar": "Exploration",
                "kpmgKeywords": ["디지털 헬스"],
                "enterpriseAngles": ["Physical AI"],
                "preReleaseNote": "ces.tech 공식 2026-12-24 Innovation Awards Spotlight 기사 기준.",
                "enterpriseProfile": None,
            },
            "award": {
                "id": "awd-daive-hud",
                "sourceId": SRC_OFFICIAL,
                "sourceLocator": "ces.tech/articles/ (2026-12-24)",
                "sourceAsOf": "2026-12-24",
                "verificationStatus": "Official Verified",
                "updatedAt": UPDATED_AT,
                "productId": "prod-daive-hud",
                "companyId": "cmp-daive",
                "productName": "DAÏVE HUD",
                "companyName": "다이브 테크놀로지",
                "country": "싱가포르",
                "tier": "Honoree",
                "categoryEn": "Sports & Fitness",
                "categoryKo": "스포츠 및 피트니스",
                "announcedWave": "2026-11-09",
                "kotraSupported": False,
                "boothNumber": None,
                "supportingOrgName": None,
                "summaryKo": "다이빙 마스크 클립온 수중 풀컬러 텔레메트리·안전 경고 HUD(12/24 공식 Spotlight).",
            },
        },
        {
            "company": {
                "id": "cmp-thousandshores",
                "sourceId": SRC_OFFICIAL,
                "sourceLocator": "ces.tech/articles/ & topics/sports/ (2026-12-24)",
                "sourceAsOf": "2026-12-24",
                "verificationStatus": "Official Verified",
                "updatedAt": UPDATED_AT,
                "nameKo": "사우전드쇼어스 (FitTransformer)",
                "nameEn": "Thousandshores Inc.",
                "aliases": ["Thousandshores", "FitTransformer", "FitTransformer Pivot"],
                "country": "글로벌",
                "countryCode": "GL",
                "industry": "스마트 피트니스 · 모듈러 하드웨어",
                "companySize": "Mid-Market",
                "isStartup": False,
                "isAwardWinner": True,
                "isBestOfInnovation": False,
                "isKoreaPavilion": False,
                "supportingOrgId": None,
                "supportingOrgName": None,
                "overviewKo": "탈부착형 CoreModule™ 스마트 모터 하나로 업라이트 바이크·리컴번트 바이크·일립티컬 3종으로 전환하는 모듈러 홈 피트니스 'FitTransformer Pivot' 개발사(Sportneer·Tribit·Ohuhu 브랜드 그룹).",
                "overviewEn": "Maker of FitTransformer Pivot Modular Home Gym Machine powered by a detachable CoreModule™ smart motor (2027 Sports & Fitness Honoree).",
                "participationPurposeKo": "CES 2027 공식 Spotlight 혁신상(Sports & Fitness) 전시.",
                "coreTechnologies": ["모듈러 CoreModule™ 스마트 모터", "3-in-1 어댑티브 카디오", "커넥티드 홈 피트니스"],
                "ctaPillars": ["Transformation"],
                "kpmgKeywords": ["헬스케어"],
                "enterpriseAngles": ["Physical AI"],
                "pavilionTrack": None,
                "venueIds": ["venue-venetian"],
                "boothNumbers": [],
                "website": "https://www.ces.tech/ces-innovation-awards/2027/fittransformer-pivot-modular-home-gym-machine/",
                "similarCompanyIds": [],
                "collaborationAngles": ["B2B 호텔·피트니스 센터 공간절약형 모듈러 장비 공급"],
                "reportedAwardTotal": 1,
                "reportedBestTotal": 0,
            },
            "product": {
                "id": "prod-fittransformer-pivot",
                "sourceId": SRC_OFFICIAL,
                "sourceLocator": "ces.tech/articles/ (2026-12-24)",
                "sourceAsOf": "2026-12-24",
                "verificationStatus": "Official Verified",
                "updatedAt": UPDATED_AT,
                "name": "FitTransformer Pivot Modular Home Gym Machine",
                "nameKo": "FitTransformer Pivot 3-in-1 모듈러 홈 짐",
                "companyId": "cmp-thousandshores",
                "companyName": "사우전드쇼어스 (FitTransformer)",
                "categoryKo": "스포츠 및 피트니스",
                "categoryEn": "Sports & Fitness",
                "summaryKo": "탈부착형 CoreModule™ 스마트 모터와 교체형 프레임으로 업라이트·리컴번트 바이크 및 일립티컬 3종 운동을 단일 스테이션으로 통합(12/24 공식 Spotlight Honoree).",
                "summaryEn": "3-in-1 modular cardio station transforming between upright bike, recumbent bike, and elliptical via a detachable CoreModule™ smart motor.",
                "keyFeatures": ["탈부착 CoreModule™ 스마트 모터", "3-in-1 유산소 모듈 전환", "공간 절약형 홈 피트니스"],
                "awardTier": "Honoree",
                "awardCategories": ["Sports & Fitness"],
                "ctaPillar": "Transformation",
                "kpmgKeywords": ["헬스케어"],
                "enterpriseAngles": ["Physical AI"],
                "preReleaseNote": "ces.tech 공식 2026-12-24 Innovation Awards Spotlight 기사 기준.",
                "enterpriseProfile": None,
            },
            "award": {
                "id": "awd-fittransformer-pivot",
                "sourceId": SRC_OFFICIAL,
                "sourceLocator": "ces.tech/articles/ (2026-12-24)",
                "sourceAsOf": "2026-12-24",
                "verificationStatus": "Official Verified",
                "updatedAt": UPDATED_AT,
                "productId": "prod-fittransformer-pivot",
                "companyId": "cmp-thousandshores",
                "productName": "FitTransformer Pivot Modular Home Gym Machine",
                "companyName": "사우전드쇼어스 (FitTransformer)",
                "country": "글로벌",
                "tier": "Honoree",
                "categoryEn": "Sports & Fitness",
                "categoryKo": "스포츠 및 피트니스",
                "announcedWave": "2026-11-09",
                "kotraSupported": False,
                "boothNumber": None,
                "supportingOrgName": None,
                "summaryKo": "탈부착형 CoreModule™ 기반 3-in-1 모듈러 홈 피트니스 스테이션(12/24 공식 Spotlight).",
            },
        },
    ]
    for item in spotlight_entries:
        _upsert_by_id(dataset["companies"], item["company"])
        _upsert_by_id(dataset["products"], item["product"])
        _upsert_by_id(dataset["awards"], item["award"])

    # 8b. Non-destructively enrich existing cmp-anker (already Best of Innovation in KPMG S24!)
    cmp_anker = _find_by_id(dataset["companies"], "cmp-anker")
    if cmp_anker is not None:
        if not cmp_anker.get("website"):
            cmp_anker["website"] = "https://www.ces.tech/articles/a-new-era-of-intelligent-audio-2027-ces-innovation-award-honorees/"
        if "12/19 공식" not in cmp_anker["overviewKo"]:
            cmp_anker["overviewKo"] += " [12/19 공식 ces.tech Spotlight] 지능형 오디오 혁신상 기사에서 Liberty 5 Pro Max·Sleep Earbuds 4 Pro 재조명."
        cmp_anker["verificationStatus"] = "Official Verified"
        cmp_anker["updatedAt"] = UPDATED_AT

    # 9. Enrich LG Electronics & Hyundai Mobis with Dec 20 Korean Physical AI press updates
    cmp_lg = _find_by_id(dataset["companies"], "cmp-lg")
    if cmp_lg is not None and "테네시" not in cmp_lg["overviewKo"]:
        cmp_lg["overviewKo"] += " [12/20 보도] 이족보행 CLOiD는 美 테네시 세탁기 공장에서 산업용 PoC를 진행 중이며 2030년 자율공장 전환을 추진(LG이노텍도 로봇핸드·비전센싱 등 피지컬 AI 약 40종 전시)."
        cmp_lg["updatedAt"] = UPDATED_AT

    cmp_mobis = _find_by_id(dataset["companies"], "cmp-mobis")
    if cmp_mobis is not None and "액추에이터" not in cmp_mobis["overviewKo"]:
        cmp_mobis["overviewKo"] += " [12/20 보도] 로봇 관절용 액추에이터 및 물체 파지용 핸드 그리퍼 프로토타입 공개 예정."
        cmp_mobis["updatedAt"] = UPDATED_AT

    # 10. Upsert 6 rich grounded RAG chunks for Dec 25 official intelligence
    new_chunks: list[dict[str, Any]] = [
        {
            "id": "web-ces-official-20261225-stellantis-keynotes",
            "sourceId": SRC_OFFICIAL,
            "publisher": "CTA / ces.tech",
            "locator": "ces.tech/attend/keynotes/ & Just Auto (2026-12-22~25)",
            "asOf": AS_OF,
            "section": "Official Keynotes & Resolution",
            "title": "Stellantis CES 2027 참가 철회·기조연설 취소 확정(12/22) 및 공식 기조연설 최종 시간표",
            "keywords": ["Stellantis", "스텔란티스", "철회", "취소", "Warner Music", "워너뮤직", "Waymo", "WPP", "Lenovo", "Take-Two", "기조연설", "Keynote"],
            "summary": "Stellantis는 비용 절감 및 현금흐름 방어(FaSTLAne 2030)로 2026-12-21~22 CES 2027 불참과 안토니오 필로사 CEO 기조연설 취소를 공식 확정. 이에 따라 1/6 오전 8:30–10:00 AM PST Palazzo Ballroom 무대는 CTA State of the Industry(Kinsey Fabrizio·Gary Shapiro) + 워너뮤직그룹(Robert Kyncl CEO) 합동으로 최종 확정되어 4자 상충이 해소됨.",
            "searchText": "Stellantis 스텔란티스 withdrawal pulled out cancelled CES 2027 Dec 22 2026 Antonio Filosa FaSTLAne 2030 cash preservation cost cuts. Official ces.tech/attend/keynotes/ confirmed: Waymo Tekedra Mawakana Jan 5 6:30-7:45 PM PST Venetian Level 5 Palazzo Ballroom. CTA State of Industry + Warner Music Group 워너뮤직그룹 Robert Kyncl Jan 6 8:30-10:00 AM PST Venetian Level 5 Palazzo Ballroom. Qualcomm Cristiano Amon CES Foundry Jan 6 10:40-11:05 AM PST Fontainebleau Level 4 Azure Ballroom. WPP Cindy Rose Jan 6 11:00-11:40 AM PST ARIA Level 2 Mariposa 5. Lenovo Tech World Yuanqing Yang Jan 6 5:00-6:30 PM PST Sphere. Take-Two Interactive Strauss Zelnick Geoff Keighley Jan 7 10:00-10:40 AM PST ARIA Level 2 Mariposa 5. Agility Robotics Peggy Johnson Jan 7 LIT Dinner.",
        },
        {
            "id": "web-ces-official-20261225-policy-ips",
            "sourceId": SRC_OFFICIAL,
            "publisher": "CTA / ces.tech",
            "locator": "ces.tech/press-releases/ (2026-12-15, 2026-12-22)",
            "asOf": "2026-12-22",
            "section": "Innovation Policy Summit (IPS)",
            "title": "CES 2027 Innovation Policy Summit — 美·글로벌 정부 리더 150+명 및 AI 규제 세션",
            "keywords": ["정책", "IPS", "Innovation Policy Summit", "FDA", "DOT", "NTIA", "백악관", "Fair Use", "Super Intelligence", "규제"],
            "summary": "150명 이상의 연방·주·글로벌 정부 리더가 참여. Seval Oz(DOT, 1/6 9:10 AM), Taylor Stockton(백악관/DOL, 1/6 1:00 PM AI Workforce), Dr. Michelle Tarver(FDA CDRH, 1/6 3:20 PM AI Health Care Policy), Aaron Ford(네바다 주지사 당선인, 1/7 2:00 PM), Darrell Issa 의원(1/8 1:00 PM Fair Use & AI), Tricia Paoletta(NTIA, 1/8 4:10 PM Super Intelligence).",
            "searchText": "CES 2027 Innovation Policy Summit IPS Dec 15 Dec 22 2026 press release. More than 150 international federal state local government leaders. Nevada Governor-elect Aaron Ford Jan 7 2pm PST West Hall Great Minds Stage. Rep Darrell Issa Fair Use and the Future of AI Innovation Jan 8 1pm North Hall. Seval Oz US DOT Transportation Leaders Summit Jan 6 9:10am North Hall. Tricia Paoletta NTIA The Global Race to Lead in Super Intelligence Jan 8 4:10pm North Hall. Dr Michelle Tarver FDA CDRH AI is Rebuilding Health Care Jan 6 3:20pm North Hall. Taylor Stockton White House Super Intelligence Force DOL Jan 6 1pm North Hall. Joel Gardner State Dept, Amy Gleason CMS, Kelly Cronin HHS, Todd Haim NIA.",
        },
        {
            "id": "web-ces-official-20261225-robotics-south-hall",
            "sourceId": SRC_OFFICIAL,
            "publisher": "CTA / ces.tech",
            "locator": "ces.tech/press-releases/ & cta.tech (2026-12-01, 2026-12-02)",
            "asOf": "2026-12-02",
            "section": "Robotics & Physical AI Expansion",
            "title": "South Hall 3 50,000 ft² 로보틱스·핵심부품 전용관 신설 및 CTA 워킹그룹 출범",
            "keywords": ["South Hall 3", "로보틱스", "50,000", "피지컬 AI", "Agility", "Digit", "DEEP Robotics", "Neura Robotics", "Haply", "Sharpa"],
            "summary": "CTA는 South Hall 3에 50,000 sq.ft. 규모의 로보틱스 및 부품 전용관을 신설(전시장 전반 120,000 sq.ft. 엔터프라이즈 AI 연계)하고, Agility·DEEP Robotics·Haply Robotics·Neura Robotics·Sharpa 등 참여를 발표. 12/2에는 CTA Robotics and Physical AI Working Group을 공식 발족.",
            "searchText": "Agility CEO Peggy Johnson Leaders in Technology Dinner LIT Jan 7 2027 CNBC Julia Boorstin Digit humanoid North Hall. South Hall 3 debuts new 50000 sq ft dedicated space for robotics and components with 120000 sq ft of enterprise AI space. Exhibitors Agility DEEP Robotics Haply Robotics Neura Robotics Sharpa. CTA Launches New Robotics and Physical AI Working Group Dec 2 2026.",
        },
        {
            "id": "web-ces-official-20261225-livestream",
            "sourceId": SRC_OFFICIAL,
            "publisher": "CTA / live.ces.tech",
            "locator": "live.ces.tech (2026-12-25)",
            "asOf": AS_OF,
            "section": "Official Livestream Schedule",
            "title": "CES 2027 공식 라이브스트림 일정 (live.ces.tech, 1/5–1/8 PST)",
            "keywords": ["라이브스트림", "생중계", "live.ces.tech", "OpenAI", "Spotify", "Meta", "Mastercard", "Qualcomm", "Waymo", "VOD"],
            "summary": "live.ces.tech에서 1/5(09:00–19:15), 1/6(08:30–18:30), 1/7(09:00–16:40), 1/8(09:00–16:40) PST 생중계 및 일별 VOD 제공. OpenAI(Dave Dugan)·Spotify(Katie English) AI 마케팅 세션(1/5 9:00 AM), Qualcomm·Waymo·Meta·Mastercard 마케팅 스코어카드(1/5 11:00 AM), Waymo·WMG·Lenovo 기조연설 포함.",
            "searchText": "live.ces.tech CES 2027 livestream schedule PST Jan 5 9am-7:15pm Jan 6 8:30am-6:30pm Jan 7 9am-4:40pm Jan 8 9am-4:40pm. The AI-Powered Marketing Revolution OpenAI Dave Dugan Spotify Katie English Publicis Sapient Teresa Barreira. The New Marketing Scorecard Qualcomm Don McGuire Waymo Suzanne Philion Meta Simon Whitcombe Mastercard Nili Klenoff. Waymo Keynote live.",
        },
        {
            "id": "web-ces-official-20261225-honorees-dec",
            "sourceId": SRC_OFFICIAL,
            "publisher": "CTA / ces.tech",
            "locator": "ces.tech/articles/ (2026-12-19, 2026-12-24)",
            "asOf": "2026-12-24",
            "section": "Innovation Awards Spotlight Honorees",
            "title": "12/19–12/24 공식 Spotlight 혁신상: Aqoir·Pongbot Aura·DAÏVE HUD·Anker Liberty 5 Pro Max",
            "keywords": ["Aqoir", "Pongbot Aura", "DAÏVE HUD", "Anker", "Liberty 5 Pro Max", "Sports & Fitness", "Audio", "Honoree"],
            "summary": "ces.tech 공식 기사 기준 스포츠·피트니스 혁신상(12/24)에 Aqoir(광학 수분 측정 보틀), Pongbot Aura(AI 테니스·피클볼 코칭 로봇), DAÏVE HUD(수중 풀컬러 다이빙 HUD), FitTransformer Pivot 선정. 지능형 오디오(12/19)에 Anker Liberty 5 Pro Max·Sleep Earbuds 4 Pro 선정.",
            "searchText": "CES 2027 Innovation Award Honorees Sports and Fitness Dec 24 2026 Aqoir Denver Life Sciences hydration optical sensors Pongbot Aura AI tennis pickleball padel coaching robot FitTransformer Pivot DAIVE HUD clip-on dive mask underwater full-color display. Intelligent Audio Dec 19 2026 Anker Liberty 5 Pro Max IKONIO speaker Sleep Earbuds 4 Pro.",
        },
        {
            "id": "web-ces-official-20261225-korea-physical-ai",
            "sourceId": SRC_OFFICIAL,
            "publisher": "Edaily / Press Cross-Check",
            "locator": "Edaily (2026-12-20)",
            "asOf": "2026-12-20",
            "section": "Korea Physical AI Updates",
            "title": "한국 피지컬 AI 최신 동향: LG CLOiD 테네시 공장 PoC · LG이노텍 40종 · 현대모비스 그리퍼",
            "keywords": ["LG전자", "CLOiD", "LG이노텍", "현대모비스", "피지컬 AI", "로봇핸드", "액추에이터", "그리퍼", "테네시"],
            "summary": "LG전자는 바퀴형에서 이족보행 휴머노이드로 진화한 CLOiD를 美 테네시 세탁기 공장에서 PoC 중이며 2030년 자율공장 전환을 추진. LG이노텍은 비전센싱·지능형 로봇핸드 등 피지컬 AI 약 40종 공개, 현대모비스는 로봇 관절용 액추에이터·핸드 그리퍼 프로토타입 전시.",
            "searchText": "LG Electronics CLOiD bipedal humanoid Tennessee washing machine factory PoC Zero Labor Home autonomous factories 2030. LG Innotek 40 physical AI products vision sensing intelligent robotic hand. Hyundai Mobis robotic joint actuators hand grippers CES 2027.",
        },
    ]
    for ch in new_chunks:
        _upsert_by_id(rag_chunks, ch)

    # 10.5. Idempotent dataset cross-reference repair & short PwC RAG chunk enrichment
    _repair_dataset_and_rag(dataset, rag_chunks)

    # 11. Recalculate extractionStats strictly from live dataset arrays
    stats = dataset["extractionStats"]
    best_count = sum(1 for a in dataset["awards"] if a["tier"] == "Best of Innovation")
    honoree_count = sum(1 for a in dataset["awards"] if a["tier"] == "Honoree")
    stats["officialWebSourcesVerified"] = 12
    stats["deduplicatedCompanies"] = len(dataset["companies"])
    stats["rawCompanyMentions"] = len(dataset["companies"]) + int(stats.get("duplicatesMerged", 42))
    stats["confirmedBestOfInnovationProducts"] = best_count
    stats["confirmedHonoreeProducts"] = honoree_count
    stats["confirmedBoothMappings"] = len(dataset["booths"])
    stats["conflictsDetected"] = len(dataset["dataConflicts"])


def _repair_dataset_and_rag(dataset: dict[str, Any], rag_chunks: list[dict[str, Any]]) -> None:
    company_ids = {c["id"] for c in dataset["companies"]}

    # 1) Fix dangling similarCompanyIds (cmp-neubreze -> cmp-tombot replaced with cmp-gasian)
    for c in dataset["companies"]:
        sims = c.get("similarCompanyIds") or []
        cleaned: list[str] = []
        for sid in sims:
            candidate = sid
            if c.get("id") == "cmp-neubreze" and sid == "cmp-tombot" and "cmp-gasian" in company_ids:
                candidate = "cmp-gasian"
            if candidate in company_ids and candidate != c.get("id") and candidate not in cleaned:
                cleaned.append(candidate)
        c["similarCompanyIds"] = cleaned

    # 2) Sync company.boothNumbers with dataset["booths"] (normalize 'CES Foundry ' prefix & append missing)
    booths_by_company: dict[str, list[str]] = {}
    for b in dataset["booths"]:
        cid = b.get("companyId")
        bnum = b.get("boothNumber")
        if cid and bnum:
            booths_by_company.setdefault(cid, [])
            if bnum not in booths_by_company[cid]:
                booths_by_company[cid].append(bnum)

    for c in dataset["companies"]:
        cid = c["id"]
        canonical_booths = booths_by_company.get(cid, [])
        canonical_set = set(canonical_booths)
        normalized: list[str] = []
        for raw_num in c.get("boothNumbers") or []:
            stripped = raw_num[len("CES Foundry "):].strip() if raw_num.startswith("CES Foundry ") else raw_num
            val = stripped if stripped in canonical_set else raw_num
            if val not in normalized:
                normalized.append(val)
        for bnum in canonical_booths:
            if bnum not in normalized:
                normalized.append(bnum)
        c["boothNumbers"] = normalized

    # 3) Sync company.isAwardWinner / isBestOfInnovation with dataset["awards"] (note: Award uses 'tier')
    award_company_ids = {a["companyId"] for a in dataset["awards"] if a.get("companyId")}
    best_company_ids = {
        a["companyId"]
        for a in dataset["awards"]
        if a.get("companyId") and a.get("tier") == "Best of Innovation"
    }
    for c in dataset["companies"]:
        if c["id"] in award_company_ids:
            c["isAwardWinner"] = True
        if c["id"] in best_company_ids:
            c["isBestOfInnovation"] = True

    # 4) Enrich 5 short PwC chapter-divider RAG chunks from koreaNext8Benchmarks
    pwc_chunk_map = {
        "rag-pwc-015": "pwc-next-2",
        "rag-pwc-028": "pwc-next-5",
        "rag-pwc-032": "pwc-next-6",
        "rag-pwc-036": "pwc-next-7",
        "rag-pwc-040": "pwc-next-8",
    }
    next8_by_id = {n["id"]: n for n in dataset.get("koreaNext8Benchmarks", [])}
    for ch in rag_chunks:
        target_id = pwc_chunk_map.get(ch.get("id", ""))
        if not target_id:
            continue
        bench = next8_by_id.get(target_id)
        if not bench:
            continue
        metrics_text = ", ".join(bench.get("keyMetrics") or [])
        kr_cos = ", ".join(bench.get("representativeKoreaCompanies") or [])
        gl_cos = ", ".join(bench.get("representativeGlobalCompanies") or [])
        summary = (
            f"{bench['nameKo']} ({bench['nameEn']}) · {bench['tier']}: "
            f"{bench['koreaPositionSummary']} "
            f"기술격차·벤치마크: {bench['techGapSummary']}"
        )
        merged_keywords: list[str] = []
        for kw in [
            *(ch.get("keywords") or []),
            bench["nameKo"],
            bench["nameEn"],
            "Korea Next 8",
            "삼일PwC",
            bench["ctaPillar"],
            *(bench.get("representativeKoreaCompanies") or []),
            *(bench.get("representativeGlobalCompanies") or []),
        ]:
            if kw and kw not in merged_keywords:
                merged_keywords.append(kw)
        ch["summary"] = summary
        ch["keywords"] = merged_keywords
        ch["searchText"] = (
            f"Korea Next 8 {bench['nameKo']} {bench['nameEn']} {bench['tier']} "
            f"{bench['koreaPositionSummary']} {bench['techGapSummary']} "
            f"핵심지표: {metrics_text} 한국대표: {kr_cos} 글로벌대표: {gl_cos}"
        )



def main() -> None:
    dataset = json.loads(OUT_DATASET.read_text(encoding="utf-8"))
    rag_payload = json.loads(OUT_RAG.read_text(encoding="utf-8"))
    rag_chunks = rag_payload.get("chunks", [])

    enrich_official_dec2026(dataset, rag_chunks)

    OUT_DATASET.write_text(json.dumps(dataset, ensure_ascii=False, indent=2), encoding="utf-8")
    OUT_RAG.write_text(
        json.dumps({"generatedAt": dataset["generatedAt"], "chunks": rag_chunks}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    st = dataset["extractionStats"]
    print(f"[OK] Dec 25 Official Enrichment applied -> {dataset['generatedAt']}")
    print(f"  Companies={len(dataset['companies'])} | Products={len(dataset['products'])} | Awards={len(dataset['awards'])} (Best={st['confirmedBestOfInnovationProducts']}, Honoree={st['confirmedHonoreeProducts']})")
    print(f"  Events={len(dataset['events'])} | Keynotes={len(dataset['keynotes'])} | SourcePages={len(dataset['sourcePages'])} | OfficialRefs={st['officialWebSourcesVerified']}")
    print(f"  Conflicts={len(dataset['dataConflicts'])} (Open={sum(1 for c in dataset['dataConflicts'] if c.get('requiresOfficialVerification'))}) | RAGChunks={len(rag_chunks)}")


if __name__ == "__main__":
    main()
