"use client";

import { createContext, useContext, ReactNode } from "react";
import { useQuestionBankStore } from "../stores/question-bank-store";
import { useQuizStore } from "../stores/quiz-store";
import { useStudentStore } from "../stores/student-store";

type QuestionBankStoreReturn = ReturnType<typeof useQuestionBankStore>;
type QuizStoreReturn = ReturnType<typeof useQuizStore>;
type StudentStoreReturn = ReturnType<typeof useStudentStore>;

interface LMSContextValue {
  questionBank: QuestionBankStoreReturn;
  quiz: QuizStoreReturn;
  student: StudentStoreReturn;
}

const LMSContext = createContext<LMSContextValue | null>(null);

export function LMSProvider({ children }: { children: ReactNode }) {
  const questionBank = useQuestionBankStore();
  const quiz = useQuizStore();
  const student = useStudentStore();

  return (
    <LMSContext.Provider value={{ questionBank, quiz, student }}>
      {children}
    </LMSContext.Provider>
  );
}

export function useLMS() {
  const context = useContext(LMSContext);
  if (!context) {
    throw new Error("useLMS must be used within an LMSProvider");
  }
  return context;
}

export function useQuestionBank() {
  const { questionBank } = useLMS();
  return questionBank;
}

export function useQuiz() {
  const { quiz } = useLMS();
  return quiz;
}

export function useStudent() {
  const { student } = useLMS();
  return student;
}
