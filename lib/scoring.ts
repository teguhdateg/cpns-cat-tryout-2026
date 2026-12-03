import type {
  FormasiType,
  OptionKey,
  Question,
  SubtopicStat,
  TestMode,
} from "./types";

export interface PassingGradeRule {
  twk: number;
  tiu: number;
  tkp: number;
  minTotal: number;
}

export const PASSING_GRADE_BY_FORMASI: Record<FormasiType, PassingGradeRule> = {
  Umum: { twk: 65, tiu: 80, tkp: 166, minTotal: 311 },
  Cumlaude: { twk: 0, tiu: 85, tkp: 0, minTotal: 311 },
  "Putra/Putri Papua": { twk: 0, tiu: 60, tkp: 0, minTotal: 286 },
  "Penyandang Disabilitas": { twk: 0, tiu: 60, tkp: 0, minTotal: 286 },
};

export const FULL_SKD_COUNTS = { TWK: 30, TIU: 35, TKP: 45 } as const;
export const QUICK_SKD_COUNTS = { TWK: 3, TIU: 4, TKP: 4 } as const;

export const FULL_SKB_COUNT = 100;
export const QUICK_SKB_COUNT = 10;

export const FULL_SKD_SECONDS = 100 * 60; // 6000s
export const QUICK_SKD_SECONDS = 10 * 60; // 600s (proportional for 11 questions)

export const FULL_SKB_SECONDS = 90 * 60; // 5400s
export const QUICK_SKB_SECONDS = 9 * 60; // 540s (proportional for 10 questions)

export interface SkdEvaluationResult {
  twk: number;
  tiu: number;
  tkp: number;
  total: number;
  passedPg: boolean;
  passProbability: number;
  biasPct: number;
  passingGrade: PassingGradeRule;
}

