import { z } from "zod";

export const questionSchema = z.object({
  question: z.string().min(1, "Question text is required"),
  optionA: z.string().min(1, "Option A is required"),
  optionB: z.string().min(1, "Option B is required"),
  optionC: z.string().min(1, "Option C is required"),
  optionD: z.string().min(1, "Option D is required"),
  correctAnswer: z
    .string()
    .toUpperCase()
    .refine(
      (val) => ["A", "B", "C", "D"].includes(val),
      "Correct answer must be A, B, C, or D"
    ),
  explanation: z.string().optional(),
  category: z.string().optional(),
  difficulty: z
    .enum(["easy", "medium", "hard"])
    .optional()
    .default("medium"),
});

export type Question = z.infer<typeof questionSchema>;

export interface ParsedQuestion extends Question {
  id: string;
  uploadedAt: Date;
}

export interface CSVRowError {
  row: number;
  errors: string[];
  rawData: Record<string, string>;
}

export interface CSVParseResult {
  validQuestions: ParsedQuestion[];
  errors: CSVRowError[];
  totalRows: number;
}

export const CSV_HEADERS = [
  "question",
  "optionA",
  "optionB",
  "optionC",
  "optionD",
  "correctAnswer",
  "explanation",
  "category",
  "difficulty",
] as const;

export const REQUIRED_HEADERS = [
  "question",
  "optionA",
  "optionB",
  "optionC",
  "optionD",
  "correctAnswer",
] as const;
