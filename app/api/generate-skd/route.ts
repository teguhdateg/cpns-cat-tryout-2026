import { NextResponse } from "next/server";
import { generateFiguralQuestions } from "@/lib/figural-generator";
import { generateQuestionBatch } from "@/lib/gemini";
import { FULL_SKD_COUNTS, QUICK_SKD_COUNTS } from "@/lib/scoring";
import {
  allocateTopics,
  TIU_NUMERIK_TOPICS,
  TIU_VERBAL_TOPICS,
  type TiuTopicSpec,
} from "@/lib/tiu-taxonomy";
import type { FormasiType, Question, TestMode } from "@/lib/types";

export const maxDuration = 120;

interface GenerateSkdBody {
  instansi?: string;
  jabatan?: string;
  formasi?: FormasiType;
  mode?: TestMode;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as GenerateSkdBody;
    const instansi =
      body.instansi?.trim() ||
      "Badan Pengawasan Keuangan dan Pembangunan (BPKP)";
    const jabatan =
      body.jabatan?.trim() ||
      "Auditor Ahli Pertama (Rumpun Teknologi Informasi)";
    const formasi = body.formasi || "Umum";
    const mode: TestMode = body.mode === "quick" ? "quick" : "full";

    const counts = mode === "quick" ? QUICK_SKD_COUNTS : FULL_SKD_COUNTS;

    const contextHeader = `Konteks peserta: Instansi "${instansi}", Jabatan "${jabatan}", Formasi "${formasi}". Gunakan Bahasa Indonesia baku sesuai standar CAT BKN CPNS 2026 (KepmenPANRB Nomor 674 Tahun 2026). Setiap soal wajib memiliki tepat 5 opsi (A, B, C, D, E) dengan posisi kunci jawaban diacak, pembahasan jelas, dan fast_trick (<30 detik).`;

    const buildTwkPrompt = (count: number, focus: string) =>
      `${contextHeader}
Buat tepat ${count} soal SKD kategori TWK (Tes Wawasan Kebangsaan) berstandar HOTS KepmenPANRB Nomor 674 Tahun 2026 dengan subtopik ${focus}.
ATURAN KUALITAS SOAL TWK 2026:
- DILARANG membuat soal hafalan dangkal (misalnya sekadar menanyakan tanggal lahir tokoh atau nomor pasal tanpa konteks kasus).
- Wajib berbentuk studi kasus/implementasi nilai (Nasionalisme, Integritas, Bela Negara, Pilar Negara, serta Bahasa Indonesia efektif/kalimat baku sesuai konteks kedinasan).
- Opsi pengecoh harus logis dan relevan dengan kasus.
Aturan skor: jawaban paling tepat diberi score = 5, 4 opsi lainnya diberi score = 0.
Isi field category = "TWK", svg_diagram = null pada soal dan opsi.`;

    const formatSlotMap = (slots: TiuTopicSpec[]) =>
      slots
        .map(
          (s, idx) =>
            `Slot ${idx + 1}: topic_tag="${s.tag}", ability_group="${s.ability_group}", question_format="${s.question_format}" -> ${s.label}: ${s.instruction}`
        )
        .join("\n");

    const buildTiuVerbalPrompt = (slots: TiuTopicSpec[]) =>
      `${contextHeader}
Buat tepat ${slots.length} soal SKD kategori TIU (Tes Intelegensia Umum) bagian VERBAL sesuai KepmenPANRB Nomor 674 Tahun 2026 (DILARANG membuat soal Analogi Kata).
PETA SLOT WAJIB (1 soal per slot, isi topic_tag, ability_group, question_format sesuai slot):
${formatSlotMap(slots)}

ATURAN KETAT LOGIKA & EXPLANATION:
1. Untuk soal Analitis (urutan/jadwal/posisi), bedakan tegas antara "tepat di sebelah kiri/kanan" (|posA - posB| = 1) vs "di sebelah kiri/kanan" (posA < posB atau posA > posB).
2. Simulasikan semua kemungkinan dan pastikan terdapat TEPAT 1 konfigurasi yang memenuhi SELURUH syarat tanpa kontradiksi. Di dalam "explanation", tuliskan susunan final secara eksplisit dengan format Nama(Nomor), misalnya R(1), P(2), Q(3), S(4), T(5), lalu verifikasi setiap syarat satu per satu.
3. Tulis "explanation" secara ringkas, runtut, deterministik, dan 100% konsisten dengan opsi score = 5. DILARANG menulis jejak coba-coba ("mari coba", "salah di...", "tunggu", "penyesuaian teks opsi").
Aturan skor: jawaban benar diberi score = 5, 4 opsi lainnya score = 0.
Isi field category = "TIU", svg_diagram = null pada soal dan opsi.`;

