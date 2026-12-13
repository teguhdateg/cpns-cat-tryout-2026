import type { Question, QuestionCategory } from "./types";

const TRIAL_AND_ERROR_PATTERNS = [
  /mari coba rumus lain/i,
  /mari uji pola/i,
  /uji pola/i,
  /mari cari pola/i,
  /\(salah\)/i,
  /salah di baris/i,
  /tidak bulat/i,
  /sisa penyesuaian/i,
  /penyesuaian teks opsi/i,
  /tidak sesuai[.,]?\s*mari/i,
  /\btunggu[,!]/i,
  /coba kita ubah/i,
  /sepertinya opsi/i,
];

/**
 * Fixes broken single-line Markdown tables that use `||` as a row delimiter
 * into proper `\n`-separated GFM table rows.
 */
export function sanitizeMarkdownTables(text: string): string {
  if (!text || !text.includes("|")) return text;
  return text
    .replace(/\|\s*\|\|/g, "|\n|")
    .replace(/\|\|\s*\|/g, "|\n|")
    .replace(/\|\|/g, "|\n|");
}

function extractMarkdownTableDataRows(text: string): string[][] {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith("|") && l.endsWith("|"));

  // Need at least header + separator + data rows
  if (lines.length < 3) return [];

  const dataLines = lines.slice(2); // skip header and | --- | separator
  return dataLines.map((line) =>
    line
      .slice(1, -1)
      .split("|")
      .map((cell) => cell.trim())
  );
}

export function validateNumericMatrixQuestion(q: Question): {
  valid: boolean;
  reason?: string;
} {
  const isMatrix =
    q.topic_tag === "NUM_DERET_TABEL_MATRIKS" ||
    (q.question_format === "MARKDOWN_TABLE" &&
      /\b(X|\?)\b/.test(q.question_text));

  if (!isMatrix) return { valid: true };

  const rows = extractMarkdownTableDataRows(q.question_text);
  // Require at least 3 complete example rows + 1 target row = 4 data rows
  if (rows.length < 4) {
    return {
      valid: false,
      reason: `Matriks Angka wajib memiliki minimal 3 baris contoh + 1 baris target (ditemukan ${rows.length} baris data)`,
    };
  }

  return { valid: true };
}

export function validateAnalyticalQuestion(q: Question): {
  valid: boolean;
  reason?: string;
} {
  if (!q.topic_tag?.startsWith("VERBAL_ANALITIS_")) {
    return { valid: true };
  }

  const bestOpt = q.options.find((o) => o.score === 5);
  if (!bestOpt) return { valid: false, reason: "Missing score=5 option" };

  // Extract explicit slot-number pairs like "R(1), P(2), Q(3), S(4), T(5)"
  const slotMatches = [
    ...q.explanation.matchAll(/\b([A-Z])\s*\(\s*(\d+)\s*\)/g),
  ];
  if (slotMatches.length >= 3) {
    const posMap = new Map<string, number>();
    const slotToEntity = new Map<number, string>();
    for (const m of slotMatches) {
      const entity = m[1];
      const pos = Number(m[2]);
      posMap.set(entity, pos);
      slotToEntity.set(pos, entity);
    }

    // Check adjacency negation: "X tidak berada di sebelah Y" / "X tidak berdampingan dengan Y"
    const notAdjacentMatches = [
      ...q.question_text.matchAll(
        /\b([A-Z])\s+tidak\s+(?:berada\s+di\s+sebelah|berdampingan\s+dengan|bersebelahan\s+dengan)\s+(?:ruang\s+|rak\s+|kursi\s+)?([A-Z])\b/gi
      ),
    ];
    for (const m of notAdjacentMatches) {
      const a = m[1].toUpperCase();
      const b = m[2].toUpperCase();
      const posA = posMap.get(a);
      const posB = posMap.get(b);
      if (posA !== undefined && posB !== undefined && Math.abs(posA - posB) === 1) {
        return {
          valid: false,
          reason: `Pelanggaran syarat: ${a}(${posA}) dan ${b}(${posB}) bersebelahan`,
        };
      }
    }

    // Check if question asks for a specific slot number (e.g. "di nomor 3")
    const askSlotMatch = q.question_text.match(
      /(?:di|pada|menempati)\s+(?:nomor|posisi|urutan(?:\s+ke-)?)\s*(\d+)/i
    );
    if (askSlotMatch) {
      const askedSlot = Number(askSlotMatch[1]);
      const entityAtSlot = slotToEntity.get(askedSlot);
      if (
        entityAtSlot &&
        !bestOpt.text.toUpperCase().includes(entityAtSlot.toUpperCase())
      ) {
        return {
          valid: false,
          reason: `Inkonsistensi: slot ${askedSlot} pada pembahasan adalah ${entityAtSlot}, tetapi opsi kunci adalah "${bestOpt.text}"`,
        };
      }
    }
  }

  return { valid: true };
}

export function validateQuestion(
  q: Question,
  expectedCategory: QuestionCategory
): { valid: boolean; reason?: string } {
  if (
    !q.question_text?.trim() ||
    !q.explanation?.trim() ||
    !q.fast_trick?.trim()
  ) {
    return {
      valid: false,
      reason: "Missing question_text, explanation, or fast_trick",
    };
  }

  if (!Array.isArray(q.options) || q.options.length !== 5) {
    return { valid: false, reason: "Options must have exactly 5 items" };
  }

  const keys = new Set(q.options.map((o) => o.key));
  if (keys.size !== 5) {
    return { valid: false, reason: "Option keys A-E must be unique" };
  }

  const scores = q.options.map((o) => o.score);
  if (expectedCategory === "TKP") {
    const sorted = [...scores].sort((a, b) => a - b);
    if (JSON.stringify(sorted) !== JSON.stringify([1, 2, 3, 4, 5])) {
      return {
        valid: false,
        reason: "TKP options must have unique scores 1..5",
      };
    }
  } else {
    const fives = scores.filter((s) => s === 5).length;
    const zeros = scores.filter((s) => s === 0).length;
    if (fives !== 1 || zeros !== 4) {
      return {
        valid: false,
        reason: `${expectedCategory} options must have exactly one score=5 and four score=0`,
      };
    }
  }

  for (const pattern of TRIAL_AND_ERROR_PATTERNS) {
    if (pattern.test(q.explanation) || pattern.test(q.fast_trick)) {
      return {
        valid: false,
        reason: `Explanation/fast_trick contains trial-and-error phrasing (${pattern.source})`,
      };
    }
  }

  const matrixCheck = validateNumericMatrixQuestion(q);
  if (!matrixCheck.valid) return matrixCheck;

  const analyticalCheck = validateAnalyticalQuestion(q);
  if (!analyticalCheck.valid) return analyticalCheck;

  return { valid: true };
}
