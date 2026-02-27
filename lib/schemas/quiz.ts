import { z } from "zod";
import type { ParsedQuestion } from "./question";

export const quizSettingsSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  subject: z.string().default("General"),
  gradeLevel: z.string().default("grade_10"),
  medium: z.string().default("English"),
  xp: z.number().default(100),
  timeLimit: z.number().min(0).optional(), // in minutes, 0 = no limit
  shuffleQuestions: z.boolean().default(false),
  shuffleOptions: z.boolean().default(false),
  showResults: z.boolean().default(true),
  showCorrectAnswers: z.boolean().default(true),
  passingScore: z.number().min(0).max(100).default(60),
});

export type QuizSettings = z.infer<typeof quizSettingsSchema>;

export interface Quiz extends QuizSettings {
  id: string;
  questionIds: string[];
  createdAt: Date;
  updatedAt: Date;
  isPublished: boolean;
}

export interface QuizWithQuestions extends Quiz {
  questions: ParsedQuestion[];
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  studentName: string;
  answers: Record<string, string>; // questionId -> selected answer
  startedAt: Date;
  completedAt?: Date;
  score?: number;
  totalQuestions: number;
  correctAnswers: number;
}

export interface QuizResult {
  attempt: QuizAttempt;
  quiz: QuizWithQuestions;
  questionResults: QuestionResult[];
}

export interface QuestionResult {
  question: ParsedQuestion;
  selectedAnswer: string | null;
  isCorrect: boolean;
}
