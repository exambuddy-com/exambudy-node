
import type { SubjectMark } from "@/lib/schemas/student";

export type SubjectField = "subjectName" | "lastTermAverageMark";

export interface FormState {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  telephone: string;
  schoolAddress: string;
  district: string;
  gradeLevel: string;
  mediumOfKnowledge: string;
  parentGuardianName: string;
  parentGuardianTelephone: string;
  subjects: Array<{ subjectName: string; lastTermAverageMark: number }>;
}

export interface FieldErrorMap {
  [key: string]: string | undefined;
}

export type SubjectErrorMap = Record<
  number,
  { subjectName?: string; lastTermAverageMark?: string }
>;
