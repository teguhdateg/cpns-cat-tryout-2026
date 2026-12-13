"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Home,
  Lock,
  RotateCcw,
  Sparkles,
  XCircle,
  Zap,
} from "lucide-react";
import { PASSING_GRADE_BY_FORMASI } from "@/lib/scoring";
import { MarkdownText } from "@/components/MarkdownText";
import type {
  FormasiType,
  OptionKey,
  Question,
  StudyRecommendation,
} from "@/lib/types";

interface ReviewPanelProps {
  stage: "skd" | "skb";
  instansi: string;
  jabatan: string;
  formasi: FormasiType;
  questions: Question[];
  answers: Record<string, OptionKey>;
  skdTwk: number;
  skdTiu: number;
  skdTkp: number;
  skdTotal: number;
  skdPassedPg: boolean;
  skdPassProbability: number;
  skdBiasPct?: number;
  skbScore?: number | null;
  finalWeightedScore?: number | null;
  finalPassProbability?: number | null;
  finalBiasPct?: number;
  studyRecommendations?: StudyRecommendation[] | null;
  refreshingRecommendations?: boolean;
  skdQuestions?: Question[];
  skdAnswers?: Record<string, OptionKey>;
  onStartSkb?: () => void;
  onRetrySkd: () => void;
  onGoHome: () => void;
}

