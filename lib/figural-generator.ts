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

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildHatchPattern(hatchId: string, strokeColor: string): string {
  return `<defs><pattern id="${hatchId}" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#ffffff"/><line x1="0" y1="0" x2="0" y2="6" stroke="${strokeColor}" stroke-width="2.2"/></pattern></defs>`;
}

function renderCellContent(
  spec: CellSpec,
  cx: number,
  cy: number,
  size: number,
  hatchId: string
): string {
  const half = size / 2;
  const fillAttr =
    spec.fill === "solid"
      ? spec.color
      : spec.fill === "striped"
        ? `url(#${hatchId})`
        : "#ffffff";
  const strokeAttr = spec.color;
  const strokeWidth = 2.4;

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

  // Garis tepi kontras tipis di bagian dalam bentuk agar batas sudut/rotasi tetap jelas pada arsiran penuh
  const innerHighlight =
    spec.fill === "solid"
      ? `<g transform="rotate(${spec.rotation} ${cx} ${cy}) scale(0.76)" transform-origin="${cx} ${cy}" opacity="0.28">${shapeSvg.replace(
        /fill="[^"]*"/g,
        'fill="none"'
      ).replace(/stroke="[^"]*"/g, 'stroke="#ffffff"').replace(/stroke-width="[^"]*"/g, 'stroke-width="2"')}</g>`
      : "";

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
    .map(([dx, dy]) => `<circle cx="${dx}" cy="${dy}" r="2.8" fill="${dotColor}" />`)
    .join("");

  return `${rotatedGroup}${innerHighlight}${dotsSvg}`;
}

function renderMatrixSvg(
  grid: (CellSpec | null)[][],
  matrixId: string,
  color: string
): string {
  const cellSize = 68;
  const total = cellSize * 3;
  const hatchId = `hatch-matrix-${matrixId}`;
  const defs = buildHatchPattern(hatchId, color);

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
          28,
          hatchId
        );
      } else {
        cells += `<rect x="${x + 2}" y="${y + 2}" width="${cellSize - 4}" height="${cellSize - 4}" fill="#f1f5f9" />`;
        cells += `<text x="${x + cellSize / 2}" y="${y + cellSize / 2 + 8}" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="bold" fill="#2563eb">?</text>`;
      }
    }
  }

  return `<svg viewBox="0 0 ${total} ${total}" width="204" height="204" xmlns="http://www.w3.org/2000/svg">${defs}${cells}</svg>`;
}

function renderOptionSvg(spec: CellSpec, optionId: string): string {
  const hatchId = `hatch-opt-${optionId}`;
  const defs = buildHatchPattern(hatchId, spec.color);
  const content = renderCellContent(spec, 40, 34, 30, hatchId);
  return `<svg viewBox="0 0 80 80" width="80" height="80" xmlns="http://www.w3.org/2000/svg">${defs}${content}</svg>`;
}

function cellSignature(c: CellSpec): string {
  return `${c.shape}|${c.rotation}|${c.fill}|${c.dots}|${c.color}`;
}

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

export function generateFiguralMatrixQuestions(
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
    const questionId = `tiu-${startIndex + i}`;
    const shapes = shapeSets[i % shapeSets.length];
    const fills = fillCycles[(i + 1) % fillCycles.length];
    const rotStep = rotationSteps[i % rotationSteps.length];
    const baseRot = (i * 90) % 360;
    const dotBase = (i % 3) + 1;
    const color = colors[i % colors.length];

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

    const candidateDistractors: CellSpec[] = [
      { ...answerSpec, rotation: (answerSpec.rotation + 90) % 360 },
      { ...answerSpec, fill: fills[(fills.indexOf(answerSpec.fill) + 1) % 3] },
      { ...answerSpec, dots: (answerSpec.dots % 3) + 1 },
      { ...answerSpec, shape: shapes[(shapes.indexOf(answerSpec.shape) + 1) % 3] },
      {
        ...answerSpec,
        rotation: (answerSpec.rotation + 180) % 360,
        dots: (answerSpec.dots % 3) + 1,
      },
      {
        ...answerSpec,
        fill: fills[(fills.indexOf(answerSpec.fill) + 2) % 3],
        rotation: (answerSpec.rotation + 90) % 360,
      },
    ];

    const seen = new Set<string>([cellSignature(answerSpec)]);
    const distractors: CellSpec[] = [];
    for (const d of candidateDistractors) {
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

    const options: QuestionOption[] = allSpecs.map((item, idx) => ({
      key: OPTION_KEYS[idx],
      text: `Pilihan ${OPTION_KEYS[idx]}`,
      svg_diagram: renderOptionSvg(item.spec, `${questionId}-${OPTION_KEYS[idx]}`),
      score: item.isCorrect ? 5 : 0,
    }));

    const correctKey = options.find((opt) => opt.score === 5)?.key ?? "A";

    questions.push({
      id: questionId,
      category: "TIU",
      subtopic: "Figural - Penalaran Matriks 3x3",
      question_text:
        "Perhatikan pola gambar pada matriks 3×3 berikut. Gambar manakah yang tepat untuk mengisi kotak bertanda tanya (?)?",
      svg_diagram: renderMatrixSvg(displayGrid, questionId, color),
      options,
      explanation: `Jawaban yang tepat adalah Pilihan ${correctKey}. Pada matriks 3×3 ini terdapat tiga aturan simultan: (1) Jenis bangun bergeser siklis (${shapes
        .map((s) => SHAPE_LABEL[s])
        .join(", ")}), sehingga sel baris ke-3 kolom ke-3 berbentuk ${SHAPE_LABEL[answerSpec.shape]}; (2) Jenis isian bergeser siklis sehingga sel (3,3) memiliki ${FILL_LABEL[answerSpec.fill]}; (3) Rotasi bertambah ${rotStep}° tiap kolom ke kanan dan bertambah 90° tiap turun baris (menjadi ${answerSpec.rotation}°), sedangkan jumlah titik di bawah bangun menjadi ${answerSpec.dots} titik.`,
      fast_trick: `Cek jumlah titik pada baris ke-3 (${fullGrid[2][0].dots} → ${fullGrid[2][1].dots} → ${answerSpec.dots} titik) untuk mengeliminasi opsi yang tidak sesuai, lalu cocokkan jenis isian (${FILL_LABEL[answerSpec.fill]}) dan rotasi (${answerSpec.rotation}°).`,
    });
  }

  return questions;
}