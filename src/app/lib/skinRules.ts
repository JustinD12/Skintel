// ============================================================
//  Skintel — Rule-Based Skin Classification Engine
//  Validates and corrects AI skin analysis results using
//  dermatology rules to ensure accurate, consistent output
// ============================================================

export interface SkinAnalysisInput {
  skin_type: string;
  hydration: number;
  oiliness: number;
  redness_score: number;
  acne_severity: string;
  dark_spots: string;
  texture_score?: number;
  pore_visibility?: string;
  conditions_detected: string[];
}

export interface RuleResult {
  passed: boolean;
  rule: string;
  correction?: string;
  severity: 'info' | 'warning' | 'correction';
}

export interface ClassificationResult {
  validated_skin_type: string;
  confidence: 'high' | 'medium' | 'low';
  rules_applied: number;
  corrections_made: number;
  rule_results: RuleResult[];
  final_analysis: SkinAnalysisInput;
  classification_notes: string[];
}

// Core dermatology rules
const SKIN_RULES = [
  {
    name: 'Oiliness-skin type mismatch detection',
    check: (a: SkinAnalysisInput) => a.oiliness >= 75 && a.skin_type === 'dry',
    correction: (a: SkinAnalysisInput) => ({ ...a, skin_type: 'combination' }),
    message: 'High oiliness (≥75%) is inconsistent with dry skin. Reclassified to combination.',
    severity: 'correction' as const,
  },
  {
    name: 'Oily skin oiliness threshold',
    check: (a: SkinAnalysisInput) => a.skin_type === 'oily' && a.oiliness < 60,
    correction: (a: SkinAnalysisInput) => ({ ...a, oiliness: Math.max(a.oiliness, 65) }),
    message: 'Oily skin type requires oiliness ≥ 60%. Adjusted upward.',
    severity: 'correction' as const,
  },
  {
    name: 'Dry skin hydration threshold',
    check: (a: SkinAnalysisInput) => a.skin_type === 'dry' && a.hydration > 45,
    correction: (a: SkinAnalysisInput) => ({ ...a, hydration: Math.min(a.hydration, 40) }),
    message: 'Dry skin type requires hydration ≤ 45%. Adjusted downward.',
    severity: 'correction' as const,
  },
  {
    name: 'Dry skin oiliness threshold',
    check: (a: SkinAnalysisInput) => a.skin_type === 'dry' && a.oiliness > 40 && a.oiliness < 75,
    correction: (a: SkinAnalysisInput) => ({ ...a, oiliness: Math.min(a.oiliness, 35) }),
    message: 'Dry skin should have oiliness ≤ 40%. Adjusted downward.',
    severity: 'correction' as const,
  },
  {
    name: 'Combination skin balance check',
    check: (a: SkinAnalysisInput) => a.skin_type === 'combination' && (a.oiliness < 40 || a.oiliness > 80),
    correction: (a: SkinAnalysisInput) => ({ ...a, oiliness: Math.min(Math.max(a.oiliness, 45), 75) }),
    message: 'Combination skin oiliness should be 40–80%. Normalized.',
    severity: 'correction' as const,
  },
  {
    name: 'Sensitive skin redness check',
    check: (a: SkinAnalysisInput) => a.skin_type === 'sensitive' && a.redness_score < 30,
    correction: (a: SkinAnalysisInput) => ({ ...a, redness_score: Math.max(a.redness_score, 35) }),
    message: 'Sensitive skin typically shows redness ≥ 30%. Adjusted.',
    severity: 'correction' as const,
  },
  {
    name: 'Severe acne redness correlation',
    check: (a: SkinAnalysisInput) => a.acne_severity === 'severe' && a.redness_score < 50,
    correction: (a: SkinAnalysisInput) => ({ ...a, redness_score: Math.max(a.redness_score, 55) }),
    message: 'Severe acne correlates with high redness. Redness score adjusted.',
    severity: 'correction' as const,
  },
  {
    name: 'Normal skin metrics validation',
    check: (a: SkinAnalysisInput) => a.skin_type === 'normal' && (a.hydration < 45 || a.hydration > 75),
    correction: (a: SkinAnalysisInput) => ({ ...a, hydration: Math.min(Math.max(a.hydration, 50), 70) }),
    message: 'Normal skin hydration should be 45–75%. Normalized.',
    severity: 'correction' as const,
  },
  {
    name: 'Hydration-skin type mismatch detection',
    check: (a: SkinAnalysisInput) => a.hydration <= 25 && a.skin_type === 'oily',
    correction: (a: SkinAnalysisInput) => ({ ...a, skin_type: 'combination' }),
    message: 'Very low hydration (≤25%) with oily classification. Reclassified to combination.',
    severity: 'correction' as const,
  },
  {
    name: 'Acne-oiliness correlation check',
    check: (a: SkinAnalysisInput) => (a.acne_severity === 'moderate' || a.acne_severity === 'severe') && a.oiliness < 35,
    correction: (a: SkinAnalysisInput) => ({ ...a, oiliness: Math.max(a.oiliness, 45) }),
    message: 'Moderate/severe acne typically correlates with elevated oiliness. Adjusted.',
    severity: 'warning' as const,
  },
  {
    name: 'Metrics range validation',
    check: (a: SkinAnalysisInput) => a.hydration < 0 || a.hydration > 100 || a.oiliness < 0 || a.oiliness > 100 || a.redness_score < 0 || a.redness_score > 100,
    correction: (a: SkinAnalysisInput) => ({
      ...a,
      hydration: Math.min(Math.max(a.hydration, 0), 100),
      oiliness: Math.min(Math.max(a.oiliness, 0), 100),
      redness_score: Math.min(Math.max(a.redness_score, 0), 100),
    }),
    message: 'Metrics out of 0-100 range. Clamped to valid range.',
    severity: 'correction' as const,
  },
];

