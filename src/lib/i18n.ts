export type Locale = "ko" | "en";

export interface NavItem {
  code: string;
  href: string;
  labelKo: string;
  labelEn: string;
  shortKo: string;
  shortEn: string;
  group: "core" | "explore" | "strategy" | "system";
}

export const NAV_ITEMS: NavItem[] = [
  { code: "01", href: "/", labelKo: "Executive Dashboard", labelEn: "Executive Dashboard", shortKo: "대시보드", shortEn: "Dashboard", group: "core" },
  { code: "02", href: "/radar", labelKo: "Technology Radar", labelEn: "Technology Radar", shortKo: "기술 레이더", shortEn: "Tech Radar", group: "core" },
  { code: "03", href: "/companies", labelKo: "Company Explorer", labelEn: "Company Explorer", shortKo: "기업 탐색", shortEn: "Companies", group: "explore" },
  { code: "04", href: "/awards", labelKo: "Innovation Awards", labelEn: "Innovation Awards", shortKo: "혁신상 분석", shortEn: "Awards", group: "explore" },
  { code: "05", href: "/korea-pavilion", labelKo: "Korea Innovation Pavilion", labelEn: "Korea Pavilion", shortKo: "통합한국관", shortEn: "Korea Pavilion", group: "explore" },
  { code: "06", href: "/enterprise-ai", labelKo: "AI & Enterprise Infra", labelEn: "AI & Enterprise Infra", shortKo: "엔터프라이즈 AI", shortEn: "Enterprise AI", group: "strategy" },
  { code: "07", href: "/timeline", labelKo: "Keynote & Event Timeline", labelEn: "Keynote & Timeline", shortKo: "일정·기조연설", shortEn: "Timeline", group: "explore" },
  { code: "08", href: "/expo-navigator", labelKo: "Expo Navigator", labelEn: "Expo Navigator", shortKo: "전시장 가이드", shortEn: "Expo Map", group: "explore" },
  { code: "09", href: "/opportunities", labelKo: "Business Opportunity Lab", labelEn: "Opportunity Lab", shortKo: "신사업 발굴", shortEn: "Opportunities", group: "strategy" },
  { code: "10", href: "/assistant", labelKo: "AI Research Assistant", labelEn: "AI Research Assistant", shortKo: "AI 리서치(RAG)", shortEn: "AI Assistant", group: "strategy" },
  { code: "11", href: "/workspace", labelKo: "My Intelligence Workspace", labelEn: "My Workspace", shortKo: "내 작업공간", shortEn: "Workspace", group: "system" },
  { code: "12", href: "/sources", labelKo: "Source & Data Management", labelEn: "Source & Data", shortKo: "출처·데이터 관리", shortEn: "Sources", group: "system" },
];

export function t(locale: Locale, ko: string, en: string): string {
  return locale === "ko" ? ko : en;
}
