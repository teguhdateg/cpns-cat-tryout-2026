import { NextResponse } from "next/server";
import { generateQuestionBatch } from "@/lib/gemini";
import { FULL_SKB_COUNT, QUICK_SKB_COUNT } from "@/lib/scoring";
import { getSkbKisiForJabatan } from "@/lib/sscasn-catalog";
import type { FormasiType, TestMode } from "@/lib/types";

export const maxDuration = 120;

interface GenerateSkbBody {
  instansi?: string;
  jabatan?: string;
  formasi?: FormasiType;
  mode?: TestMode;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as GenerateSkbBody;
    const instansi =
      body.instansi?.trim() ||
      "Badan Pengawasan Keuangan dan Pembangunan (BPKP)";
    const jabatan =
      body.jabatan?.trim() ||
      "Auditor Ahli Pertama (Rumpun Teknologi Informasi)";
    const formasi = body.formasi || "Umum";
    const mode: TestMode = body.mode === "quick" ? "quick" : "full";

    const totalCount = mode === "quick" ? QUICK_SKB_COUNT : FULL_SKB_COUNT;
    const batchSize = totalCount / 2;

    const { kisiBatch1, kisiBatch2 } = getSkbKisiForJabatan(jabatan, instansi);

    const buildPrompt = (count: number, focus: string) =>
      `Anda adalah penyusun soal CAT SKB CPNS 2026 standar KemenPAN-RB/BKN.
Target peserta: Instansi "${instansi}", Jabatan "${jabatan}", Formasi "${formasi}".
Buat tepat ${count} soal SKB kategori "SKB" sesuai kisi-kisi CPNS 2026 dengan fokus: ${focus}.
Aturan wajib:
- Setiap soal memiliki tepat 5 opsi (A, B, C, D, E).
- 1 jawaban paling tepat memiliki score = 5, 4 opsi lain memiliki score = 0.
- Sertakan subtopic yang spesifik, explanation yang ringkas & akurat, serta fast_trick untuk menjawab cepat.
- Isi category = "SKB" dan svg_diagram = null (atau SVG arsitektur/topologi sederhana jika relevan).
- Buat teks soal, opsi, dan pembahasan ringkas namun padat agar seluruh ${count} soal selesai dengan lengkap.`;

    const [batch1, batch2] = await Promise.all([
      generateQuestionBatch(buildPrompt(batchSize, kisiBatch1), "SKB", "skb", 1),
      generateQuestionBatch(
        buildPrompt(batchSize, kisiBatch2),
        "SKB",
        "skb",
        batchSize + 1
      ),
    ]);

    const questions = [...batch1, ...batch2];

    return NextResponse.json({ questions, mode });
  } catch (error) {
    console.error("Error generating SKB:", error);
    const message =
      error instanceof Error ? error.message : "Gagal men-generate soal SKB.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
