import type { OptionKey, Question, QuestionOption } from "./types";

type BaseShape = "triangle" | "square" | "pentagon" | "diamond" | "arrow";
type FillMode = "solid" | "outline" | "striped";

interface CellSpec {
  shape: BaseShape;
  rotation: number; // degrees: 0, 90, 180, 270
  fill: FillMode;
  dots: number; // 1, 2, 3
  color: string;
}

const OPTION_KEYS: OptionKey[] = ["A", "B", "C", "D", "E"];

const SHAPE_LABEL: Record<BaseShape, string> = {
  triangle: "segitiga",
  square: "persegi",
  pentagon: "segilima",
  diamond: "belah ketupat",
  arrow: "panah",
};

const FILL_LABEL: Record<FillMode, string> = {
  solid: "arsiran penuh",
  outline: "kosong/putih",
  striped: "arsiran garis",
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function renderCellContent(
  spec: CellSpec,
  cx: number,
  cy: number,
  size: number
): string {
  const half = size / 2;
  const fillAttr =
    spec.fill === "solid"
      ? spec.color
      : spec.fill === "striped"
        ? "url(#diagHatch)"
        : "#ffffff";
  const strokeAttr = spec.color;
  const strokeWidth = 2.2;

  let shapeSvg = "";
  if (spec.shape === "square") {
    shapeSvg = `<rect x="${cx - half}" y="${cy - half}" width="${size}" height="${size}" rx="2" fill="${fillAttr}" stroke="${strokeAttr}" stroke-width="${strokeWidth}" />`;
  } else if (spec.shape === "diamond") {
    shapeSvg = `<polygon points="${cx},${cy - half} ${cx + half},${cy} ${cx},${cy + half} ${cx - half},${cy}" fill="${fillAttr}" stroke="${strokeAttr}" stroke-width="${strokeWidth}" />`;
  } else if (spec.shape === "triangle") {
    shapeSvg = `<polygon points="${cx},${cy - half} ${cx + half},${cy + half} ${cx - half},${cy + half}" fill="${fillAttr}" stroke="${strokeAttr}" stroke-width="${strokeWidth}" />`;
  } else if (spec.shape === "pentagon") {
    const r = half;
    const pts = Array.from({ length: 5 }, (_, idx) => {
      const angle = ((idx * 72 - 90) * Math.PI) / 180;
      return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
    }).join(" ");
    shapeSvg = `<polygon points="${pts}" fill="${fillAttr}" stroke="${strokeAttr}" stroke-width="${strokeWidth}" />`;
  } else {
    shapeSvg = `<polygon points="${cx},${cy - half} ${cx + half * 0.85},${cy + half * 0.2} ${cx + half * 0.32},${cy + half * 0.2} ${cx + half * 0.32},${cy + half} ${cx - half * 0.32},${cy + half} ${cx - half * 0.32},${cy + half * 0.2} ${cx - half * 0.85},${cy + half * 0.2}" fill="${fillAttr}" stroke="${strokeAttr}" stroke-width="${strokeWidth}" />`;
  }

  const rotatedGroup = `<g transform="rotate(${spec.rotation} ${cx} ${cy})">${shapeSvg}</g>`;

  const dotColor = "#0f172a";
  const dotPositions: Record<number, Array<[number, number]>> = {
    1: [[cx, cy + half + 11]],
    2: [
      [cx - 6, cy + half + 11],
      [cx + 6, cy + half + 11],
    ],
    3: [
      [cx - 11, cy + half + 11],
      [cx, cy + half + 11],
      [cx + 11, cy + half + 11],
    ],
  };
  const dotsSvg = (dotPositions[spec.dots] || [])
    .map(
      ([dx, dy]) =>
        `<circle cx="${dx}" cy="${dy}" r="2.8" fill="${dotColor}" />`
    )
    .join("");

  return `${rotatedGroup}${dotsSvg}`;
}

function renderMatrixSvg(grid: (CellSpec | null)[][]): string {
  const cellSize = 68;
  const total = cellSize * 3;
  const defs = `<defs><pattern id="diagHatch" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#ffffff"/><line x1="0" y1="0" x2="0" y2="6" stroke="#1e293b" stroke-width="2.2"/></pattern></defs>`;

  let cells = "";
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const x = c * cellSize;
      const y = r * cellSize;
      const spec = grid[r][c];
      cells += `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" fill="#ffffff" stroke="#334155" stroke-width="1.5" />`;
      if (spec) {
        cells += renderCellContent(
          spec,
          x + cellSize / 2,
          y + cellSize / 2 - 5,
          28
        );
      } else {
        cells += `<rect x="${x + 2}" y="${y + 2}" width="${cellSize - 4}" height="${cellSize - 4}" fill="#f1f5f9" />`;
        cells += `<text x="${x + cellSize / 2}" y="${y + cellSize / 2 + 8}" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="bold" fill="#2563eb">?</text>`;
      }
    }
  }

  return `<svg viewBox="0 0 ${total} ${total}" width="204" height="204" xmlns="http://www.w3.org/2000/svg">${defs}${cells}</svg>`;
}

