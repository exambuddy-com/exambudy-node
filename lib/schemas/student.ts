import { z } from "zod";

export const subjectMarkSchema = z.object({
  subjectName: z.string().min(1, "Subject name is required"),
  lastTermAverageMark: z
    .number()
    .min(0, "Mark must be at least 0")
    .max(100, "Mark must be at most 100"),
});

export const studentRegistrationSchema = z.object({
  userId: z.string().min(1, "User is required"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  telephone: z
    .string()
    .min(1, "Telephone is required")
    .regex(
      /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,9}$/,
      "Invalid phone number"
    ),
  schoolAddress: z.string().optional(),
  district: z.string().min(1, "District is required"),
  gradeLevel: z.string().min(1, "Grade level is required"),
  mediumOfKnowledge: z.enum(["English", "Sinhala", "Tamil"], {
    message: "Please select a medium",
  }),
  parentGuardianName: z.string().optional(),
  parentGuardianTelephone: z
    .string()
    .optional()
    .refine(
      (val) =>
        !val ||
        /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,9}$/.test(val),
      "Invalid phone number"
    ),
  subjects: z.array(subjectMarkSchema).min(1, "At least one subject is required"),
});

export type SubjectMark = z.infer<typeof subjectMarkSchema>;
export type StudentRegistration = z.infer<typeof studentRegistrationSchema>;
