import type { AbilityGroup, QuestionFormat } from "./types";

export interface TiuTopicSpec {
  tag: string;
  ability_group: AbilityGroup;
  question_format: QuestionFormat;
  label: string;
  instruction: string;
}

export const TIU_VERBAL_TOPICS: TiuTopicSpec[] = [
  {
    tag: "VERBAL_SILOGISME_KATEGORIK",
    ability_group: "VERBAL",
    question_format: "TEXT",
    label: "Silogisme Kategorik Berkuantor",
    instruction:
      "Menyimpulkan hubungan semua, sebagian, dan tidak ada dari premis universal serta partikular.",
  },
  {
    tag: "VERBAL_SILOGISME_HIPOTETIS",
    ability_group: "VERBAL",
    question_format: "TEXT",
    label: "Silogisme Hipotetis & Ekuivalensi Logika",
    instruction:
      "Menarik kesimpulan dari implikasi (p -> q), kontraposisi (~q -> ~p), modus ponens/tollens, dan hukum De Morgan.",
  },
  {
    tag: "VERBAL_SILOGISME_MULTI_HOTS",
    ability_group: "VERBAL",
    question_format: "TEXT",
    label: "Silogisme Multi-Premis HOTS",
    instruction:
      "Mengolah 3-4 premis dengan jebakan kata hubung (kecuali, hanya jika, tidak mungkin sekaligus).",
  },
  {
    tag: "VERBAL_ANALITIS_URUTAN_POSISI",
    ability_group: "VERBAL",
    question_format: "TEXT",
    label: "Penalaran Analitis Urutan & Posisi",
    instruction:
      "Menentukan urutan bertingkat, antrean, meja melingkar/persegi, atau posisi bersebelahan/berhadapan. WAJIB memiliki TEPAT 1 konfigurasi valid yang memenuhi semua syarat tanpa kontradiksi.",
  },
  {
    tag: "VERBAL_ANALITIS_JADWAL_KELOMPOK",
    ability_group: "VERBAL",
    question_format: "TEXT",
    label: "Penalaran Analitis Jadwal & Kelompok",
    instruction:
      "Menyusun jadwal kegiatan, pembagian tim, atau penempatan slot dengan syarat konflik maupun kewajiban pasangan. WAJIB konsisten dan memiliki solusi sah.",
  },
  {
    tag: "VERBAL_ANALITIS_SYARAT_TAMBAHAN_HOTS",
    ability_group: "VERBAL",
    question_format: "TEXT",
    label: "Penalaran Analitis Syarat Tambahan (HOTS)",
    instruction:
      "Menentukan kondisi yang pasti benar, pasti salah, atau mungkin benar setelah pertanyaan menambahkan syarat baru.",
  },
  {
    tag: "VERBAL_INDUKTIF_GENERALISASI",
    ability_group: "VERBAL",
    question_format: "TEXT",
    label: "Penalaran Induktif Generalisasi Fakta",
    instruction:
      "Menarik kesimpulan umum terukur dari beberapa fakta/kasus khusus tanpa mengklaim kepastian mutlak.",
  },
  {
    tag: "VERBAL_INDUKTIF_KAUSALITAS_ASUMSI",
    ability_group: "VERBAL",
    question_format: "TEXT",
    label: "Penalaran Induktif Kausalitas & Asumsi",
    instruction:
      "Menentukan hubungan sebab-akibat, korelasi semu, serta pernyataan yang memperkuat, melemahkan, atau menjadi asumsi tersembunyi argumen.",
  },
];

