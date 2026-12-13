"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Clock, CheckCircle2, SkipForward, Send } from "lucide-react";
import { MarkdownText } from "@/components/MarkdownText";
import type { OptionKey, Question } from "@/lib/types";

interface CatExamRunnerProps {
  title: string;
  subtitle: string;
  questions: Question[];
  durationSeconds: number;
  onSubmit: (answers: Record<string, OptionKey>) => void;
}

function formatTimer(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(
      2,
      "0"
    )}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function CatExamRunner({
  title,
  subtitle,
  questions,
  durationSeconds,
  onSubmit,
}: CatExamRunnerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, OptionKey>>({});
  const [draftSelection, setDraftSelection] = useState<OptionKey | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(durationSeconds);
  const submittedRef = useRef(false);

  const currentQuestion = questions[currentIndex];

  const goToQuestion = useCallback(
    (nextIndex: number) => {
      const target = questions[nextIndex];
      setCurrentIndex(nextIndex);
      setDraftSelection(target ? (answers[target.id] ?? null) : null);
    },
    [questions, answers]
  );

  const triggerSubmit = useCallback(
    (finalAnswers: Record<string, OptionKey>) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      onSubmit(finalAnswers);
    },
    [onSubmit]
  );

  // Countdown starts immediately once CatExamRunner mounts (questions are ready)
  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (secondsLeft === 0 && !submittedRef.current) {
      triggerSubmit(answers);
    }
  }, [secondsLeft, answers, triggerSubmit]);

  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);
  const unansweredCount = questions.length - answeredCount;

  const handleSaveAndNext = () => {
    if (!currentQuestion) return;
    const updated = draftSelection
      ? { ...answers, [currentQuestion.id]: draftSelection }
      : answers;
    setAnswers(updated);
    if (currentIndex < questions.length - 1) {
      const nextIdx = currentIndex + 1;
      const nextQ = questions[nextIdx];
      setCurrentIndex(nextIdx);
      setDraftSelection(nextQ ? (updated[nextQ.id] ?? null) : null);
    }
  };

  const handleSkip = () => {
    if (currentIndex < questions.length - 1) {
      goToQuestion(currentIndex + 1);
    }
  };

  const handleManualFinish = () => {
    if (!currentQuestion) return;
    const finalAnswers = draftSelection
      ? { ...answers, [currentQuestion.id]: draftSelection }
      : answers;
    triggerSubmit(finalAnswers);
  };

  if (!currentQuestion) return null;

  const isTimeCritical = secondsLeft <= 300;

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Top CAT BKN Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-slate-900 text-white shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-blue-600 px-2 py-0.5 text-xs font-bold uppercase tracking-wider">
                CAT BKN 2026
              </span>
              <h1 className="text-base font-bold sm:text-lg">{title}</h1>
            </div>
            <p className="text-xs text-slate-300">{subtitle}</p>
          </div>

          <div className="flex items-center gap-3">
            <div
              className={`flex items-center gap-2 rounded-lg px-3.5 py-2 font-mono text-base font-bold ${
                isTimeCritical
                  ? "animate-pulse bg-rose-600 text-white"
                  : "bg-slate-800 text-emerald-400"
              }`}
            >
              <Clock className="h-4 w-4" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>

            <button
              type="button"
              onClick={handleManualFinish}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500"
            >
              <Send className="h-4 w-4" />
              Selesai Ujian
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Main Question Area */}
        <section className="lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-slate-900 px-3 py-1 text-sm font-bold text-white">
                  Soal No. {currentIndex + 1} / {questions.length}
                </span>
                <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                  {currentQuestion.category}
                </span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                  {currentQuestion.subtopic}
                </span>
              </div>
              <span
                className={`text-xs font-semibold ${
                  answers[currentQuestion.id]
                    ? "text-emerald-600"
                    : "text-rose-600"
                }`}
              >
                {answers[currentQuestion.id]
                  ? `Tersimpan: ${answers[currentQuestion.id]}`
                  : "Belum Dijawab"}
              </span>
            </div>

            <div className="space-y-4">
              <MarkdownText
                content={currentQuestion.question_text}
                className="text-base text-slate-800"
              />

              {currentQuestion.svg_diagram && (
                <div
                  className="flex justify-center rounded-xl border border-slate-200 bg-slate-50 p-4 [&>svg]:max-h-56 [&>svg]:w-auto"
                  dangerouslySetInnerHTML={{
                    __html: currentQuestion.svg_diagram,
                  }}
                />
              )}

              <div
                className={
                  currentQuestion.options.some((o) => Boolean(o.svg_diagram))
                    ? "grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3 md:grid-cols-5"
                    : "space-y-2.5 pt-2"
                }
              >
                {currentQuestion.options.map((opt) => {
                  const isSelected = draftSelection === opt.key;
                  const hasSvg = Boolean(opt.svg_diagram);
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setDraftSelection(opt.key)}
                      className={`flex ${
                        hasSvg
                          ? "flex-col items-center justify-center gap-2 p-3 text-center"
                          : "w-full items-start gap-3 p-3.5 text-left"
                      } rounded-xl border transition ${
                        isSelected
                          ? "border-blue-600 bg-blue-50/80 ring-2 ring-blue-500/20"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                          isSelected
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {opt.key}
                      </span>
                      {hasSvg && opt.svg_diagram ? (
                        <div
                          className="flex h-20 w-20 items-center justify-center [&>svg]:h-full [&>svg]:w-full"
                          dangerouslySetInnerHTML={{ __html: opt.svg_diagram }}
                        />
                      ) : (
                        <span className="pt-0.5 text-sm leading-relaxed text-slate-800">
                          {opt.text}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={handleSkip}
                disabled={currentIndex === questions.length - 1}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
              >
                <SkipForward className="h-4 w-4" />
                Lewatkan
              </button>

              <button
                type="button"
                onClick={handleSaveAndNext}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                {currentIndex === questions.length - 1
                  ? "Simpan Jawaban"
                  : "Simpan & Lanjutkan"}
              </button>
            </div>
          </div>
        </section>

        {/* Right Navigation Grid */}
        <aside className="lg:col-span-4">
          <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
              Navigasi Nomor Soal
            </h2>

            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 font-semibold text-emerald-700">
                <span className="h-3 w-3 rounded-sm bg-emerald-600" />
                Dijawab: {answeredCount}
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 font-semibold text-rose-700">
                <span className="h-3 w-3 rounded-sm bg-rose-600" />
                Kosong: {unansweredCount}
              </div>
            </div>

            <div className="mt-4 grid max-h-[420px] grid-cols-5 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-6 lg:grid-cols-5">
              {questions.map((q, idx) => {
                const isAnswered = Boolean(answers[q.id]);
                const isActive = idx === currentIndex;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => goToQuestion(idx)}
                    className={`h-9 rounded-lg text-xs font-bold transition ${
                      isAnswered
                        ? "bg-emerald-600 text-white hover:bg-emerald-700"
                        : "bg-rose-600 text-white hover:bg-rose-700"
                    } ${
                      isActive ? "ring-2 ring-slate-900 ring-offset-2" : ""
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
