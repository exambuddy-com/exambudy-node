"use client";

import { useCallback, useMemo, useState } from "react";
import { produce } from "immer";
import type { Quiz, QuizAttempt, QuizSettings } from "../schemas/quiz";
import type { ParsedQuestion } from "../schemas/question";

function generateId(): string {
  return `quiz_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function generateAttemptId(): string {
  return `attempt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export interface QuizStoreState {
  quizzes: Quiz[];
  attempts: QuizAttempt[];
  todoQuizIds: string[];
}

const initialState: QuizStoreState = {
  quizzes: [],
  attempts: [],
  todoQuizIds: [],
};

export function useQuizStore() {
  const [state, setState] = useState<QuizStoreState>(initialState);

  const createQuiz = useCallback(
    (settings: QuizSettings, questionIds: string[]): Quiz => {
      const now = new Date();
      const quiz: Quiz = {
        ...settings,
        id: generateId(),
        questionIds,
        createdAt: now,
        updatedAt: now,
        isPublished: false,
      };

      setState(
        produce((draft) => {
          draft.quizzes.push(quiz);
        })
      );

      return quiz;
    },
    []
  );

  const updateQuiz = useCallback(
    (quizId: string, updates: Partial<QuizSettings & { questionIds: string[] }>) => {
      setState(
        produce((draft) => {
          const quiz = draft.quizzes.find((q) => q.id === quizId);
          if (quiz) {
            Object.assign(quiz, updates, { updatedAt: new Date() });
          }
        })
      );
    },
    []
  );

  const deleteQuiz = useCallback((quizId: string) => {
    setState(
      produce((draft) => {
        const index = draft.quizzes.findIndex((q) => q.id === quizId);
        if (index !== -1) {
          draft.quizzes.splice(index, 1);
        }
      })
    );
  }, []);

  const publishQuiz = useCallback((quizId: string) => {
    setState(
      produce((draft) => {
        const quiz = draft.quizzes.find((q) => q.id === quizId);
        if (quiz) {
          quiz.isPublished = true;
          quiz.updatedAt = new Date();
        }
      })
    );
  }, []);

  const unpublishQuiz = useCallback((quizId: string) => {
    setState(
      produce((draft) => {
        const quiz = draft.quizzes.find((q) => q.id === quizId);
        if (quiz) {
          quiz.isPublished = false;
          quiz.updatedAt = new Date();
        }
      })
    );
  }, []);

  const startAttempt = useCallback(
    (quizId: string, studentName: string, totalQuestions: number): QuizAttempt => {
      const attempt: QuizAttempt = {
        id: generateAttemptId(),
        quizId,
        studentName,
        answers: {},
        startedAt: new Date(),
        totalQuestions,
        correctAnswers: 0,
      };

      setState(
        produce((draft) => {
          draft.attempts.push(attempt);
        })
      );

      return attempt;
    },
    []
  );

  const submitAnswer = useCallback(
    (attemptId: string, questionId: string, answer: string) => {
      setState(
        produce((draft) => {
          const attempt = draft.attempts.find((a) => a.id === attemptId);
          if (attempt) {
            attempt.answers[questionId] = answer;
          }
        })
      );
    },
    []
  );

  const completeAttempt = useCallback(
    (
      attemptId: string,
      questions: ParsedQuestion[]
    ) => {
      setState(
        produce((draft) => {
          const attempt = draft.attempts.find((a) => a.id === attemptId);
          if (attempt) {
            attempt.completedAt = new Date();

            // Calculate score
            let correct = 0;
            questions.forEach((q) => {
              if (attempt.answers[q.id] === q.correctAnswer) {
                correct++;
              }
            });

            attempt.correctAnswers = correct;
            attempt.score = Math.round((correct / attempt.totalQuestions) * 100);

            // Remove from todo list if completed
            const todoIndex = draft.todoQuizIds.indexOf(attempt.quizId);
            if (todoIndex !== -1) {
              draft.todoQuizIds.splice(todoIndex, 1);
            }
          }
        })
      );
    },
    []
  );

  const addToTodo = useCallback((quizId: string) => {
    setState(
      produce((draft) => {
        if (!draft.todoQuizIds.includes(quizId)) {
          draft.todoQuizIds.push(quizId);
        }
      })
    );
  }, []);

  const removeFromTodo = useCallback((quizId: string) => {
    setState(
      produce((draft) => {
        const index = draft.todoQuizIds.indexOf(quizId);
        if (index !== -1) {
          draft.todoQuizIds.splice(index, 1);
        }
      })
    );
  }, []);

  const getQuizById = useCallback(
    (quizId: string) => state.quizzes.find((q) => q.id === quizId),
    [state.quizzes]
  );

  const getAttemptById = useCallback(
    (attemptId: string) => state.attempts.find((a) => a.id === attemptId),
    [state.attempts]
  );

  const getAttemptsByQuiz = useCallback(
    (quizId: string) => state.attempts.filter((a) => a.quizId === quizId),
    [state.attempts]
  );

  const publishedQuizzes = useMemo(
    () => state.quizzes.filter((q) => q.isPublished),
    [state.quizzes]
  );

  return {
    state,
    publishedQuizzes,
    actions: {
      createQuiz,
      updateQuiz,
      deleteQuiz,
      publishQuiz,
      unpublishQuiz,
      startAttempt,
      submitAnswer,
      completeAttempt,
      addToTodo,
      removeFromTodo,
      getQuizById,
      getAttemptById,
      getAttemptsByQuiz,
    },
  };
}
