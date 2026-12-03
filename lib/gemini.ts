import { GoogleGenAI, Type, type Schema } from "@google/genai";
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

export async function generateQuestionBatch(
  prompt: string,
  expectedCategory: QuestionCategory,
  idPrefix: string,
  startIndex: number
): Promise<Question[]> {
  const ai = getGeminiClient();

  const response = await ai.models.generateContent({
    model: getGeminiModel(),
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: QUESTION_ARRAY_SCHEMA,
      temperature: 0.45,
      maxOutputTokens: 65536,
    },
  });

  const rawText = response.text;
  if (!rawText) {
    throw new Error(`Respons kosong dari Gemini untuk batch ${idPrefix}`);
  }

  const parsed = JSON.parse(rawText) as Question[];
  return parsed.map((q, idx) => ({
    ...q,
    id: `${idPrefix}-${startIndex + idx}`,
    category: expectedCategory,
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
  }));
}