function renderSequenceSvg(frames: (CellSpec | null)[]): string {
  const box = 68;
  const gap = 8;
  const totalW = frames.length * box + (frames.length - 1) * gap;
  const defs = `<defs><pattern id="diagHatch" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#ffffff"/><line x1="0" y1="0" x2="0" y2="6" stroke="#1e293b" stroke-width="2.2"/></pattern></defs>`;

  const boxes = frames
    .map((spec, idx) => {
      const x = idx * (box + gap);
      let inner = `<rect x="${x}" y="2" width="${box}" height="${box}" rx="6" fill="#ffffff" stroke="#334155" stroke-width="1.5" />`;
      if (spec) {
        inner += renderCellContent(spec, x + box / 2, box / 2 - 3, 28);
      } else {
        inner += `<rect x="${x + 2}" y="4" width="${box - 4}" height="${box - 4}" rx="4" fill="#f1f5f9" />`;
        inner += `<text x="${x + box / 2}" y="${box / 2 + 9}" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="bold" fill="#2563eb">?</text>`;
      }
      return inner;
    })
    .join("");

  return `<svg viewBox="0 0 ${totalW} ${box + 4}" width="${totalW}" height="${box + 4}" xmlns="http://www.w3.org/2000/svg">${defs}${boxes}</svg>`;
}

function renderAnalogySvg(a: CellSpec, b: CellSpec, c: CellSpec): string {
  const box = 64;
  const defs = `<defs><pattern id="diagHatch" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#ffffff"/><line x1="0" y1="0" x2="0" y2="6" stroke="#1e293b" stroke-width="2.2"/></pattern></defs>`;

  const drawBox = (x: number, spec: CellSpec | null) => {
    let s = `<rect x="${x}" y="4" width="${box}" height="${box}" rx="6" fill="#ffffff" stroke="#334155" stroke-width="1.5" />`;
    if (spec) {
      s += renderCellContent(spec, x + box / 2, 4 + box / 2 - 4, 26);
    } else {
      s += `<rect x="${x + 2}" y="6" width="${box - 4}" height="${box - 4}" rx="4" fill="#f1f5f9" />`;
      s += `<text x="${x + box / 2}" y="${4 + box / 2 + 8}" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="bold" fill="#2563eb">?</text>`;
    }
    return s;
  };

  return `<svg viewBox="0 0 330 72" width="330" height="72" xmlns="http://www.w3.org/2000/svg">${defs}${drawBox(4, a)}<text x="79" y="42" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="bold" fill="#475569">:</text>${drawBox(90, b)}<text x="165" y="42" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">::</text>${drawBox(176, c)}<text x="251" y="42" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="bold" fill="#475569">:</text>${drawBox(262, null)}</svg>`;
}

function renderOptionSvg(spec: CellSpec): string {
  const defs = `<defs><pattern id="diagHatch" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#ffffff"/><line x1="0" y1="0" x2="0" y2="6" stroke="#1e293b" stroke-width="2.2"/></pattern></defs>`;
  const content = renderCellContent(spec, 40, 34, 30);
  return `<svg viewBox="0 0 80 80" width="80" height="80" xmlns="http://www.w3.org/2000/svg">${defs}${content}</svg>`;
}

function cellSignature(c: CellSpec): string {
  return `${c.shape}|${c.rotation}|${c.fill}|${c.dots}|${c.color}`;
}

function buildOptionsFromAnswer(
  answerSpec: CellSpec,
  altShapes: BaseShape[],
  altFills: FillMode[]
): QuestionOption[] {
  const candidates: CellSpec[] = [
    { ...answerSpec, rotation: (answerSpec.rotation + 90) % 360 },
    {
      ...answerSpec,
      fill: altFills[(altFills.indexOf(answerSpec.fill) + 1) % altFills.length],
    },
    { ...answerSpec, dots: (answerSpec.dots % 3) + 1 },
    {
      ...answerSpec,
      shape:
        altShapes[
        (altShapes.indexOf(answerSpec.shape) + 1) % altShapes.length
        ],
    },
    {
      ...answerSpec,
      rotation: (answerSpec.rotation + 180) % 360,
      dots: (answerSpec.dots % 3) + 1,
    },
    {
      ...answerSpec,
      fill: altFills[(altFills.indexOf(answerSpec.fill) + 2) % altFills.length],
      rotation: (answerSpec.rotation + 90) % 360,
    },
  ];

  const seen = new Set<string>([cellSignature(answerSpec)]);
  const distractors: CellSpec[] = [];
  for (const d of candidates) {
    const sig = cellSignature(d);
    if (!seen.has(sig)) {
      seen.add(sig);
      distractors.push(d);
    }
    if (distractors.length === 4) break;
  }

  const allSpecs = shuffle([
    { spec: answerSpec, isCorrect: true },
    ...distractors.map((spec) => ({ spec, isCorrect: false })),
  ]);

  return allSpecs.map((item, idx) => ({
    key: OPTION_KEYS[idx],
    text: `Pilihan ${OPTION_KEYS[idx]}`,
    svg_diagram: renderOptionSvg(item.spec),
    score: item.isCorrect ? 5 : 0,
  }));
}

