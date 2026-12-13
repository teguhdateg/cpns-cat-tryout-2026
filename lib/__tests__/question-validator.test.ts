import { describe, expect, it } from "vitest";
import {
  sanitizeMarkdownTables,
  validateAnalyticalQuestion,
  validateNumericMatrixQuestion,
  validateQuestion,
} from "../question-validator";
import type { Question } from "../types";

const BASE_OPTIONS: Question["options"] = [
  { key: "A", text: "10", score: 0 },
  { key: "B", text: "37", score: 5 },
  { key: "C", text: "39", score: 0 },
  { key: "D", text: "41", score: 0 },
  { key: "E", text: "45", score: 0 },
];

describe("sanitizeMarkdownTables", () => {
  it("converts broken || row delimiters into newline-separated GFM rows", () => {
    const broken =
      "| A | B | X | | :---: | :---: | :---: | || 4 | 5 | 27 || 6 | 3 | 21 |";
    const fixed = sanitizeMarkdownTables(broken);
    expect(fixed).toContain("\n|");
    expect(fixed).not.toContain("||");
  });
});

describe("validateNumericMatrixQuestion", () => {
  it("rejects Matriks Angka with fewer than 3 example rows before target X", () => {
    const invalidMatrix: Question = {
      id: "tiu-47",
      category: "TIU",
      subtopic: "Matriks Angka",
      topic_tag: "NUM_DERET_TABEL_MATRIKS",
      ability_group: "NUMERIK",
      question_format: "MARKDOWN_TABLE",
      question_text:
        "Perhatikan tabel matriks angka berikut:\n| A | B | X |\n| --- | --- | --- |\n| 4 | 5 | 27 |\n| 6 | 3 | 21 |\n| 5 | 7 | X |",
      options: BASE_OPTIONS,
      explanation: "Pola: (4*5)+7=27.",
      fast_trick: "Gunakan rumus baris.",
    };

    const res = validateNumericMatrixQuestion(invalidMatrix);
    expect(res.valid).toBe(false);
    expect(res.reason).toContain("minimal 3 baris contoh");
  });

  it("accepts Matriks Angka with 3+ example rows and clean explanation", () => {
    const validMatrix: Question = {
      id: "tiu-47",
      category: "TIU",
      subtopic: "Matriks Angka",
      topic_tag: "NUM_DERET_TABEL_MATRIKS",
      ability_group: "NUMERIK",
      question_format: "MARKDOWN_TABLE",
      question_text:
        "Perhatikan tabel matriks angka berikut:\n| A | B | X |\n| --- | --- | --- |\n| 4 | 5 | 25 |\n| 6 | 3 | 23 |\n| 2 | 8 | 21 |\n| 5 | 7 | X |",
      options: [
        { key: "A", text: "35", score: 0 },
        { key: "B", text: "40", score: 5 },
        { key: "C", text: "42", score: 0 },
        { key: "D", text: "44", score: 0 },
        { key: "E", text: "48", score: 0 },
      ],
      explanation:
        "Rumus konsisten di setiap baris: X = (A * B) + 5. Baris 1: 20+5=25. Baris 2: 18+5=23. Baris 3: 16+5=21. Baris 4: (5*7)+5=40.",
      fast_trick: "Kalikan A dan B lalu tambah 5.",
    };

    expect(validateQuestion(validMatrix, "TIU").valid).toBe(true);
  });

  it("rejects trial-and-error phrasing in explanation", () => {
    const noisy: Question = {
      id: "tiu-47",
      category: "TIU",
      subtopic: "Matriks Angka",
      topic_tag: "NUM_DERET_TABEL_MATRIKS",
      question_format: "MARKDOWN_TABLE",
      question_text:
        "| A | B | X |\n| --- | --- | --- |\n| 4 | 5 | 25 |\n| 6 | 3 | 23 |\n| 2 | 8 | 21 |\n| 5 | 7 | X |",
      options: BASE_OPTIONS,
      explanation:
        "Baris 1: 4*4+5=21 (salah). Mari uji pola lain: tidak bulat.",
      fast_trick: "Kalikan A dan B.",
    };

    const res = validateQuestion(noisy, "TIU");
    expect(res.valid).toBe(false);
  });
});

describe("validateAnalyticalQuestion", () => {
  it("rejects contradictory adjacency like S(4) next to Q(3) when S tidak berada di sebelah Q", () => {
    const contradictory: Question = {
      id: "tiu-42",
      category: "TIU",
      subtopic: "Penalaran Analitis Urutan & Posisi",
      topic_tag: "VERBAL_ANALITIS_URUTAN_POSISI",
      question_text:
        "Lima ruang server (P, Q, R, S, T) berjajar nomor 1 sampai 5. Ruang S tidak berada di sebelah ruang Q. Ruang server yang terletak di nomor 3 adalah:",
      options: [
        { key: "A", text: "P", score: 0 },
        { key: "B", text: "Q", score: 5 },
        { key: "C", text: "R", score: 0 },
        { key: "D", text: "S", score: 0 },
        { key: "E", text: "T", score: 0 },
      ],
      explanation: "Urutan lengkap: R(1), P(2), Q(3), S(4), T(5). Jadi nomor 3 adalah Q.",
      fast_trick: "Slot 3 diisi oleh Q.",
    };

    const res = validateAnalyticalQuestion(contradictory);
    expect(res.valid).toBe(false);
    expect(res.reason).toContain("Pelanggaran syarat");
  });

  it("accepts consistent analytical arrangement matching slot and score=5 option", () => {
    const valid: Question = {
      id: "tiu-42",
      category: "TIU",
      subtopic: "Penalaran Analitis Urutan & Posisi",
      topic_tag: "VERBAL_ANALITIS_URUTAN_POSISI",
      question_text:
        "Lima ruang server (P, Q, R, S, T) berjajar nomor 1 sampai 5. Ruang S tidak berada di sebelah ruang Q. Ruang server yang terletak di nomor 3 adalah:",
      options: [
        { key: "A", text: "P", score: 0 },
        { key: "B", text: "Q", score: 5 },
        { key: "C", text: "R", score: 0 },
        { key: "D", text: "S", score: 0 },
        { key: "E", text: "T", score: 0 },
      ],
      explanation: "Urutan lengkap: S(1), P(2), Q(3), R(4), T(5). Jadi nomor 3 adalah Q.",
      fast_trick: "Slot 3 diisi oleh Q.",
    };

    expect(validateQuestion(valid, "TIU").valid).toBe(true);
  });
});
