"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Cpu,
  ExternalLink,
  Gauge,
  Loader2,
  Play,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { CatExamRunner } from "@/components/CatExamRunner";
import { ReviewPanel } from "@/components/ReviewPanel";
import { ScoreTrendChart } from "@/components/ScoreTrendChart";
import { SearchableSelect } from "@/components/SearchableSelect";
import {
  getSkbKisiForJabatan,
  SSCASN_INSTANSI_LIST,
  SSCASN_JABATAN_LIST,
} from "@/lib/sscasn-catalog";
import {
  evaluateSKB,
  evaluateSKD,
  FULL_SKB_SECONDS,
  FULL_SKD_SECONDS,
  getSubtopicStats,
  QUICK_SKB_SECONDS,
  QUICK_SKD_SECONDS,
} from "@/lib/scoring";
import type {
  FormasiType,
  OptionKey,
  Question,
  StudyRecommendation,
  TestMode,
  TryoutSession,
} from "@/lib/types";

type AppPhase =
  | "home"
  | "loading-skd"
  | "exam-skd"
  | "review-skd"
  | "loading-skb"
  | "exam-skb"
  | "review-final";

const FORMASI_OPTIONS: FormasiType[] = [
  "Umum",
  "Cumlaude",
  "Putra/Putri Papua",
  "Penyandang Disabilitas",
];

