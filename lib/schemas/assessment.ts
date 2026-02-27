import { z } from "zod";

export const createAssessmentSchema = z.object({
    title: z
        .string()
        .min(3, { message: "Title must be at least 3 characters." })
        .max(100, { message: "Title must be less than 100 characters." }),
    gradeLevel: z.string().min(1, { message: "Please select a grade level." }),
    stream: z.string().optional(),
    medium: z.string().min(1, { message: "Please select a medium of instruction." }),
    subject: z.string().min(1, { message: "Please select a subject." }),
    duration: z.string()
        .refine((val) => !isNaN(Number(val)) && Number(val) >= 5, { message: "Duration must be at least 5 minutes." })
        .refine((val) => Number(val) <= 180, { message: "Duration must be less than 180 minutes." }),
    xp: z.string()
        .refine((val) => !isNaN(Number(val)) && Number(val) >= 10, { message: "XP must be at least 10." })
        .refine((val) => Number(val) <= 1000, { message: "XP must be less than 1000." }),
}).refine((data) => {
    return true;
});

export type CreateAssessmentInput = z.infer<typeof createAssessmentSchema>;
