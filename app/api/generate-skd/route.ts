import { NextResponse } from "next/server";
import { generateFiguralMatrixQuestions } from "@/lib/figural-generator";
import { generateQuestionBatch } from "@/lib/gemini";
import { FULL_SKD_COUNTS, QUICK_SKD_COUNTS } from "@/lib/scoring";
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
    const instansi = body.instansi?.trim() || "Kementerian Hukum";
    const jabatan = body.jabatan?.trim() || "Pranata Komputer Ahli Pertama";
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

    const buildTiuVerbalPrompt = (count: number) =>
      `${contextHeader}
Buat tepat ${count} soal SKD kategori TIU (Tes Intelegensia Umum) bagian VERBAL sesuai KepmenPANRB Nomor 674 Tahun 2026:
1. Penalaran Induktif (DILARANG membuat soal Analogi Kata; wajib berupa penarikan kesimpulan umum/generalisasi/kausalitas dari beberapa premis/fakta khusus).
2. Silogisme Kompleks (minimal 3 premis atau gabungan kuantor universal/partikular, implikasi majemuk, kontraposisi, atau ekuivalensi logika).
3. Penalaran Analitis Kompleks (kasus urutan/penjadwalan/penempatan 5–6 entitas dengan 3–5 syarat bersyarat dan pengecualian).
Aturan skor: jawaban benar diberi score = 5, 4 opsi lainnya score = 0.
Isi field category = "TIU", svg_diagram = null pada soal dan opsi.`;

    const buildTiuNumerikPrompt = (count: number) =>
      `${contextHeader}
Buat tepat ${count} soal SKD kategori TIU (Tes Intelegensia Umum) bagian NUMERIK:
- Berhitung cepat aljabar/pecahan/persentase, Deret Angka bertingkat/campuran, Perbandingan Kuantitatif (hubungan P dan Q), serta Soal Cerita (kecepatan, perbandingan berbalik nilai, peluang/kombinasi sederhana).
ATURAN KETAT HITUNGAN & TANDA NEGATIF (WAJIB DIPATUHI):
1. Tulis perhitungan langkah demi langkah secara eksplisit di field "explanation" TERLEBIH DAHULU sebelum menyusun "options".
2. Periksa ulang tanda negatif & kuadrat (contoh: (-2)^2 = +4, bukan -4; -3*(5)*(-2) = +30).
3. Pastikan hasil akhir perhitungan pada "explanation" BENAR-BENAR SAMA PERSIS dengan teks pada satu opsi yang diberi score = 5, dan 4 opsi pengecoh memiliki nilai berbeda (score = 0).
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
      batches = [
        generateQuestionBatch(
          buildTwkPrompt(counts.TWK, "Nasionalisme, Integritas, Pilar Negara, Bela Negara"),
          "TWK",
          "twk",
          1
        ),
        generateQuestionBatch(
          buildTiuVerbalPrompt(1),
          "TIU",
          "tiu",
          1
        ),
        generateQuestionBatch(
          buildTiuNumerikPrompt(1),
          "TIU",
          "tiu",
          2
        ),
        generateQuestionBatch(
          buildTkpPrompt(counts.TKP, "Pelayanan Publik, Jejaring Kerja, Profesionalisme, Anti Radikalisme"),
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
          buildTwkPrompt(15, "Pilar Negara (Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika) dan Bahasa Indonesia"),
          "TWK",
          "twk",
          16
        ),
        generateQuestionBatch(
          buildTiuVerbalPrompt(12),
          "TIU",
          "tiu",
          1
        ),
        generateQuestionBatch(
          buildTiuNumerikPrompt(14),
          "TIU",
          "tiu",
          13
        ),
        generateQuestionBatch(
          buildTkpPrompt(15, "Pelayanan Publik dan Jejaring Kerja"),
          "TKP",
          "tkp",
          1
        ),
        generateQuestionBatch(
          buildTkpPrompt(15, "Sosial Budaya dan Teknologi Informasi & Komunikasi (TIK)"),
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