export default function HomePage() {
  const [phase, setPhase] = useState<AppPhase>("home");

  // Candidate Form State
  const [email, setEmail] = useState("");
  const [instansi, setInstansi] = useState(
    "Badan Pengawasan Keuangan dan Pembangunan (BPKP)"
  );
  const [jabatan, setJabatan] = useState(
    "Auditor Ahli Pertama (Rumpun Teknologi Informasi)"
  );
  const [formasi, setFormasi] = useState<FormasiType>("Umum");
  const [mode, setMode] = useState<TestMode>("full");

  // History & Trend State
  const [sessions, setSessions] = useState<TryoutSession[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Active Exam State
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [skdQuestions, setSkdQuestions] = useState<Question[]>([]);
  const [skdAnswers, setSkdAnswers] = useState<Record<string, OptionKey>>({});
  const [skdResult, setSkdResult] = useState<{
    twk: number;
    tiu: number;
    tkp: number;
    total: number;
    passedPg: boolean;
    passProbability: number;
    biasPct: number;
  } | null>(null);

  const [skbQuestions, setSkbQuestions] = useState<Question[]>([]);
  const [skbAnswers, setSkbAnswers] = useState<Record<string, OptionKey>>({});
  const [skbResult, setSkbResult] = useState<{
    skbScore: number;
    finalWeightedScore: number;
    finalPassProbability: number;
    biasPct: number;
    recommendations: StudyRecommendation[];
  } | null>(null);
  const [refreshingRecs, setRefreshingRecs] = useState(false);

  const requestCombinedRecommendations = useCallback(
    async (params: {
      sessionId: string | null;
      instansi: string;
      jabatan: string;
      formasi: FormasiType;
      skdTwk: number;
      skdTiu: number;
      skdTkp: number;
      skdTotal: number;
      skbScore: number;
      finalWeightedScore: number;
      skdQs: Question[];
      skdAns: Record<string, OptionKey>;
      skbQs: Question[];
      skbAns: Record<string, OptionKey>;
    }): Promise<StudyRecommendation[]> => {
      const weakSkdSubtopics = getSubtopicStats(
        params.skdQs,
        params.skdAns
      ).slice(0, 4);
      const weakSkbSubtopics = getSubtopicStats(
        params.skbQs,
        params.skbAns
      ).slice(0, 4);
      const combinedWeakSubtopics = [...weakSkdSubtopics, ...weakSkbSubtopics];

      const recRes = await fetch("/api/study-recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instansi: params.instansi,
          jabatan: params.jabatan,
          formasi: params.formasi,
          skdTwk: params.skdTwk,
          skdTiu: params.skdTiu,
          skdTkp: params.skdTkp,
          skdTotal: params.skdTotal,
          skbScore: params.skbScore,
          finalWeightedScore: params.finalWeightedScore,
          weakSubtopics: combinedWeakSubtopics,
        }),
      });
      const recData = await recRes.json();
      if (!recRes.ok || !Array.isArray(recData.recommendations)) {
        return [];
      }
      return recData.recommendations as StudyRecommendation[];
    },
    []
  );

  const fetchHistory = useCallback(async (targetEmail: string) => {
    const trimmed = targetEmail.trim().toLowerCase();
    if (!trimmed || !trimmed.includes("@")) {
      setSessions([]);
      return;
    }
    setLoadingHistory(true);
    try {
      const res = await fetch(
        `/api/tryout-sessions?email=${encodeURIComponent(trimmed)}`
      );
      const data = await res.json();
      if (res.ok && Array.isArray(data.sessions)) {
        setSessions(data.sessions);
      }
    } catch {
      // Ignore transient network errors on background history lookup
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchHistory(email);
    }, 450);
    return () => clearTimeout(timer);
  }, [email, fetchHistory]);

  const handleStartSkd = async () => {
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Masukkan alamat email yang valid terlebih dahulu.");
      return;
    }
    setErrorMsg(null);
    setPhase("loading-skd");

    try {
      const res = await fetch("/api/generate-skd", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instansi, jabatan, formasi, mode }),
      });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.questions)) {
        throw new Error(data.error || "Gagal men-generate soal SKD.");
      }
      setSkdQuestions(data.questions);
      setSkdAnswers({});
      setSkdResult(null);
      setSkbQuestions([]);
      setSkbAnswers({});
      setSkbResult(null);
      setActiveSessionId(null);
      setPhase("exam-skd");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Terjadi kesalahan saat memuat SKD."
      );
      setPhase("home");
    }
  };

  const handleSubmitSkd = async (answers: Record<string, OptionKey>) => {
    setSkdAnswers(answers);
    const evalRes = evaluateSKD(
      skdQuestions,
      answers,
      formasi,
      mode,
      instansi,
      jabatan
    );
    setSkdResult({
      twk: evalRes.twk,
      tiu: evalRes.tiu,
      tkp: evalRes.tkp,
      total: evalRes.total,
      passedPg: evalRes.passedPg,
      passProbability: evalRes.passProbability,
      biasPct: evalRes.biasPct,
    });
    setPhase("review-skd");

    try {
      const res = await fetch("/api/tryout-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          instansi,
          jabatan,
          formasi,
          skd_twk: evalRes.twk,
          skd_tiu: evalRes.tiu,
          skd_tkp: evalRes.tkp,
          skd_total: evalRes.total,
          skd_passed_pg: evalRes.passedPg,
          skd_pass_probability: evalRes.passProbability,
          session_payload: {
            mode,
            skd_questions: skdQuestions,
            skd_answers: answers,
          },
        }),
      });
      const data = await res.json();
      if (res.ok && data.session?.id) {
        setActiveSessionId(data.session.id);
        fetchHistory(email);
      }
    } catch (err) {
      console.error("Failed to save SKD session:", err);
    }
  };

  const handleStartSkb = async () => {
    setErrorMsg(null);
    setPhase("loading-skb");
    try {
      const res = await fetch("/api/generate-skb", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instansi, jabatan, formasi, mode }),
      });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.questions)) {
        throw new Error(data.error || "Gagal men-generate soal SKB.");
      }
      setSkbQuestions(data.questions);
      setSkbAnswers({});
      setPhase("exam-skb");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Terjadi kesalahan saat memuat SKB."
      );
      setPhase("review-skd");
    }
  };

  const handleSubmitSkb = async (answers: Record<string, OptionKey>) => {
    if (!skdResult) return;
    setSkbAnswers(answers);

    const evalSkb = evaluateSKB(
      skbQuestions,
      answers,
      skdResult.total,
      formasi,
      mode,
      instansi,
      jabatan
    );

    let recommendations: StudyRecommendation[] = [];
    try {
      recommendations = await requestCombinedRecommendations({
        sessionId: activeSessionId,
        instansi,
        jabatan,
        formasi,
        skdTwk: skdResult.twk,
        skdTiu: skdResult.tiu,
        skdTkp: skdResult.tkp,
        skdTotal: skdResult.total,
        skbScore: evalSkb.skbScore,
        finalWeightedScore: evalSkb.finalWeightedScore,
        skdQs: skdQuestions,
        skdAns: skdAnswers,
        skbQs: skbQuestions,
        skbAns: answers,
      });
    } catch {
      // Fallback if recommendation call fails
    }

    setSkbResult({
      skbScore: evalSkb.skbScore,
      finalWeightedScore: evalSkb.finalWeightedScore,
      finalPassProbability: evalSkb.finalPassProbability,
      biasPct: evalSkb.biasPct,
      recommendations,
    });
    setPhase("review-final");

    if (activeSessionId) {
      try {
        await fetch(`/api/tryout-sessions/${activeSessionId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            skb_score: evalSkb.skbScore,
            final_weighted_score: evalSkb.finalWeightedScore,
            final_pass_probability: evalSkb.finalPassProbability,
            study_recommendations: recommendations,
            session_payload: {
              mode,
              skd_questions: skdQuestions,
              skd_answers: skdAnswers,
              skb_questions: skbQuestions,
              skb_answers: answers,
            },
          }),
        });
        fetchHistory(email);
      } catch (err) {
        console.error("Failed to update SKB session:", err);
      }
    }
  };

  const handleOpenSavedSession = async (sessionId: string) => {
    try {
      const res = await fetch(`/api/tryout-sessions/${sessionId}`);
      const data = await res.json();
      if (!res.ok || !data.session) return;

      const s = data.session as TryoutSession;
      const payload = s.session_payload;
      if (!payload) return;

      setInstansi(s.instansi);
      setJabatan(s.jabatan);
      setFormasi(s.formasi);
      setMode(payload.mode || "full");
      setActiveSessionId(s.id);
      setSkdQuestions(payload.skd_questions || []);
      setSkdAnswers(payload.skd_answers || {});
      setSkdResult({
        twk: s.skd_twk ?? 0,
        tiu: s.skd_tiu ?? 0,
        tkp: s.skd_tkp ?? 0,
        total: s.skd_total ?? 0,
        passedPg: Boolean(s.skd_passed_pg),
        passProbability: Number(s.skd_pass_probability ?? 0),
        biasPct: payload.mode === "quick" ? 14.5 : 8.5,
      });

      if (payload.skb_questions && payload.skb_questions.length > 0) {
        const loadedSkdQs = payload.skd_questions || [];
        const loadedSkdAns = payload.skd_answers || {};
        const loadedSkbQs = payload.skb_questions;
        const loadedSkbAns = payload.skb_answers || {};
        const existingRecs = s.study_recommendations || [];

        setSkbQuestions(loadedSkbQs);
        setSkbAnswers(loadedSkbAns);
        setSkbResult({
          skbScore: s.skb_score ?? 0,
          finalWeightedScore: Number(s.final_weighted_score ?? 0),
          finalPassProbability: Number(s.final_pass_probability ?? 0),
          biasPct: payload.mode === "quick" ? 11.5 : 6.5,
          recommendations: existingRecs,
        });
        setPhase("review-final");

        // Auto-upgrade old saved sessions that do not have SKD recommendations yet
        const hasSkdRec = existingRecs.some(
          (r) =>
            r.category === "TWK" ||
            r.category === "TIU" ||
            r.category === "TKP"
        );
        if (!hasSkdRec && loadedSkdQs.length > 0) {
          setRefreshingRecs(true);
          try {
            const upgraded = await requestCombinedRecommendations({
              sessionId: s.id,
              instansi: s.instansi,
              jabatan: s.jabatan,
              formasi: s.formasi,
              skdTwk: s.skd_twk ?? 0,
              skdTiu: s.skd_tiu ?? 0,
              skdTkp: s.skd_tkp ?? 0,
              skdTotal: s.skd_total ?? 0,
              skbScore: s.skb_score ?? 0,
              finalWeightedScore: Number(s.final_weighted_score ?? 0),
              skdQs: loadedSkdQs,
              skdAns: loadedSkdAns,
              skbQs: loadedSkbQs,
              skbAns: loadedSkbAns,
            });
            if (upgraded.length > 0) {
              setSkbResult((prev) =>
                prev ? { ...prev, recommendations: upgraded } : prev
              );
              await fetch(`/api/tryout-sessions/${s.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  skb_score: s.skb_score,
                  final_weighted_score: s.final_weighted_score,
                  final_pass_probability: s.final_pass_probability,
                  study_recommendations: upgraded,
                  session_payload: payload,
                }),
              });
            }
          } finally {
            setRefreshingRecs(false);
          }
        }
      } else {
        setPhase("review-skd");
      }
    } catch (err) {
      console.error("Failed to open saved session:", err);
    }
  };

  // Loading screens while Gemini generates batches
  if (phase === "loading-skd" || phase === "loading-skb") {
    const isSkd = phase === "loading-skd";
    const totalLabel = isSkd
      ? mode === "quick"
        ? "11 soal SKD"
        : "110 soal SKD (30 TWK, 35 TIU, 45 TKP)"
      : mode === "quick"
        ? "10 soal SKB"
        : "100 soal SKB";

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 text-center text-white">
        <div className="max-w-md space-y-5 rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/20 text-blue-400">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
          <h2 className="text-xl font-bold">
            Gemini AI Sedang Menyusun {totalLabel}
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Menyesuaikan kisi-kisi CPNS 2026 untuk{" "}
            <strong className="text-white">{jabatan}</strong> di{" "}
            <strong className="text-white">{instansi}</strong> (Formasi{" "}
            {formasi}). Timer ujian akan mulai berjalan otomatis setelah seluruh
            soal siap.
          </p>
        </div>
      </div>
    );
  }

  if (phase === "exam-skd") {
    return (
      <CatExamRunner
        title="Seleksi Kompetensi Dasar (SKD)"
        subtitle={`${jabatan} • ${instansi} • Formasi ${formasi}`}
        questions={skdQuestions}
        durationSeconds={
          mode === "quick" ? QUICK_SKD_SECONDS : FULL_SKD_SECONDS
        }
        onSubmit={handleSubmitSkd}
      />
    );
  }

  if (phase === "review-skd" && skdResult) {
    return (
      <ReviewPanel
        stage="skd"
        instansi={instansi}
        jabatan={jabatan}
        formasi={formasi}
        questions={skdQuestions}
        answers={skdAnswers}
        skdTwk={skdResult.twk}
        skdTiu={skdResult.tiu}
        skdTkp={skdResult.tkp}
        skdTotal={skdResult.total}
        skdPassedPg={skdResult.passedPg}
        skdPassProbability={skdResult.passProbability}
        skdBiasPct={skdResult.biasPct}
        onStartSkb={handleStartSkb}
        onRetrySkd={handleStartSkd}
        onGoHome={() => {
          fetchHistory(email);
          setPhase("home");
        }}
      />
    );
  }

  if (phase === "exam-skb") {
    return (
      <CatExamRunner
        title="Seleksi Kompetensi Bidang (SKB)"
        subtitle={`${jabatan} • ${instansi} • Formasi ${formasi}`}
        questions={skbQuestions}
        durationSeconds={
          mode === "quick" ? QUICK_SKB_SECONDS : FULL_SKB_SECONDS
        }
        onSubmit={handleSubmitSkb}
      />
    );
  }

  if (phase === "review-final" && skdResult && skbResult) {
    return (
      <ReviewPanel
        stage="skb"
        instansi={instansi}
        jabatan={jabatan}
        formasi={formasi}
        questions={skbQuestions}
        answers={skbAnswers}
        skdTwk={skdResult.twk}
        skdTiu={skdResult.tiu}
        skdTkp={skdResult.tkp}
        skdTotal={skdResult.total}
        skdPassedPg={skdResult.passedPg}
        skdPassProbability={skdResult.passProbability}
        skbScore={skbResult.skbScore}
        finalWeightedScore={skbResult.finalWeightedScore}
        finalPassProbability={skbResult.finalPassProbability}
        finalBiasPct={skbResult.biasPct}
        studyRecommendations={skbResult.recommendations}
        refreshingRecommendations={refreshingRecs}
        skdQuestions={skdQuestions}
        skdAnswers={skdAnswers}
        onRetrySkd={handleStartSkd}
        onGoHome={() => {
          fetchHistory(email);
          setPhase("home");
        }}
      />
    );
  }

  // Home Page
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight sm:text-lg">
                Tryout CAT CPNS 2026
              </h1>
              <p className="text-xs text-slate-500">
                Simulasi SKD & SKB Berbasis Gemini AI Supabase By Teguh Kurniawan
              </p>
            </div>
          </div>
          <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 sm:inline-flex">
            <Sparkles className="h-3.5 w-3.5" />
            Standar CAT BKN
          </span>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12">
        {/* Left: Form Konfigurasi Tryout */}
        <section className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Konfigurasi Ujian Peserta
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Masukkan email untuk menyimpan riwayat dan melacak grafik tren
              nilai Anda.
            </p>

            {errorMsg && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {errorMsg}
              </div>
            )}

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email Peserta
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <SearchableSelect
                label="Instansi Tujuan (Referensi SSCASN BKN)"
                value={instansi}
                onChange={setInstansi}
                options={SSCASN_INSTANSI_LIST.map((name) => ({ value: name }))}
                placeholder="Cari instansi (misal: Kementerian, Kejaksaan, Pemprov)..."
              />

              <div>
                <SearchableSelect
                  label="Jabatan Dilamar (Menentukan Kisi-kisi SKB)"
                  value={jabatan}
                  onChange={setJabatan}
                  options={SSCASN_JABATAN_LIST.map((j) => ({
                    value: j.name,
                    subtitle: j.group,
                  }))}
                  placeholder="Cari jabatan (misal: Pranata Komputer, Analis Hukum, Auditor)..."
                />
                <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>
                    Fokus SKB:{" "}
                    <strong className="text-slate-700">
                      {getSkbKisiForJabatan(jabatan, instansi).matchedGroup}
                    </strong>
                  </span>
                  <a
                    href="https://sscasn.bkn.go.id/daftar-formasi/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline"
                  >
                    Cek Portal SSCASN
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Jenis Formasi
                </label>
                <select
                  value={formasi}
                  onChange={(e) => setFormasi(e.target.value as FormasiType)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20"
                >
                  {FORMASI_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Mode Simulasi
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMode("full")}
                    className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${mode === "full"
                        ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20"
                        : "border-slate-200 hover:bg-slate-50"
                      }`}
                  >
                    <span className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      <Gauge className="h-3.5 w-3.5 text-blue-600" />
                      Full CAT
                    </span>
                    <span className="mt-0.5 text-[11px] text-slate-500">
                      110 SKD / 100 SKB
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMode("quick")}
                    className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${mode === "quick"
                        ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20"
                        : "border-slate-200 hover:bg-slate-50"
                      }`}
                  >
                    <span className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      <Zap className="h-3.5 w-3.5 text-amber-500" />
                      Quick Test
                    </span>
                    <span className="mt-0.5 text-[11px] text-slate-500">
                      11 SKD / 10 SKB
                    </span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleStartSkd}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
              >
                <Play className="h-4 w-4" />
                Start Test (Mulai SKD)
              </button>
            </div>

            <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
              <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
              <p>
                Bobot Nilai Akhir: <strong>40% SKD</strong> +{" "}
                <strong>60% SKB</strong>. SKB hanya terbuka jika Anda lolos{" "}
                <em>passing grade</em> SKD.
              </p>
            </div>
          </div>
        </section>

        {/* Right: Grafik Tren Nilai & Riwayat */}
        <section className="lg:col-span-7">
          <ScoreTrendChart
            sessions={sessions}
            loading={loadingHistory}
            onOpenSession={handleOpenSavedSession}
          />
        </section>
      </main>
    </div>
  );
}
