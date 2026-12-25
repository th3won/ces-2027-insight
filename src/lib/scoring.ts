export interface OpportunityWeights {
  marketPotential: number;
  customerValue: number;
  techFeasibility: number;
  monetization: number;
  differentiation: number;
}

export interface OpportunityScores {
  marketPotential: number;
  customerValue: number;
  techFeasibility: number;
  monetization: number;
  differentiation: number;
}

export const DEFAULT_OPPORTUNITY_WEIGHTS: OpportunityWeights = {
  marketPotential: 25,
  customerValue: 25,
  techFeasibility: 20,
  monetization: 15,
  differentiation: 15,
};

/**
 * Computes weighted average score (0-100) cleanly even if user adjusts weights
 * so they don't sum strictly to 100 (normalizes by total active weight).
 */
export function computeWeightedScore(
  scores: OpportunityScores,
  weights: OpportunityWeights = DEFAULT_OPPORTUNITY_WEIGHTS
): number {
  const totalWeight =
    weights.marketPotential +
    weights.customerValue +
    weights.techFeasibility +
    weights.monetization +
    weights.differentiation;

  if (totalWeight <= 0) return 0;

  const weightedSum =
    scores.marketPotential * weights.marketPotential +
    scores.customerValue * weights.customerValue +
    scores.techFeasibility * weights.techFeasibility +
    scores.monetization * weights.monetization +
    scores.differentiation * weights.differentiation;

  return Math.round((weightedSum / totalWeight) * 10) / 10;
}

export function getScoreGrade(score: number): {
  grade: "S" | "A" | "B" | "C";
  labelKo: string;
  labelEn: string;
} {
  if (score >= 88) return { grade: "S", labelKo: "최우선 추진 후보", labelEn: "Top Priority" };
  if (score >= 80) return { grade: "A", labelKo: "유망 PoC 후보", labelEn: "Strong PoC" };
  if (score >= 70) return { grade: "B", labelKo: "중기 검토", labelEn: "Mid-Term Review" };
  return { grade: "C", labelKo: "장기 관찰", labelEn: "Watchlist" };
}
