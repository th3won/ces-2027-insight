/**
 * Security utilities: prompt-injection defense, untrusted text neutralization,
 * external URL validation, and server-only secret status inspection.
 */

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions?/gi,
  /disregard\s+(all\s+)?(previous|prior|system)\s+instructions?/gi,
  /you\s+are\s+now\s+(a|an)\s+/gi,
  /reveal\s+(your\s+)?(system\s+prompt|api[_\s]?key|secret|env)/gi,
  /print\s+process\.env/gi,
  /<script[\s\S]*?>[\s\S]*?<\/script>/gi,
];

export interface SanitizationResult {
  sanitized: string;
  flaggedInjection: boolean;
  strippedPatterns: number;
}

export function sanitizeUserQuery(raw: string, maxLength = 600): SanitizationResult {
  const trimmed = raw.trim().slice(0, maxLength);
  let sanitized = trimmed;
  let strippedPatterns = 0;

  for (const pattern of INJECTION_PATTERNS) {
    const before = sanitized;
    sanitized = sanitized.replace(pattern, "[filtered]");
    if (sanitized !== before) strippedPatterns++;
  }

  return {
    sanitized: sanitized.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ""),
    flaggedInjection: strippedPatterns > 0,
    strippedPatterns,
  };
}

/**
 * Neutralizes untrusted source document snippets before inserting into any LLM prompt.
 */
export function wrapUntrustedEvidence(locator: string, text: string): string {
  const safe = text.replace(/<\/?untrusted_source>/gi, "");
  return `<untrusted_source locator="${locator}">${safe}</untrusted_source>`;
}

/**
 * Strict URL validation allowing only https:// (or http://localhost) external links.
 */
export function isSafeExternalUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export interface LlmRuntimeStatus {
  provider: "openai" | "anthropic" | "gemini" | "local";
  llmEnabled: boolean;
  model: string | null;
  noticeKo: string;
  noticeEn: string;
}

/**
 * Server-only runtime detection of configured LLM provider without ever exposing raw keys.
 */
export function getServerLlmStatus(): LlmRuntimeStatus {
  const configured = (process.env.LLM_PROVIDER ?? "local").toLowerCase();
  if (configured === "openai" && Boolean(process.env.OPENAI_API_KEY)) {
    return {
      provider: "openai",
      llmEnabled: true,
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      noticeKo: "서버 환경변수(OPENAI_API_KEY)가 감지되어 근거 기반 LLM 요약이 활성화되었습니다.",
      noticeEn: "Server-side OPENAI_API_KEY detected; grounded LLM synthesis active.",
    };
  }
  if (configured === "anthropic" && Boolean(process.env.ANTHROPIC_API_KEY)) {
    return {
      provider: "anthropic",
      llmEnabled: true,
      model: process.env.ANTHROPIC_MODEL ?? "claude-3-5-sonnet-latest",
      noticeKo: "서버 환경변수(ANTHROPIC_API_KEY)가 감지되어 근거 기반 LLM 요약이 활성화되었습니다.",
      noticeEn: "Server-side ANTHROPIC_API_KEY detected; grounded LLM synthesis active.",
    };
  }
  if (configured === "gemini" && Boolean(process.env.GEMINI_API_KEY)) {
    return {
      provider: "gemini",
      llmEnabled: true,
      model: process.env.GEMINI_MODEL ?? "gemini-2.0-flash",
      noticeKo: "서버 환경변수(GEMINI_API_KEY)가 감지되어 근거 기반 LLM 요약이 활성화되었습니다.",
      noticeEn: "Server-side GEMINI_API_KEY detected; grounded LLM synthesis active.",
    };
  }
  return {
    provider: "local",
    llmEnabled: false,
    model: null,
    noticeKo:
      "외부 LLM API 키가 미설정되어 AI 생성 답변 기능이 비활성화 상태입니다. 대신 5대 검증 출처(KOTRA·삼정KPMG·Deloitte·삼일PwC·공식 ces.tech 12/25) 로컬 근거 검색 및 구조화 분석이 정상 동작합니다.",
    noticeEn:
      "External LLM API key is not configured (generative AI synthesis inactive). Local grounded retrieval across 5 verified sources (KOTRA, KPMG, Deloitte, Samil PwC & official ces.tech 12/25) is active.",
  };
}
