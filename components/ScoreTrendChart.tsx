"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TryoutSession } from "@/lib/types";

interface ScoreTrendChartProps {
  sessions: TryoutSession[];
  loading: boolean;
  onOpenSession?: (sessionId: string) => void;
}

export function ScoreTrendChart({
  sessions,
  loading,
  onOpenSession,
}: ScoreTrendChartProps) {
  const chartData = sessions.map((s, idx) => ({
    name: `Sesi ${idx + 1}`,
    date: new Date(s.created_at).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
    }),
    SKD: s.skd_total ?? 0,
    SKB: s.skb_score ?? null,
    "Nilai Akhir":
      s.final_weighted_score !== null ? Number(s.final_weighted_score) : null,
  }));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Grafik Tren Nilai Peserta
          </h2>
          <p className="text-sm text-slate-500">
            Perkembangan skor SKD (maks 550), SKB (maks 500), dan Nilai Akhir
            (0–100) per sesi.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
          {sessions.length} Sesi Tersimpan
        </span>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500">
          Memuat riwayat nilai dari Supabase...
        </div>
      ) : sessions.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 text-center">
          <p className="text-sm font-medium text-slate-700">
            Belum ada riwayat tryout untuk email ini.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Mulai ujian pertama Anda untuk melihat grafik perkembangan nilai.
          </p>
        </div>
      ) : (
        <>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 10, right: 16, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: "#475569" }}
                />
                <YAxis
                  yAxisId="left"
                  domain={[0, 550]}
                  tick={{ fontSize: 12, fill: "#475569" }}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[0, 100]}
                  tick={{ fontSize: 12, fill: "#0f766e" }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    borderColor: "#cbd5e1",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="SKD"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="SKB"
                  stroke="#7c3aed"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                  connectNulls
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="Nilai Akhir"
                  stroke="#059669"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Riwayat Sesi (Klik untuk Buka Ulang Pembahasan)
            </h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {sessions
                .slice()
                .reverse()
                .map((session) => (
                  <button
                    key={session.id}
                    type="button"
                    onClick={() => onOpenSession?.(session.id)}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left transition hover:border-blue-300 hover:bg-blue-50/50"
                  >
                    <div>
                      <p className="text-xs font-semibold text-slate-800">
                        {session.jabatan}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {session.instansi} • {session.formasi} •{" "}
                        {new Date(session.created_at).toLocaleString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-blue-700">
                        SKD: {session.skd_total ?? "-"}
                      </p>
                      <p className="text-[11px] font-medium text-emerald-700">
                        {session.final_weighted_score !== null
                          ? `Akhir: ${session.final_weighted_score}`
                          : session.skd_passed_pg
                            ? "Lulus PG"
                            : "Belum PG"}
                      </p>
                    </div>
                  </button>
                ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