export interface SkbEvaluationResult {
  skbScore: number;
  finalWeightedScore: number;
  finalPassProbability: number;
  biasPct: number;
  weakSubtopics: SubtopicStat[];
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function getCompetitivenessOffset(
  instansi: string,
  jabatan: string,
  formasi: FormasiType
): number {
  let offset = 0;
  const instLower = instansi.toLowerCase();
  const jabLower = jabatan.toLowerCase();

  if (
    instLower.includes("kementerian") ||
    instLower.includes("kejaksaan") ||
    instLower.includes("kpk") ||
    instLower.includes("mahkamah")
  ) {
    offset -= 2.5;
  }
  if (jabLower.includes("pranata komputer") || jabLower.includes("analis")) {
    offset -= 1.5;
  }
  if (formasi !== "Umum") {
    offset += 3;
  }
  return offset;
}

export function evaluateSKD(
  questions: Question[],
  answers: Record<string, OptionKey>,
  formasi: FormasiType,
  mode: TestMode,
  instansi: string,
  jabatan: string
): SkdEvaluationResult {
  let rawTwk = 0;
  let rawTiu = 0;
  let rawTkp = 0;

  let maxTwk = 0;
  let maxTiu = 0;
  let maxTkp = 0;

  for (const q of questions) {
    const selectedKey = answers[q.id];
    const selectedOption = q.options.find((opt) => opt.key === selectedKey);
    const earned = selectedOption ? selectedOption.score : 0;

    if (q.category === "TWK") {
      rawTwk += earned;
      maxTwk += 5;
    } else if (q.category === "TIU") {
      rawTiu += earned;
      maxTiu += 5;
    } else if (q.category === "TKP") {
      rawTkp += earned;
      maxTkp += 5;
    }
  }

  // Scale to standard BKN 550 scale when in Quick Test so PG & trend charts stay comparable
  const twk =
    mode === "quick" && maxTwk > 0 ? Math.round((rawTwk / maxTwk) * 150) : rawTwk;
  const tiu =
    mode === "quick" && maxTiu > 0 ? Math.round((rawTiu / maxTiu) * 175) : rawTiu;
  const tkp =
    mode === "quick" && maxTkp > 0 ? Math.round((rawTkp / maxTkp) * 225) : rawTkp;

  const total = twk + tiu + tkp;
  const pg = PASSING_GRADE_BY_FORMASI[formasi];

  const passedPg =
    twk >= pg.twk && tiu >= pg.tiu && tkp >= pg.tkp && total >= pg.minTotal;

  let passProbability: number;
  if (!passedPg) {
    // Strictly <= 45% when failing passing grade
    const ratioToPg = clamp(total / Math.max(pg.minTotal, 1), 0, 1);
    passProbability = Number(clamp(8 + ratioToPg * 35, 5, 45).toFixed(1));
  } else {
    // Map from ~55% at PG boundary up to ~95% at high competitive scores (450+/550)
    const progressAbovePg = clamp((total - pg.minTotal) / (465 - pg.minTotal), 0, 1);
    const baseProb = 55 + progressAbovePg * 38;
    const offset = getCompetitivenessOffset(instansi, jabatan, formasi);
    passProbability = Number(clamp(baseProb + offset, 52, 97).toFixed(1));
  }

  // Bias / margin of error higher in Quick Test (smaller sample) & SKD-only (no SKB/quota data yet)
  const biasPct = mode === "quick" ? 14.5 : 8.5;

  return {
    twk,
    tiu,
    tkp,
    total,
    passedPg,
    passProbability,
    biasPct,
    passingGrade: pg,
  };
}

export function getSubtopicStats(
  questions: Question[],
  answers: Record<string, OptionKey>
): SubtopicStat[] {
  const map = new Map<
    string,
    { category: Question["category"]; total: number; earned: number; max: number }
  >();

  for (const q of questions) {
    const key = `${q.category}::${q.subtopic || "Umum"}`;
    const entry = map.get(key) ?? {
      category: q.category,
      total: 0,
      earned: 0,
      max: 0,
    };
    const selectedKey = answers[q.id];
    const selectedOpt = q.options.find((o) => o.key === selectedKey);
    const score = selectedOpt ? selectedOpt.score : 0;

    entry.total += 1;
    entry.earned += score;
    entry.max += 5;
    map.set(key, entry);
  }

  const stats: SubtopicStat[] = [];
  for (const [key, entry] of map.entries()) {
    const subtopic = key.split("::")[1] ?? "Umum";
    const accuracyPct =
      entry.max > 0 ? Math.round((entry.earned / entry.max) * 100) : 0;
    stats.push({
      subtopic,
      category: entry.category,
      total: entry.total,
      correctOrMax: Math.round(entry.earned / 5),
      accuracyPct,
    });
  }

  return stats.sort((a, b) => a.accuracyPct - b.accuracyPct);
}

export function evaluateSKB(
  questions: Question[],
  answers: Record<string, OptionKey>,
  skdTotal: number,
  formasi: FormasiType,
  mode: TestMode,
  instansi: string,
  jabatan: string
): SkbEvaluationResult {
  let rawSkb = 0;
  let maxSkb = 0;

  for (const q of questions) {
    const selectedKey = answers[q.id];
    const selectedOption = q.options.find((opt) => opt.key === selectedKey);
    rawSkb += selectedOption ? selectedOption.score : 0;
    maxSkb += 5;
  }

  const skbScore =
    mode === "quick" && maxSkb > 0 ? Math.round((rawSkb / maxSkb) * 500) : rawSkb;

  // Formula: ((skd_total / 550) * 40) + ((skb_score / 500) * 60)
  const finalWeightedScore = Number(
    (((skdTotal / 550) * 40) + ((skbScore / 500) * 60)).toFixed(2)
  );

  // Competitive final threshold is typically ~62-75 depending on formation
  const offset = getCompetitivenessOffset(instansi, jabatan, formasi);
  const rawProb = ((finalWeightedScore - 42) / 40) * 65 + 25 + offset;
  const finalPassProbability = Number(clamp(rawProb, 5, 98).toFixed(1));

  const weakSubtopics = getSubtopicStats(questions, answers).slice(0, 6);
  const biasPct = mode === "quick" ? 11.5 : 6.5;

  return {
    skbScore,
    finalWeightedScore,
    finalPassProbability,
    biasPct,
    weakSubtopics,
  };
}