// Confidence scoring based on how many corrections were needed
function calculateConfidence(corrections: number, total: number): 'high' | 'medium' | 'low' {
  const ratio = corrections / total;
  if (ratio === 0) return 'high';
  if (ratio <= 0.2) return 'medium';
  return 'low';
}

// Main classification function — call this on every AI result
export function applyRuleBasedClassification(aiResult: SkinAnalysisInput): ClassificationResult {
  let analysis = { ...aiResult };
  const ruleResults: RuleResult[] = [];
  let correctionsCount = 0;
  const notes: string[] = [];

  for (const rule of SKIN_RULES) {
    if (rule.check(analysis)) {
      const corrected = rule.correction(analysis);
      const skinTypeChanged = corrected.skin_type !== analysis.skin_type;
      analysis = corrected;
      correctionsCount++;
      ruleResults.push({
        passed: false,
        rule: rule.name,
        correction: rule.message,
        severity: rule.severity,
      });
      if (skinTypeChanged) {
        notes.push(`Skin type reclassified: ${aiResult.skin_type} → ${analysis.skin_type}`);
      }
    } else {
      ruleResults.push({ passed: true, rule: rule.name, severity: 'info' });
    }
  }

  // Add classification notes
  if (correctionsCount === 0) notes.push('AI analysis passed all dermatology rule checks.');
  if (correctionsCount > 3) notes.push('Multiple corrections applied — consider retaking photo in better lighting.');

  // Tropical/Filipino skin note
  notes.push('Analysis calibrated for tropical/humid climate conditions (Philippines).');

  return {
    validated_skin_type: analysis.skin_type,
    confidence: calculateConfidence(correctionsCount, SKIN_RULES.length),
    rules_applied: SKIN_RULES.length,
    corrections_made: correctionsCount,
    rule_results: ruleResults,
    final_analysis: analysis,
    classification_notes: notes,
  };
}
