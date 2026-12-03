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

function renderCellContent(spec: CellSpec, cx: number, cy: number, size: number): string {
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
    // arrow pointing up at rotation 0
    shapeSvg = `<polygon points="${cx},${cy - half} ${cx + half * 0.85},${cy + half * 0.2} ${cx + half * 0.32},${cy + half * 0.2} ${cx + half * 0.32},${cy + half} ${cx - half * 0.32},${cy + half} ${cx - half * 0.32},${cy + half * 0.2} ${cx - half * 0.85},${cy + half * 0.2}" fill="${fillAttr}" stroke="${strokeAttr}" stroke-width="${strokeWidth}" />`;
  }

  const rotatedGroup = `<g transform="rotate(${spec.rotation} ${cx} ${cy})">${shapeSvg}</g>`;

  // Dots rendered at bottom-right / top-left corner of cell so they stay readable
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
        cells += renderCellContent(spec, x + cellSize / 2, y + cellSize / 2 - 5, 28);
      } else {
        cells += `<rect x="${x + 2}" y="${y + 2}" width="${cellSize - 4}" height="${cellSize - 4}" fill="#f1f5f9" />`;
        cells += `<text x="${x + cellSize / 2}" y="${y + cellSize / 2 + 8}" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="bold" fill="#2563eb">?</text>`;
      }
    }
  }

  return `<svg viewBox="0 0 ${total} ${total}" width="204" height="204" xmlns="http://www.w3.org/2000/svg">${defs}${cells}</svg>`;
}

function renderOptionSvg(spec: CellSpec): string {
  const defs = `<defs><pattern id="diagHatch" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#ffffff"/><line x1="0" y1="0" x2="0" y2="6" stroke="#1e293b" stroke-width="2.2"/></pattern></defs>`;
  const content = renderCellContent(spec, 40, 34, 30);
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
    const shapes = shapeSets[i % shapeSets.length];
    const fills = fillCycles[(i + 1) % fillCycles.length];
    const rotStep = rotationSteps[i % rotationSteps.length];
    const baseRot = (i * 90) % 360;
    const dotBase = (i % 3) + 1;
    const color = colors[i % colors.length];

    // Build deterministic 3x3 Latin-square + rotation + dot progression matrix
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

    // Create 4 distinct distractors by mutating 1-2 attributes of the exact answer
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
      svg_diagram: renderOptionSvg(item.spec),
      score: item.isCorrect ? 5 : 0,
    }));

    questions.push({
      id: `tiu-${startIndex + i}`,
      category: "TIU",
      subtopic: "Figural - Penalaran Matriks 3x3",
      question_text:
        "Perhatikan pola gambar pada matriks 3×3 berikut. Gambar manakah yang tepat untuk mengisi kotak bertanda tanya (?)?",
      svg_diagram: renderMatrixSvg(displayGrid),
      options,
      explanation: `Pada matriks 3×3 ini terdapat tiga aturan simultan per baris/kolom: (1) Jenis bangun bergeser siklis (${shapes
        .map((s) => SHAPE_LABEL[s])
        .join(", ")}), sehingga sel (3,3) berbentuk ${
        SHAPE_LABEL[answerSpec.shape]
      }; (2) Jenis isian bergeser siklis sehingga sel (3,3) memiliki ${
        FILL_LABEL[answerSpec.fill]
      }; (3) Rotasi bertambah ${rotStep}° tiap kolom ke kanan (menjadi ${
        answerSpec.rotation
      }°) dan jumlah titik di bawah bangun menjadi ${answerSpec.dots} titik.`,
      fast_trick: `Cek atribut paling cepat dulu: hitung titik pada baris ke-3 (${fullGrid[2][0].dots} → ${fullGrid[2][1].dots} → ${answerSpec.dots} titik) dan eliminasi opsi dengan jumlah titik berbeda, lalu cek jenis isian (${FILL_LABEL[answerSpec.fill]}) dan arah rotasi (${answerSpec.rotation}°).`,
    });
  }

  return questions;
}