export const TIU_NUMERIK_TOPICS: TiuTopicSpec[] = [
  {
    tag: "NUM_BERHITUNG_CEPAT",
    ability_group: "NUMERIK",
    question_format: "TEXT",
    label: "Berhitung Cepat Standar",
    instruction:
      "Operasi pecahan, desimal, persen, akar, dan pangkat dengan trik faktorisasi, selisih kuadrat, atau pecahan istimewa.",
  },
  {
    tag: "NUM_OPERASI_EKUIVALEN",
    ability_group: "NUMERIK",
    question_format: "EQUIVALENT_OPERATION",
    label: "Mencari Operasi Ekuivalen",
    instruction:
      "Seluruh opsi A-E WAJIB berupa ekspresi operasi hitung matematika (bukan angka tunggal), dengan TEPAT SATU ekspresi bernilai sama persis dengan bentuk operasi pada soal.",
  },
  {
    tag: "NUM_DERET_TUNGGAL_BERTINGKAT",
    ability_group: "NUMERIK",
    question_format: "TEXT",
    label: "Deret Angka Tunggal & Bertingkat",
    instruction:
      "Pola selisih tingkat 1-3, bilangan prima, pangkat +/- n, atau operasi bergantian.",
  },
  {
    tag: "NUM_DERET_LARIK_FIBONACCI",
    ability_group: "NUMERIK",
    question_format: "TEXT",
    label: "Deret Larik Ganda & Fibonacci",
    instruction:
      "Pola 2-3 larik loncat serta barisan hasil jumlah/selisih suku-suku sebelumnya.",
  },
  {
    tag: "NUM_DERET_TABEL_MATRIKS",
    ability_group: "NUMERIK",
    question_format: "MARKDOWN_TABLE",
    label: "Deret Bentuk Tabel / Matriks Angka",
    instruction:
      "Menemukan pola baris/kolom pada tabel Markdown GFM yang valid (setiap baris dipisah newline \\n, BUKAN ||). Rumus pola wajib berlaku konsisten di semua baris.",
  },
  {
    tag: "NUM_PQ_2_VARIABEL",
    ability_group: "NUMERIK",
    question_format: "TEXT",
    label: "Perbandingan Kuantitatif 2 Variabel (P vs Q)",
    instruction:
      "Membandingkan nilai/ekspresi P dan Q berdasarkan syarat pertidaksamaan, domain bilangan (0, negatif, pecahan), luas/keliling, atau persentase perubahan.",
  },
  {
    tag: "NUM_XYZ_3_DATA",
    ability_group: "NUMERIK",
    question_format: "MARKDOWN_TABLE",
    label: "Perbandingan Kuantitatif 3 Data (X, Y, Z)",
    instruction:
      "Menentukan relasi urutan atau perbandingan nilai dari tabel Markdown GFM 3 kolom (X, Y, Z) yang valid dengan newline \\n, sistem persamaan linear, atau perbandingan bertingkat.",
  },
  {
    tag: "NUM_KECUKUPAN_DATA",
    ability_group: "NUMERIK",
    question_format: "DATA_SUFFICIENCY",
    label: "Kecukupan Data (Data Sufficiency)",
    instruction:
      "Menilai kecukupan Pernyataan (1) dan Pernyataan (2) untuk menjawab pertanyaan utama. Gunakan opsi standar kecukupan data A-E (A: (1) saja cukup, B: (2) saja cukup, C: bersama-sama cukup, D: masing-masing cukup, E: tidak cukup).",
  },
  {
    tag: "NUM_CERITA_JKW",
    ability_group: "NUMERIK",
    question_format: "TEXT",
    label: "Soal Cerita Jarak-Kecepatan-Waktu",
    instruction:
      "Berpapasan waktu sama, berpapasan waktu berbeda, atau menyusul.",
  },
  {
    tag: "NUM_CERITA_PERBANDINGAN",
    ability_group: "NUMERIK",
    question_format: "TEXT",
    label: "Soal Cerita Perbandingan",
    instruction:
      "Perbandingan senilai (skala, BBM, produksi) atau berbalik nilai (termasuk proyek terhenti di tengah jalan).",
  },
  {
    tag: "NUM_CERITA_KERJA_GABUNGAN",
    ability_group: "NUMERIK",
    question_format: "TEXT",
    label: "Soal Cerita Kecepatan Kerja Gabungan",
    instruction:
      "Kerja bersama individu, urutan kerja bergantian, atau pipa pengisi dan penguras.",
  },
  {
    tag: "NUM_CERITA_ARITMATIKA_SOSIAL",
    ability_group: "NUMERIK",
    question_format: "TEXT",
    label: "Soal Cerita Aritmatika Sosial",
    instruction:
      "Diskon bertingkat, harga sebelum diskon, bruto-neto-tara, dan untung-rugi bersih.",
  },
  {
    tag: "NUM_CERITA_STAT_HIMPUNAN_PELUANG",
    ability_group: "NUMERIK",
    question_format: "TEXT",
    label: "Soal Cerita Statistika, Himpunan & Peluang",
    instruction:
      "Rata-rata gabungan/perubahan data, diagram Venn, kaidah pencacahan, dan peluang.",
  },
  {
    tag: "NUM_OPTIMASI_KOMBINASI",
    ability_group: "NUMERIK",
    question_format: "TEXT",
    label: "Optimasi Kombinasi",
    instruction:
      "Menentukan pilihan paket, rute, atau pembelian dengan batas anggaran/kapasitas untuk memaksimalkan untung atau menekan biaya.",
  },
];

export function allocateTopics(
  pool: TiuTopicSpec[],
  count: number
): TiuTopicSpec[] {
  const result: TiuTopicSpec[] = [];
  for (let i = 0; i < count; i++) {
    result.push(pool[i % pool.length]);
  }
  return result;
}
