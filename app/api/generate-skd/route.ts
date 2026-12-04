import { NextResponse } from "next/server";
import { generateFiguralMatrixQuestions } from "@/lib/figural-generator";
import { generateQuestionBatch } from "@/lib/gemini";
import { FULL_SKD_COUNTS, QUICK_SKD_COUNTS } from "@/lib/scoring";
import type { FormasiType, OptionKey, Question, TestMode } from "@/lib/types";

export const maxDuration = 120;

interface GenerateSkdBody {
  instansi?: string;
  jabatan?: string;
  formasi?: FormasiType;
  mode?: TestMode;
}

const OPTION_KEYS: OptionKey[] = ["A", "B", "C", "D", "E"];

const ALL_TKP_TOPICS =
  "Pelayanan Publik, Jejaring Kerja, Sosial Budaya, Adaptasi terhadap Perkembangan TIK, Profesionalisme, Anti Radikalisme";

function normalizeAndValidateQuestion(q: Question): Question | null {
  if (
    !q ||
    typeof q.question_text !== "string" ||
    !q.question_text.trim() ||
    !Array.isArray(q.options) ||
    q.options.length !== 5
  ) {
    return null;
  }

  const normalizedOptions = q.options.map((opt, idx) => ({
    ...opt,
    key: OPTION_KEYS[idx],
    text:
      typeof opt.text === "string" && opt.text.trim()
        ? opt.text.trim()
        : `Pilihan ${OPTION_KEYS[idx]}`,
    score: Number.isFinite(Number(opt.score)) ? Number(opt.score) : 0,
    svg_diagram: opt.svg_diagram ?? null,
  }));

  if (q.category === "TWK" || q.category === "TIU") {
    const score5Count = normalizedOptions.filter((o) => o.score === 5).length;
    const only0Or5 = normalizedOptions.every(
      (o) => o.score === 5 || o.score === 0
    );
    if (score5Count !== 1 || !only0Or5) {
      return null;
    }
  }

  if (q.category === "TKP") {
    const scores = normalizedOptions.map((o) => o.score);
    const expectedSet = new Set([1, 2, 3, 4, 5]);
    const validScores =
      scores.length === 5 &&
      new Set(scores).size === 5 &&
      scores.every((s) => expectedSet.has(s));
    if (!validScores) {
      return null;
    }
  }

  const explanation =
    typeof q.explanation === "string" && q.explanation.trim()
      ? q.explanation.trim()
      : "Pembahasan belum tersedia.";

  const fastTrick =
    typeof q.fast_trick === "string" && q.fast_trick.trim()
      ? q.fast_trick.trim()
      : "Eliminasi opsi yang tidak sesuai dengan premis utama atau aturan SKD.";

  return {
    ...q,
    question_text: q.question_text.trim(),
    options: normalizedOptions,
    explanation,
    fast_trick: fastTrick,
    svg_diagram: q.svg_diagram ?? null,
  };
}