const FIGURAL_TOPICS = [
  "FIG_MATRIKS_3X3",
  "FIG_ANALOGI_DASAR",
  "FIG_SERIAL_PERGERAKAN_ROTASI",
  "FIG_ANALOGI_MULTI_HOTS",
  "FIG_SERIAL_LOGIKA_HOTS",
] as const;

export function generateFiguralQuestions(
  count: number,
  startIndex: number
): Question[] {
  const shapeSets: [BaseShape, BaseShape, BaseShape][] = [
    ["triangle", "square", "pentagon"],
    ["arrow", "triangle", "diamond"],
    ["pentagon", "arrow", "square"],
    ["diamond", "pentagon", "triangle"],
  ];
  const fillCycles: [FillMode, FillMode, FillMode][] = [
    ["outline", "striped", "solid"],
    ["solid", "outline", "striped"],
    ["striped", "solid", "outline"],
  ];
  const rotationSteps = [90, 180, 270];
  const colors = ["#0f172a", "#1d4ed8"];

  const questions: Question[] = [];

  for (let i = 0; i < count; i++) {
    const topicTag = FIGURAL_TOPICS[i % FIGURAL_TOPICS.length];
    const shapes = shapeSets[i % shapeSets.length];
    const fills = fillCycles[(i + 1) % fillCycles.length];
    const rotStep = rotationSteps[i % rotationSteps.length];
    const baseRot = (i * 90) % 360;
    const dotBase = (i % 3) + 1;
    const color = colors[i % colors.length];

    if (topicTag === "FIG_ANALOGI_DASAR" || topicTag === "FIG_ANALOGI_MULTI_HOTS") {
      const isHots = topicTag === "FIG_ANALOGI_MULTI_HOTS";
      const a: CellSpec = {
        shape: shapes[0],
        rotation: baseRot,
        fill: fills[0],
        dots: dotBase,
        color,
      };
      const b: CellSpec = {
        shape: isHots ? shapes[1] : shapes[0],
        rotation: (baseRot + rotStep) % 360,
        fill: fills[1],
        dots: isHots ? (dotBase % 3) + 1 : dotBase,
        color,
      };
      const c: CellSpec = {
        shape: shapes[1],
        rotation: (baseRot + 90) % 360,
        fill: fills[0],
        dots: ((dotBase + 1) % 3) + 1,
        color,
      };
      const d: CellSpec = {
        shape: isHots ? shapes[2] : shapes[1],
        rotation: (c.rotation + rotStep) % 360,
        fill: fills[1],
        dots: isHots ? (c.dots % 3) + 1 : c.dots,
        color,
      };

      questions.push({
        id: `tiu-${startIndex + i}`,
        category: "TIU",
        subtopic: isHots
          ? "Figural - Analogi Multi-Atribut (HOTS)"
          : "Figural - Analogi Transformasi Dasar",
        topic_tag: topicTag,
        ability_group: "FIGURAL",
        question_format: "SVG_FIGURAL",
        question_text:
          "Perhatikan pasangan gambar pertama. Gambar manakah yang memiliki hubungan transformasi yang sama untuk menggantikan tanda tanya (?)?",
        svg_diagram: renderAnalogySvg(a, b, c),
        options: buildOptionsFromAnswer(d, shapes, fills),
        explanation: `Dari gambar pertama ke kedua terjadi rotasi ${rotStep}° dan perubahan isian menjadi ${FILL_LABEL[d.fill]}${isHots
            ? `, disertai pergeseran bentuk ke ${SHAPE_LABEL[d.shape]} dan penambahan 1 titik menjadi ${d.dots} titik`
            : ""
          }. Menerapkan aturan yang sama pada gambar ketiga menghasilkan ${SHAPE_LABEL[d.shape]} berotasi ${d.rotation}° dengan ${FILL_LABEL[d.fill]} dan ${d.dots} titik.`,
        fast_trick: `Cek perubahan rotasi (${rotStep}°) dan jenis isian (${FILL_LABEL[d.fill]}) terlebih dahulu untuk langsung mengeliminasi 3-4 opsi pengecoh.`,
      });
      continue;
    }

    if (
      topicTag === "FIG_SERIAL_PERGERAKAN_ROTASI" ||
      topicTag === "FIG_SERIAL_LOGIKA_HOTS"
    ) {
      const isHots = topicTag === "FIG_SERIAL_LOGIKA_HOTS";
      const frames: CellSpec[] = [0, 1, 2, 3].map((step) => ({
        shape: isHots ? shapes[step % 3] : shapes[0],
        rotation: (baseRot + step * rotStep) % 360,
        fill: isHots ? fills[step % 3] : fills[0],
        dots: ((dotBase - 1 + step) % 3) + 1,
        color,
      }));
      const answerSpec: CellSpec = {
        shape: isHots ? shapes[4 % 3] : shapes[0],
        rotation: (baseRot + 4 * rotStep) % 360,
        fill: isHots ? fills[4 % 3] : fills[0],
        dots: ((dotBase - 1 + 4) % 3) + 1,
        color,
      };

      questions.push({
        id: `tiu-${startIndex + i}`,
        category: "TIU",
        subtopic: isHots
          ? "Figural - Serial Logika Visual (HOTS)"
          : "Figural - Serial Pergerakan & Rotasi",
        topic_tag: topicTag,
        ability_group: "FIGURAL",
        question_format: "SVG_FIGURAL",
        question_text:
          "Perhatikan deret 4 gambar berikut secara berurutan. Gambar manakah yang tepat untuk melanjutkan pola pada kotak kelima (?)?",
        svg_diagram: renderSequenceSvg([...frames, null]),
        options: buildOptionsFromAnswer(answerSpec, shapes, fills),
        explanation: `Setiap langkah ke kanan, bangun berotasi ${rotStep}° (menjadi ${answerSpec.rotation}° pada kotak ke-5) dan jumlah titik bergerak siklis 1→2→3→1 (menjadi ${answerSpec.dots} titik)${isHots
            ? `, sedangkan bentuk dan isian bergeser siklis menjadi ${SHAPE_LABEL[answerSpec.shape]} dengan ${FILL_LABEL[answerSpec.fill]}`
            : ""
          }.`,
        fast_trick: `Hitung posisi rotasi kotak ke-5 (${answerSpec.rotation}°) dan jumlah titik (${answerSpec.dots} titik) untuk langsung mengunci jawaban.`,
      });
      continue;
    }

    // Default: FIG_MATRIKS_3X3
    const fullGrid: CellSpec[][] = [];
    for (let r = 0; r < 3; r++) {
      const row: CellSpec[] = [];
      for (let c = 0; c < 3; c++) {
        row.push({
          shape: shapes[(r + c) % 3],
          fill: fills[(r * 2 + c) % 3],
          rotation: (baseRot + c * rotStep + r * 90) % 360,
          dots: ((dotBase - 1 + r + c) % 3) + 1,
          color,
        });
      }
      fullGrid.push(row);
    }

    const answerSpec = fullGrid[2][2];
    const displayGrid: (CellSpec | null)[][] = fullGrid.map((row, r) =>
      row.map((cell, c) => (r === 2 && c === 2 ? null : cell))
    );

    questions.push({
      id: `tiu-${startIndex + i}`,
      category: "TIU",
      subtopic: "Figural - Matriks 3x3 Distribusi & Superposisi",
      topic_tag: "FIG_MATRIKS_3X3",
      ability_group: "FIGURAL",
      question_format: "SVG_FIGURAL",
      question_text:
        "Perhatikan pola gambar pada matriks 3×3 berikut. Gambar manakah yang tepat untuk mengisi kotak bertanda tanya (?)?",
      svg_diagram: renderMatrixSvg(displayGrid),
      options: buildOptionsFromAnswer(answerSpec, shapes, fills),
      explanation: `Pada matriks 3×3 ini berlaku tiga aturan simultan: (1) Jenis bangun bergeser siklis sehingga sel (3,3) berbentuk ${SHAPE_LABEL[answerSpec.shape]}; (2) Jenis isian bergeser siklis menjadi ${FILL_LABEL[answerSpec.fill]}; (3) Rotasi bertambah ${rotStep}° tiap kolom ke kanan (menjadi ${answerSpec.rotation}°) dan jumlah titik menjadi ${answerSpec.dots} titik.`,
      fast_trick: `Hitung titik pada baris ke-3 (${fullGrid[2][0].dots} → ${fullGrid[2][1].dots} → ${answerSpec.dots} titik) untuk eliminasi cepat, lalu cek isian (${FILL_LABEL[answerSpec.fill]}) dan rotasi (${answerSpec.rotation}°).`,
    });
  }

  return questions;
}

export const generateFiguralMatrixQuestions = generateFiguralQuestions;