    const buildTiuNumerikPrompt = (slots: TiuTopicSpec[]) =>
      `${contextHeader}
Buat tepat ${slots.length} soal SKD kategori TIU (Tes Intelegensia Umum) bagian NUMERIK sesuai KepmenPANRB Nomor 674 Tahun 2026.
PETA SLOT WAJIB (1 soal per slot, isi topic_tag, ability_group, question_format sesuai slot):
${formatSlotMap(slots)}

ATURAN KETAT HITUNGAN, TABEL MARKDOWN & EXPLANATION:
1. Tulis "explanation" TERLEBIH DAHULU sebelum "options", secara ringkas, runtut, dan deterministik. DILARANG KERAS menulis draf trial-and-error ("Mari uji pola lain...", "(salah)", "tidak bulat", "sisa penyesuaian", "tunggu", atau "penyesuaian teks opsi") di dalam "explanation" maupun "fast_trick".
2. Periksa ulang tanda negatif & kuadrat (contoh: (-2)^2 = +4, -3*(5)*(-2) = +30).
3. Untuk Matriks Angka / Deret Tabel (NUM_DERET_TABEL_MATRIKS): WAJIB sertakan minimal 3 baris contoh lengkap sebelum baris target (X), dan gunakan SATU rumus eksplisit yang konsisten di seluruh baris (misal X = a*A + b*B + c dengan konstanta c yang SAMA di semua baris, bukan berubah-ubah per baris).
4. Jika soal menggunakan tabel Markdown GFM (seperti NUM_DERET_TABEL_MATRIKS atau NUM_XYZ_3_DATA), setiap baris tabel WAJIB dipisahkan dengan newline (\\n), diawali dan diakhiri | per baris, serta menyertakan baris separator | --- | --- |. DILARANG KERAS menggunakan || sebagai pemisah baris.
Isi field category = "TIU", svg_diagram = null pada soal dan opsi.`;

    const buildTkpPrompt = (count: number, focus: string) =>
      `${contextHeader}
Buat tepat ${count} soal SKD kategori TKP (Tes Karakteristik Pribadi) tingkat SULIT / DILEMATIS dengan subtopik ${focus}.
ATURAN TINGKAT KESULITAN TKP:
- Buat skenario dilema birokrasi/pelayanan publik yang realistis (konflik tenggat waktu, keterbatasan anggaran, rekan kerja senior, atau permintaan mendadak pimpinan/masyarakat).
- SELURUH 5 opsi (skor 5, 4, 3, 2, 1) harus terdengar sopan, profesional, bertanggung jawab, dan masuk akal — JANGAN buat opsi yang jelas-jelas buruk, kasar, malas, atau menolak mentah-mentah agar peserta tidak mudah menebak.
- Pembeda skor 5 vs 4 vs 3 harus halus: skor 5 menunjukkan inisiatif proaktif + solusi sistemik + kolaborasi + kepatuhan penuh nilai ASN BerAKHLAK; skor 4 baik namun cenderung reaktif/individual; skor 3 standar minimum SOP.
- Acak posisi kunci skor 5 di antara A, B, C, D, E.
- Isi category = "TKP", svg_diagram = null pada soal dan opsi.`;

    let batches: Promise<Question[]>[];
    let figuralQuestions: Question[];

    if (mode === "quick") {
      const verbalSlots = allocateTopics(TIU_VERBAL_TOPICS, 1);
      const numerikSlots = allocateTopics(TIU_NUMERIK_TOPICS, 1);
      batches = [
        generateQuestionBatch(
          buildTwkPrompt(
            counts.TWK,
            "Nasionalisme, Integritas, Pilar Negara, Bela Negara"
          ),
          "TWK",
          "twk",
          1,
          counts.TWK
        ),
        generateQuestionBatch(
          buildTiuVerbalPrompt(verbalSlots),
          "TIU",
          "tiu",
          1,
          1
        ),
        generateQuestionBatch(
          buildTiuNumerikPrompt(numerikSlots),
          "TIU",
          "tiu",
          2,
          1
        ),
        generateQuestionBatch(
          buildTkpPrompt(
            counts.TKP,
            "Pelayanan Publik, Jejaring Kerja, Profesionalisme, Anti Radikalisme"
          ),
          "TKP",
          "tkp",
          1,
          counts.TKP
        ),
      ];
      figuralQuestions = generateFiguralQuestions(2, 3);
    } else {
      const verbalSlots = allocateTopics(TIU_VERBAL_TOPICS, 12);
      const numerikSlots = allocateTopics(TIU_NUMERIK_TOPICS, 14);
      batches = [
        generateQuestionBatch(
          buildTwkPrompt(15, "Nasionalisme, Integritas, dan Bela Negara"),
          "TWK",
          "twk",
          1,
          15
        ),
        generateQuestionBatch(
          buildTwkPrompt(
            15,
            "Pilar Negara (Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika) dan Bahasa Indonesia"
          ),
          "TWK",
          "twk",
          16,
          15
        ),
        generateQuestionBatch(
          buildTiuVerbalPrompt(verbalSlots),
          "TIU",
          "tiu",
          1,
          12
        ),
        generateQuestionBatch(
          buildTiuNumerikPrompt(numerikSlots),
          "TIU",
          "tiu",
          13,
          14
        ),
        generateQuestionBatch(
          buildTkpPrompt(15, "Pelayanan Publik dan Jejaring Kerja"),
          "TKP",
          "tkp",
          1,
          15
        ),
        generateQuestionBatch(
          buildTkpPrompt(
            15,
            "Sosial Budaya dan Teknologi Informasi & Komunikasi (TIK)"
          ),
          "TKP",
          "tkp",
          16,
          15
        ),
        generateQuestionBatch(
          buildTkpPrompt(15, "Profesionalisme dan Anti Radikalisme"),
          "TKP",
          "tkp",
          31,
          15
        ),
      ];
      figuralQuestions = generateFiguralQuestions(9, 27);
    }

    const results = await Promise.all(batches);
    const flatResults = results.flat();
    const twkQuestions = flatResults.filter((q) => q.category === "TWK");
    const tiuQuestions = [
      ...flatResults.filter((q) => q.category === "TIU"),
      ...figuralQuestions,
    ];
    const tkpQuestions = flatResults.filter((q) => q.category === "TKP");
    const questions = [...twkQuestions, ...tiuQuestions, ...tkpQuestions];

    return NextResponse.json({ questions, mode });
  } catch (error) {
    console.error("Error generating SKD:", error);
    const message =
      error instanceof Error ? error.message : "Gagal men-generate soal SKD.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