export async function POST(request: Request) {
  try {
    let body: GenerateSkdBody = {};
    try {
      body = (await request.json()) as GenerateSkdBody;
    } catch {
      body = {};
    }

    const instansi = body.instansi?.trim() || "Kementerian Hukum";
    const jabatan = body.jabatan?.trim() || "Pranata Komputer Ahli Pertama";
    const formasi = body.formasi || "Umum";
    const mode: TestMode = body.mode === "quick" ? "quick" : "full";

    const counts = mode === "quick" ? QUICK_SKD_COUNTS : FULL_SKD_COUNTS;

    const contextHeader = `Konteks peserta: Instansi "${instansi}", Jabatan "${jabatan}", Formasi "${formasi}". Gunakan Bahasa Indonesia baku sesuai standar CAT BKN CPNS 2026 (KepmenPANRB Nomor 674 Tahun 2026). Setiap soal wajib memiliki tepat 5 opsi (A, B, C, D, E) dengan teks opsi jelas, posisi kunci jawaban diacak, pembahasan runtut, dan fast_trick (<30 detik).`;

    const buildTwkPrompt = (count: number, focus: string) =>
      `${contextHeader}
Buat tepat ${count} soal SKD kategori TWK (Tes Wawasan Kebangsaan) berstandar HOTS KepmenPANRB Nomor 674 Tahun 2026 dengan subtopik ${focus}.
ATURAN KUALITAS SOAL TWK 2026:
- DILARANG membuat soal hafalan dangkal (seperti tanggal lahir tokoh atau nomor pasal tanpa konteks kasus).
- Wajib berbentuk studi kasus/implementasi nilai: Nasionalisme, Integritas, Bela Negara, Empat Konsensus Kebangsaan (Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika), serta Bahasa Indonesia (penggunaan bahasa Indonesia yang baik dan benar untuk memahami, mengevaluasi, dan merefleksikan informasi).
- Opsi pengecoh harus logis dan relevan dengan konteks kasus.
Aturan skor: tepat 1 opsi paling tepat diberi score = 5, dan 4 opsi lainnya diberi score = 0.
Isi field category = "TWK", svg_diagram = null pada soal dan opsi.`;

    const buildTiuVerbalPrompt = (count: number) =>
      `${contextHeader}
Buat tepat ${count} soal SKD kategori TIU (Tes Intelegensia Umum) bagian VERBAL sesuai KepmenPANRB Nomor 674 Tahun 2026:
- Cakup submateri: Penalaran Induktif (WAJIB ada; DILARANG membuat soal Analogi Kata), Silogisme, dan Penalaran Analitis (urutan, penjadwalan, atau penempatan).
ATURAN KETAT PENALARAN ANALITIS & VERIFIKASI LOGIKA (WAJIB DIPATUHI):
1. Khusus soal Penalaran Analitis: tentukan dulu SATU urutan/penempatan final yang sah secara mutlak, lalu susun syarat sedemikian rupa sehingga HANYA ADA SATU susunan yang memenuhi seluruh syarat tanpa ambiguitas atau solusi ganda.
2. Uji satu per satu seluruh syarat (syarat 1, 2, 3, dst.) pada opsi ber-score = 5 untuk memastikan 0 pelanggaran, dan pastikan tiap opsi pengecoh (score = 0) melanggar minimal satu syarat secara nyata.
3. Pada awal field "explanation", tulis pembuktian/simulasi urutan atau aturan inferensi secara eksplisit langkah demi langkah sebelum menyebut huruf/teks opsi jawaban.
4. DILARANG menulis kalimat ragu atau ralat bertele-tele.
5. Beri score = 5 HANYA pada 1 opsi yang identik dengan hasil akhir pembuktian di "explanation", dan score = 0 pada 4 opsi lainnya.
Isi field category = "TIU", svg_diagram = null pada soal dan opsi.`;

    const buildTiuNumerikPrompt = (count: number) =>
      `${contextHeader}
Buat tepat ${count} soal SKD kategori TIU (Tes Intelegensia Umum) bagian NUMERIK sesuai KepmenPANRB Nomor 674 Tahun 2026:
- Cakup submateri: Berhitung (pecahan, desimal, persentase, aljabar/pangkat/akar), Deret Angka (pola larik/bertingkat/selang-seling/tabel), Perbandingan Kuantitatif (perbandingan dua atau tiga data kuantitatif), dan Soal Cerita (kecepatan, perbandingan berbalik nilai, proporsi, atau peluang/kombinasi).
ATURAN KETAT HITUNGAN & TANDA NEGATIF (WAJIB DIPATUHI):
1. Selesaikan perhitungan langkah demi langkah secara eksplisit di awal "explanation" SEBELUM menyusun "options".
2. Periksa ulang tanda negatif, perkalian dua bilangan negatif, dan perpangkatan (contoh: (-2)^2 = +4, -3 * 5 * (-2) = +30).
3. Pastikan hasil akhir perhitungan pada "explanation" SAMA PERSIS dengan teks pada 1 opsi yang diberi score = 5, dan 4 opsi pengecoh memiliki nilai berbeda (score = 0).
Isi field category = "TIU", svg_diagram = null pada soal dan opsi.`;

    const buildTkpPrompt = (count: number, focus: string) =>
      `${contextHeader}
Buat tepat ${count} soal SKD kategori TKP (Tes Karakteristik Pribadi) tingkat SULIT / DILEMATIS sesuai KepmenPANRB Nomor 674 Tahun 2026 dengan subtopik ${focus}.
ATURAN TINGKAT KESULITAN TKP:
- Buat skenario dilema kerja/pelayanan publik yang realistis (konflik tenggat waktu, keterbatasan sumber daya, koordinasi tim, atau situasi lintas budaya/digital).
- SELURUH 5 opsi harus sopan, profesional, dan masuk akal — JANGAN buat opsi yang jelas-jelas kasar, malas, atau menolak mentah-mentah.
- Tiap soal WAJIB memiliki skor berbeda di antara 5 opsi: tepat satu opsi bernilai 5, satu bernilai 4, satu bernilai 3, satu bernilai 2, dan satu bernilai 1.
- Skor 5 mencerminkan sikap paling konstruktif, proaktif, kolaboratif, dan sesuai prinsip kerja ASN.
- Acak posisi tiap skor di antara A, B, C, D, E.
- Isi category = "TKP", svg_diagram = null pada soal dan opsi.`;

    let batches: Promise<Question[]>[];
    let figuralQuestions: Question[];

    if (mode === "quick") {
      batches = [
        generateQuestionBatch(
          buildTwkPrompt(
            counts.TWK,
            "Nasionalisme, Integritas, Bela Negara, Empat Konsensus Kebangsaan, dan Bahasa Indonesia"
          ),
          "TWK",
          "twk",
          1
        ),
        generateQuestionBatch(buildTiuVerbalPrompt(1), "TIU", "tiu", 1),
        generateQuestionBatch(buildTiuNumerikPrompt(1), "TIU", "tiu", 2),
        generateQuestionBatch(
          buildTkpPrompt(counts.TKP, ALL_TKP_TOPICS),
          "TKP",
          "tkp",
          1
        ),
      ];
      figuralQuestions = generateFiguralMatrixQuestions(2, 3);
    } else {
      batches = [
        generateQuestionBatch(
          buildTwkPrompt(15, "Nasionalisme, Integritas, dan Bela Negara"),
          "TWK",
          "twk",
          1
        ),
        generateQuestionBatch(
          buildTwkPrompt(
            15,
            "Empat Konsensus Kebangsaan dan Bahasa Indonesia"
          ),
          "TWK",
          "twk",
          16
        ),
        generateQuestionBatch(buildTiuVerbalPrompt(12), "TIU", "tiu", 1),
        generateQuestionBatch(buildTiuNumerikPrompt(14), "TIU", "tiu", 13),
        generateQuestionBatch(
          buildTkpPrompt(15, "Pelayanan Publik dan Jejaring Kerja"),
          "TKP",
          "tkp",
          1
        ),
        generateQuestionBatch(
          buildTkpPrompt(15, "Sosial Budaya dan Adaptasi terhadap Perkembangan TIK"),
          "TKP",
          "tkp",
          16
        ),
        generateQuestionBatch(
          buildTkpPrompt(15, "Profesionalisme dan Anti Radikalisme"),
          "TKP",
          "tkp",
          31
        ),
      ];
      figuralQuestions = generateFiguralMatrixQuestions(9, 27);
    }

    const results = await Promise.all(batches);
    const validatedFlat = results
      .flat()
      .map(normalizeAndValidateQuestion)
      .filter((q): q is Question => q !== null);

    const validatedFigural = figuralQuestions
      .map(normalizeAndValidateQuestion)
      .filter((q): q is Question => q !== null);

    const twkQuestions = validatedFlat.filter((q) => q.category === "TWK");
    const tiuQuestions = [
      ...validatedFlat.filter((q) => q.category === "TIU"),
      ...validatedFigural,
    ];
    const tkpQuestions = validatedFlat.filter((q) => q.category === "TKP");

    if (
      twkQuestions.length !== counts.TWK ||
      tiuQuestions.length !== counts.TIU ||
      tkpQuestions.length !== counts.TKP
    ) {
      console.warn("SKD count mismatch after validation:", {
        mode,
        expected: counts,
        actual: {
          TWK: twkQuestions.length,
          TIU: tiuQuestions.length,
          TKP: tkpQuestions.length,
        },
      });
    }

    const questions = [...twkQuestions, ...tiuQuestions, ...tkpQuestions];

    return NextResponse.json({ questions, mode });
  } catch (error) {
    console.error("Error generating SKD:", error);
    const message =
      error instanceof Error ? error.message : "Gagal men-generate soal SKD.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}