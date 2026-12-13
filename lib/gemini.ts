import { GoogleGenAI, Type, type Schema } from "@google/genai";
import { sanitizeMarkdownTables, validateQuestion } from "./question-validator";
import type { Question, QuestionCategory } from "./types";

export function getGeminiModel(): string {
  return process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY belum dikonfigurasi di .env.local");
  }
  return new GoogleGenAI({ apiKey });
}

export const QUESTION_ARRAY_SCHEMA: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      id: { type: Type.STRING },
      category: {
        type: Type.STRING,
        enum: ["TWK", "TIU", "TKP", "SKB"],
      },
      subtopic: { type: Type.STRING },
      topic_tag: { type: Type.STRING, nullable: true },
      ability_group: {
        type: Type.STRING,
        enum: ["VERBAL", "NUMERIK", "FIGURAL"],
        nullable: true,
      },
      question_format: {
        type: Type.STRING,
        enum: [
          "TEXT",
          "MARKDOWN_TABLE",
          "SVG_FIGURAL",
          "DATA_SUFFICIENCY",
          "EQUIVALENT_OPERATION",
        ],
        nullable: true,
      },
      question_text: { type: Type.STRING },
      svg_diagram: { type: Type.STRING, nullable: true },
      explanation: { type: Type.STRING },
      fast_trick: { type: Type.STRING },
      options: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            key: { type: Type.STRING, enum: ["A", "B", "C", "D", "E"] },
            text: { type: Type.STRING },
            svg_diagram: { type: Type.STRING, nullable: true },
            score: { type: Type.INTEGER },
          },
          required: ["key", "text", "score"],
        },
      },
    },
    required: [
      "id",
      "category",
      "subtopic",
      "question_text",
      "explanation",
      "fast_trick",
      "options",
    ],
  },
};

async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const isRateLimit = msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED");
      if (!isRateLimit || attempt >= maxRetries) {
        throw err;
      }
      attempt += 1;
      const delayMatch = msg.match(/retry in (\d+(?:\.\d+)?)s/i);
      const waitMs = delayMatch
        ? Math.ceil(Number(delayMatch[1]) * 1000) + 1000
        : 13000 * attempt;
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
  }
}

export async function generateQuestionBatch(
  prompt: string,
  expectedCategory: QuestionCategory,
  idPrefix: string,
  startIndex: number,
  expectedCount?: number
): Promise<Question[]> {
  const ai = getGeminiClient();
  const collected: Question[] = [];
  const maxRefillAttempts = 2;

  for (let attempt = 0; attempt <= maxRefillAttempts; attempt++) {
    const remaining = expectedCount
      ? Math.max(0, expectedCount - collected.length)
      : 0;
    if (expectedCount && remaining === 0) break;

    const effectivePrompt =
      attempt === 0 || !expectedCount
        ? prompt
        : `${prompt}\n\nCATATAN REFILL: Buat tepat ${remaining} soal tambahan yang valid, bebas kontradiksi, dan bebas trial-and-error pada explanation.`;

    const response = await callWithRetry(() =>
      ai.models.generateContent({
        model: getGeminiModel(),
        contents: effectivePrompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: QUESTION_ARRAY_SCHEMA,
          temperature: 0.4,
          maxOutputTokens: 65536,
        },
      })
    );

    const rawText = response.text;
    if (!rawText) {
      if (attempt === maxRefillAttempts && collected.length === 0) {
        throw new Error(`Respons kosong dari Gemini untuk batch ${idPrefix}`);
      }
      continue;
    }

    const parsed = JSON.parse(rawText) as Question[];
    for (const q of parsed) {
      const normalized: Question = {
        ...q,
        id: `${idPrefix}-${startIndex + collected.length}`,
        category: expectedCategory,
        question_text: sanitizeMarkdownTables(q.question_text || ""),
        explanation: sanitizeMarkdownTables(q.explanation || ""),
        fast_trick: sanitizeMarkdownTables(q.fast_trick || ""),
        svg_diagram:
          q.svg_diagram && q.svg_diagram.trim().startsWith("<svg")
            ? q.svg_diagram
            : null,
        options: (q.options || []).slice(0, 5).map((opt) => ({
          ...opt,
          svg_diagram:
            opt.svg_diagram && opt.svg_diagram.trim().startsWith("<svg")
              ? opt.svg_diagram
              : null,
        })),
      };

      const check = validateQuestion(normalized, expectedCategory);
      if (check.valid) {
        collected.push(normalized);
        if (expectedCount && collected.length >= expectedCount) break;
      }
    }

    if (!expectedCount) break;
  }

  return collected;
}
