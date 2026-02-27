import { produce } from "immer"

import {
  studentRegistrationSchema,
  type SubjectMark,
} from "@/lib/schemas/student"

interface FormState {
  firstName: string
  lastName: string
  dateOfBirth: string
  email: string
  telephone: string
  schoolAddress: string
  district: string
  gradeLevel: string
  mediumOfKnowledge: string
  parentGuardianName: string
  parentGuardianTelephone: string
  subjects: SubjectMark[]
}

interface FieldErrorMap {
  [key: string]: string | undefined
}

type SubjectErrorMap = Record<
  number,
  { subjectName?: string; lastTermAverageMark?: string }
>

const initialFormState: FormState = {
  firstName: "",
  lastName: "",
  dateOfBirth: "",
  email: "",
  telephone: "",
  schoolAddress: "",
  district: "",
  gradeLevel: "",
  mediumOfKnowledge: "",
  parentGuardianName: "",
  parentGuardianTelephone: "",
  subjects: [{ subjectName: "", lastTermAverageMark: 0 }],
}

const updateFormField = <K extends keyof FormState>(
  form: FormState,
  field: K,
  value: FormState[K]
) =>
  produce(form, (draft) => {
    draft[field] = value
  })

const addSubjectRow = (form: FormState) =>
  produce(form, (draft) => {
    draft.subjects.push({ subjectName: "", lastTermAverageMark: 0 })
  })

const removeSubjectRow = (form: FormState, index: number) =>
  produce(form, (draft) => {
    if (draft.subjects.length > 1) {
      draft.subjects.splice(index, 1)
    }
  })

const updateSubjectField = (
  form: FormState,
  index: number,
  field: keyof SubjectMark,
  value: string | number
) =>
  produce(form, (draft) => {
    if (field === "lastTermAverageMark") {
      draft.subjects[index][field] = Number(value) || 0
    } else {
      draft.subjects[index][field] = value as string
    }
  })

const validateStudentRegistration = (form: FormState) => {
  const dataToValidate = {
    ...form,
    mediumOfKnowledge: form.mediumOfKnowledge || undefined,
    parentGuardianName: form.parentGuardianName || undefined,
    parentGuardianTelephone: form.parentGuardianTelephone || undefined,
  }

  return studentRegistrationSchema.safeParse(dataToValidate)
}

export {
  addSubjectRow,
  initialFormState,
  removeSubjectRow,
  updateFormField,
  updateSubjectField,
  validateStudentRegistration,
}
export type { FieldErrorMap, FormState, SubjectErrorMap }
