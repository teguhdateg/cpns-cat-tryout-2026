import { NextResponse } from "next/server";
import { Type, type Schema } from "@google/genai";
import { getGeminiClient, getGeminiModel } from "@/lib/gemini";
import type { StudyRecommendation, SubtopicStat } from "@/lib/types";

interface RecommendationRequestBody {
  instansi: string;
  jabatan: string;
  formasi: string;
  skdTwk?: number;
  skdTiu?: number;
  skdTkp?: number;
  skdTotal: number;
  skbScore: number;
  finalWeightedScore: number;
  weakSubtopics: SubtopicStat[];
}

const RECOMMENDATION_SCHEMA: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      category: {
        type: Type.STRING,
        enum: ["TWK", "TIU", "TKP", "SKB"],
      },
      subtopic: { type: Type.STRING },
      accuracy_pct: { type: Type.NUMBER },
      priority: { type: Type.STRING, enum: ["Tinggi", "Sedang", "Rendah"] },
      reason: { type: Type.STRING },
      action_items: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
      },
    },
    required: [
      "category",
      "subtopic",
      "accuracy_pct",
      "priority",
      "reason",
      "action_items",
    ],
  },
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RecommendationRequestBody;
    const ai = getGeminiClient();

    const weakListText = (body.weakSubtopics || [])
      .map(
        (s) =>
          `- [${s.category}] ${s.subtopic}: akurasi ${s.accuracyPct}% (${s.correctOrMax}/${s.total} tepat)`
      )
      .join("\n");

    const prompt = `Anda adalah mentor persiapan CPNS 2026.
Peserta melamar pada Instansi "${body.instansi}", Jabatan "${body.jabatan}", Formasi "${body.formasi}".
Hasil tryout lengkap (SKD + SKB):
- Skor SKD: ${body.skdTotal} / 550 (TWK: ${body.skdTwk ?? "-"}, TIU: ${body.skdTiu ?? "-"}, TKP: ${body.skdTkp ?? "-"})
- Skor SKB: ${body.skbScore} / 500
- Nilai Gabungan Akhir: ${body.finalWeightedScore} / 100

Berikut subtopik dengan akurasi terendah dari SKD maupun SKB:
${weakListText || "- Umum: akurasi rendah pada beberapa materi inti"}

WAJIB: Susun daftar materi prioritas untuk KEDUA tahap ujian (minimal 3 materi dari SKD [TWK/TIU/TKP] dan minimal 3 materi dari SKB) berdasarkan subtopik di atas agar nilai SKD dan SKB meningkat pada ujian berikutnya. Untuk setiap item, isi category ("TWK", "TIU", "TKP", atau "SKB"), alasan singkat, dan 2-3 langkah belajar konkret (action_items) dalam Bahasa Indonesia.`;

    const response = await ai.models.generateContent({
      model: getGeminiModel(),
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: RECOMMENDATION_SCHEMA,
        temperature: 0.5,
      },
    });

    const recommendations = JSON.parse(
      response.text || "[]"
    ) as StudyRecommendation[];

    return NextResponse.json({ recommendations });
  } catch (error) {
    console.error("Error generating study recommendations:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Gagal menyusun rekomendasi belajar.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