export function ReviewPanel({
  stage,
  instansi,
  jabatan,
  formasi,
  questions,
  answers,
  skdTwk,
  skdTiu,
  skdTkp,
  skdTotal,
  skdPassedPg,
  skdPassProbability,
  skdBiasPct = 8.5,
  skbScore,
  finalWeightedScore,
  finalPassProbability,
  finalBiasPct = 6.5,
  studyRecommendations,
  refreshingRecommendations,
  skdQuestions,
  skdAnswers,
  onStartSkb,
  onRetrySkd,
  onGoHome,
}: ReviewPanelProps) {
  const [filter, setFilter] = useState<"all" | "wrong" | "correct">("all");
  const [reviewTab, setReviewTab] = useState<"skb" | "skd">("skb");
  const pg = PASSING_GRADE_BY_FORMASI[formasi];

  const hasSkdTab =
    stage === "skb" && Boolean(skdQuestions && skdQuestions.length > 0);
  const activeQuestions =
    hasSkdTab && reviewTab === "skd" && skdQuestions ? skdQuestions : questions;
  const activeAnswers =
    hasSkdTab && reviewTab === "skd" && skdAnswers ? skdAnswers : answers;

  const filteredQuestions = useMemo(() => {
    return activeQuestions
      .map((q, index) => {
        const userKey = activeAnswers[q.id];
        const userOpt = q.options.find((o) => o.key === userKey);
        const bestOpt = q.options.reduce((best, curr) =>
          curr.score > best.score ? curr : best
        );
        const isOptimal = (userOpt?.score ?? 0) === bestOpt.score;
        return { q, index, userKey, userOpt, bestOpt, isOptimal };
      })
      .filter((item) => {
        if (filter === "wrong") return !item.isOptimal;
        if (filter === "correct") return item.isOptimal;
        return true;
      });
  }, [activeQuestions, activeAnswers, filter]);

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Award className="h-3.5 w-3.5" />
              {stage === "skd"
                ? "Hasil Evaluasi SKD CAT 2026"
                : "Hasil Evaluasi Akhir SKD + SKB 2026"}
            </span>
            <h1 className="mt-1.5 text-xl font-bold text-slate-900 sm:text-2xl">
              {jabatan} — {instansi}
            </h1>
            <p className="text-sm text-slate-500">Formasi: {formasi}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Home className="h-4 w-4" />
              Beranda & Tren
            </button>
            <button
              type="button"
              onClick={onRetrySkd}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
            >
              <RotateCcw className="h-4 w-4" />
              Ulangi Ujian SKD
            </button>
            {stage === "skd" && skdPassedPg && onStartSkb && (
              <button
                type="button"
                onClick={onStartSkb}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                Lanjut ke SKB
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 pt-6 sm:px-6">
        {/* Score Summary Cards */}
        {stage === "skd" ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">TWK (PG {pg.twk})</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{skdTwk}</p>
              <p
                className={`mt-1 text-xs font-semibold ${
                  skdTwk >= pg.twk ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                {skdTwk >= pg.twk ? "Memenuhi PG" : "Di bawah PG"}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">TIU (PG {pg.tiu})</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{skdTiu}</p>
              <p
                className={`mt-1 text-xs font-semibold ${
                  skdTiu >= pg.tiu ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                {skdTiu >= pg.tiu ? "Memenuhi PG" : "Di bawah PG"}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">TKP (PG {pg.tkp})</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{skdTkp}</p>
              <p
                className={`mt-1 text-xs font-semibold ${
                  skdTkp >= pg.tkp ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                {skdTkp >= pg.tkp ? "Memenuhi PG" : "Di bawah PG"}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">
                Total SKD (Maks 550)
              </p>
              <p className="mt-1 text-2xl font-bold text-blue-700">{skdTotal}</p>
              <p
                className={`mt-1 text-xs font-semibold ${
                  skdPassedPg ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                {skdPassedPg ? "LOLOS PASSING GRADE" : "TIDAK LOLOS PG"}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-900 p-4 text-white shadow-sm">
              <p className="text-xs font-medium text-slate-300">
                Prediksi Peluang Lolos SKD
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-400">
                {skdPassProbability}%{" "}
                <span className="text-xs font-semibold text-amber-300">
                  (±{skdBiasPct}%)
                </span>
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                Rentang:{" "}
                {Math.max(1, Number((skdPassProbability - skdBiasPct).toFixed(1)))}%
                –
                {Math.min(99, Number((skdPassProbability + skdBiasPct).toFixed(1)))}%
                • {instansi}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">
                Skor SKD (Bobot 40%)
              </p>
              <p className="mt-1 text-2xl font-bold text-blue-700">
                {skdTotal} / 550
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">
                Skor SKB (Bobot 60%)
              </p>
              <p className="mt-1 text-2xl font-bold text-violet-700">
                {skbScore ?? 0} / 500
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">
                Nilai Gabungan Akhir
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">
                {finalWeightedScore ?? 0} / 100
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-900 p-4 text-white shadow-sm">
              <p className="text-xs font-medium text-slate-300">
                Prediksi Peluang Lolos Akhir
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-400">
                {finalPassProbability ?? 0}%{" "}
                <span className="text-xs font-semibold text-amber-300">
                  (±{finalBiasPct}%)
                </span>
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                Rentang:{" "}
                {Math.max(
                  1,
                  Number(((finalPassProbability ?? 0) - finalBiasPct).toFixed(1))
                )}
                %–
                {Math.min(
                  99,
                  Number(((finalPassProbability ?? 0) + finalBiasPct).toFixed(1))
                )}
                % • {jabatan}
              </p>
            </div>
          </div>
        )}

        {/* Locked SKB Notice when failing SKD PG */}
        {stage === "skd" && !skdPassedPg && (
          <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-900">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <h3 className="text-sm font-bold">
                Modul SKB Terkunci — Belum Memenuhi Passing Grade SKD
              </h3>
              <p className="mt-0.5 text-sm text-rose-800">
                Sesuai aturan CAT BKN, peserta harus memenuhi nilai ambang batas
                SKD (Formasi {formasi}: TWK ≥ {pg.twk}, TIU ≥ {pg.tiu}, TKP ≥{" "}
                {pg.tkp}, Total ≥ {pg.minTotal}) untuk dapat melanjutkan ke tahap
                SKB. Silakan pelajari pembahasan & trik cepat di bawah lalu klik{" "}
                <strong>Ulangi Ujian SKD</strong>.
              </p>
            </div>
          </div>
        )}

        {/* AI Study Recommendations on Final Review */}
        {stage === "skb" &&
          (refreshingRecommendations ||
            (studyRecommendations && studyRecommendations.length > 0)) && (
            <section className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-indigo-600" />
                  <h2 className="text-lg font-bold text-slate-900">
                    Rekomendasi Materi Belajar SKD & SKB (Analisis Gemini AI)
                  </h2>
                </div>
                {refreshingRecommendations && (
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                    Memperbarui analisis SKD & SKB...
                  </span>
                )}
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {(studyRecommendations || []).map((rec, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {rec.category && (
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                              rec.category === "SKB"
                                ? "bg-violet-100 text-violet-700"
                                : "bg-blue-100 text-blue-700"
                            }`}
                          >
                            {rec.category === "SKB"
                              ? "SKB"
                              : `SKD • ${rec.category}`}
                          </span>
                        )}
                        <h3 className="text-sm font-bold text-slate-900">
                          {rec.subtopic}
                        </h3>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          rec.priority === "Tinggi"
                            ? "bg-rose-100 text-rose-700"
                            : rec.priority === "Sedang"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        Prioritas {rec.priority} ({rec.accuracy_pct}%)
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600">{rec.reason}</p>
                    <ul className="mt-2.5 space-y-1">
                      {rec.action_items.map((item, j) => (
                        <li
                          key={j}
                          className="flex items-start gap-1.5 text-xs text-slate-700"
                        >
                          <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

        {/* Question-by-Question Review */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {hasSkdTab && skdQuestions && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReviewTab("skb")}
                  className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                    reviewTab === "skb"
                      ? "bg-violet-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  Pembahasan SKB ({questions.length} Soal)
                </button>
                <button
                  type="button"
                  onClick={() => setReviewTab("skd")}
                  className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                    reviewTab === "skd"
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  Pembahasan SKD ({skdQuestions.length} Soal)
                </button>
              </div>
              <div className="text-xs font-medium text-slate-600">
                Rincian SKD: <strong>TWK {skdTwk}</strong> •{" "}
                <strong>TIU {skdTiu}</strong> • <strong>TKP {skdTkp}</strong>
              </div>
            </div>
          )}

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              Pembahasan & Trik Cepat ({filteredQuestions.length} Soal)
            </h2>
            <div className="flex items-center gap-2">
              {(["all", "wrong", "correct"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    filter === tab
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tab === "all"
                    ? "Semua"
                    : tab === "wrong"
                      ? "Perlu Evaluasi"
                      : "Optimal / Benar"}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            {filteredQuestions.map(
              ({ q, index, userKey, userOpt, bestOpt, isOptimal }) => (
                <article
                  key={q.id}
                  className="rounded-xl border border-slate-200 p-5"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
                        No. {index + 1}
                      </span>
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                        {q.category}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {q.subtopic}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isOptimal
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {isOptimal ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Optimal (+{userOpt?.score ?? 0})
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3.5 w-3.5" />
                          Skor Anda: +{userOpt?.score ?? 0} (Maks +{bestOpt.score})
                        </>
                      )}
                    </span>
                  </div>

                  <MarkdownText
                    content={q.question_text}
                    className="text-sm text-slate-800"
                  />

                  {q.svg_diagram && (
                    <div
                      className="my-3 flex justify-center rounded-xl border border-slate-200 bg-slate-50 p-3 [&>svg]:max-h-52 [&>svg]:w-auto"
                      dangerouslySetInnerHTML={{ __html: q.svg_diagram }}
                    />
                  )}

                  <div className="mt-3 grid gap-1.5 text-xs sm:grid-cols-2">
                    <div className="rounded-lg bg-slate-50 px-3 py-2">
                      <span className="font-semibold text-slate-500">
                        Jawaban Anda:{" "}
                      </span>
                      <span className="font-bold text-slate-900">
                        {userKey
                          ? `${userKey}. ${userOpt?.text ?? ""}`
                          : "Tidak dijawab (0)"}
                      </span>
                      {userOpt?.svg_diagram && (
                        <div
                          className="mt-2 flex h-16 w-16 items-center justify-center rounded border border-slate-200 bg-white p-1 [&>svg]:h-full [&>svg]:w-full"
                          dangerouslySetInnerHTML={{
                            __html: userOpt.svg_diagram,
                          }}
                        />
                      )}
                    </div>
                    <div className="rounded-lg bg-emerald-50 px-3 py-2">
                      <span className="font-semibold text-emerald-700">
                        Kunci Terbaik (+{bestOpt.score}):{" "}
                      </span>
                      <span className="font-bold text-emerald-900">
                        {bestOpt.key}. {bestOpt.text}
                      </span>
                      {bestOpt.svg_diagram && (
                        <div
                          className="mt-2 flex h-16 w-16 items-center justify-center rounded border border-emerald-200 bg-white p-1 [&>svg]:h-full [&>svg]:w-full"
                          dangerouslySetInnerHTML={{
                            __html: bestOpt.svg_diagram,
                          }}
                        />
                      )}
                    </div>
                  </div>

                  <div className="mt-3 space-y-2 text-xs leading-relaxed">
                    <div className="rounded-lg bg-slate-50 p-3 text-slate-700">
                      <span className="mb-1 block font-bold text-slate-900">
                        Pembahasan:
                      </span>
                      <MarkdownText content={q.explanation} />
                    </div>
                    <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-950">
                      <Zap className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <div className="min-w-0 flex-1">
                        <span className="mb-1 block font-bold">Trik Cepat:</span>
                        <MarkdownText content={q.fast_trick} />
                      </div>
                    </div>
                  </div>
                </article>
              )
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
