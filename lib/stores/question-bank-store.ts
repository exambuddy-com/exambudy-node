"use client";

import { useCallback, useMemo, useState } from "react";
import { produce } from "immer";
import type {
  ParsedQuestion,
  CSVRowError,
  CSVParseResult,
} from "../schemas/question";

export interface QuestionBankState {
  questions: ParsedQuestion[];
  parseResult: CSVParseResult | null;
  isUploading: boolean;
  uploadProgress: number;
}

const initialState: QuestionBankState = {
  questions: [],
  parseResult: null,
  isUploading: false,
  uploadProgress: 0,
};

export function useQuestionBankStore() {
  const [state, setState] = useState<QuestionBankState>(initialState);

  const setParseResult = useCallback((result: CSVParseResult) => {
    setState(
      produce((draft) => {
        draft.parseResult = result;
        draft.isUploading = false;
        draft.uploadProgress = 100;
      })
    );
  }, []);

  const setUploading = useCallback((isUploading: boolean) => {
    setState(
      produce((draft) => {
        draft.isUploading = isUploading;
        if (isUploading) {
          draft.uploadProgress = 0;
        }
      })
    );
  }, []);

  const setUploadProgress = useCallback((progress: number) => {
    setState(
      produce((draft) => {
        draft.uploadProgress = progress;
      })
    );
  }, []);

  const importValidQuestions = useCallback(() => {
    setState(
      produce((draft) => {
        if (draft.parseResult) {
          draft.questions.push(...draft.parseResult.validQuestions);
          draft.parseResult = null;
        }
      })
    );
  }, []);

  const clearParseResult = useCallback(() => {
    setState(
      produce((draft) => {
        draft.parseResult = null;
        draft.uploadProgress = 0;
      })
    );
  }, []);

  const removeQuestion = useCallback((questionId: string) => {
    setState(
      produce((draft) => {
        const index = draft.questions.findIndex((q) => q.id === questionId);
        if (index !== -1) {
          draft.questions.splice(index, 1);
        }
      })
    );
  }, []);

  const clearAllQuestions = useCallback(() => {
    setState(
      produce((draft) => {
        draft.questions = [];
      })
    );
  }, []);

  const stats = useMemo(() => {
    const categories = new Set(
      state.questions.map((q) => q.category).filter(Boolean)
    );
    const difficulties = {
      easy: state.questions.filter((q) => q.difficulty === "easy").length,
      medium: state.questions.filter((q) => q.difficulty === "medium").length,
      hard: state.questions.filter((q) => q.difficulty === "hard").length,
    };

    return {
      total: state.questions.length,
      categories: categories.size,
      difficulties,
    };
  }, [state.questions]);

  return {
    state,
    stats,
    actions: {
      setParseResult,
      setUploading,
      setUploadProgress,
      importValidQuestions,
      clearParseResult,
      removeQuestion,
      clearAllQuestions,
    },
  };
}
