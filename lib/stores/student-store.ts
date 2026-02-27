"use client";

import { useCallback, useState } from "react";
import { produce } from "immer";
import type { StudentRegistration } from "../schemas/student";

export interface Student extends StudentRegistration {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  registeredAt: Date;
  xp: number;
  level: number;
}

export interface StudentStoreState {
  students: Student[];
  currentStudentId: string | null; // Simulating logged-in student
}

const initialState: StudentStoreState = {
  students: [],
  currentStudentId: null,
};

function generateId(): string {
  return `student_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function useStudentStore() {
  const [state, setState] = useState<StudentStoreState>(initialState);

  const addStudent = useCallback((data: StudentRegistration): Student => {
    const student: Student = {
      ...data,
      id: generateId(),
      registeredAt: new Date(),
      xp: 0,
      level: 1,
    };

    setState(
      produce((draft) => {
        draft.students.push(student);
        // Auto-login the first student for demo purposes
        if (!draft.currentStudentId) {
          draft.currentStudentId = student.id;
        }
      })
    );

    return student;
  }, []);

  const updateStudent = useCallback(
    (id: string, data: Partial<StudentRegistration>) => {
      setState(
        produce((draft) => {
          const index = draft.students.findIndex((s) => s.id === id);
          if (index !== -1) {
            Object.assign(draft.students[index], data);
          }
        })
      );
    },
    []
  );

  const deleteStudent = useCallback((id: string) => {
    setState(
      produce((draft) => {
        const index = draft.students.findIndex((s) => s.id === id);
        if (index !== -1) {
          draft.students.splice(index, 1);
        }
      })
    );
  }, []);

  const awardXp = useCallback((studentId: string, amount: number) => {
    setState(
      produce((draft) => {
        const student = draft.students.find((s) => s.id === studentId);
        if (student) {
          student.xp = (student.xp || 0) + amount;
          // Simple level up formula: Level = 1 + floor(XP / 100)
          const newLevel = 1 + Math.floor(student.xp / 100);
          if (newLevel > (student.level || 1)) {
            student.level = newLevel;
          }
        }
      })
    );
  }, []);

  const getStudentById = useCallback(
    (id: string) => state.students.find((s) => s.id === id),
    [state.students]
  );

  const getStudentByName = useCallback(
    (name: string) => state.students.find((s) => `${s.firstName} ${s.lastName}` === name),
    [state.students]
  );

  return {
    state,
    actions: {
      addStudent,
      updateStudent,
      deleteStudent,
      awardXp,
      getStudentById,
      getStudentByName,
    },
  };
}
