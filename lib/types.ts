export type FormasiType =
  | "Umum"
  | "Cumlaude"
  | "Putra/Putri Papua"
  | "Penyandang Disabilitas";

export type TestMode = "full" | "quick";

export type QuestionCategory = "TWK" | "TIU" | "TKP" | "SKB";

export type OptionKey = "A" | "B" | "C" | "D" | "E";

export interface QuestionOption {
  key: OptionKey;
  text: string;
  svg_diagram?: string | null;
  score: number;
}

export type AbilityGroup = "VERBAL" | "NUMERIK" | "FIGURAL";

export type QuestionFormat =
  | "TEXT"
  | "MARKDOWN_TABLE"
  | "SVG_FIGURAL"
  | "DATA_SUFFICIENCY"
  | "EQUIVALENT_OPERATION";

export interface Question {
  id: string;
  category: QuestionCategory;
  subtopic: string;
  topic_tag?: string;
  ability_group?: AbilityGroup;
  question_format?: QuestionFormat;
  question_text: string;
  svg_diagram?: string | null;
  options: QuestionOption[];
  explanation: string;
  fast_trick: string;
}

export interface SubtopicStat {
  subtopic: string;
  category: QuestionCategory;
  total: number;
  correctOrMax: number;
  accuracyPct: number;
}

export interface StudyRecommendation {
  category?: QuestionCategory;
  subtopic: string;
  accuracy_pct: number;
  priority: "Tinggi" | "Sedang" | "Rendah";
  reason: string;
  action_items: string[];
}

export interface SessionPayload {
  mode: TestMode;
  skd_questions: Question[];
  skd_answers: Record<string, OptionKey>;
  skb_questions?: Question[];
  skb_answers?: Record<string, OptionKey>;
}

export interface TryoutSession {
  id: string;
  email: string;
  instansi: string;
  jabatan: string;
  formasi: FormasiType;
  skd_twk: number | null;
  skd_tiu: number | null;
  skd_tkp: number | null;
  skd_total: number | null;
  skd_passed_pg: boolean | null;
  skd_pass_probability: number | null;
  skb_score: number | null;
  final_weighted_score: number | null;
  final_pass_probability: number | null;
  study_recommendations: StudyRecommendation[] | null;
  session_payload: SessionPayload | null;
  created_at: string;
}

export interface CandidateProfile {
  email: string;
  instansi: string;
  jabatan: string;
  formasi: FormasiType;
  mode: TestMode;
}
