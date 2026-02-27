"use server";

import { prisma as db } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

interface QuestionInput {
    text: string;
    explanation?: string;
    difficulty: "EASY" | "MEDIUM" | "HARD";
    options: {
        text: string;
        isCorrect: boolean;
    }[];
}

interface CreateQuizInput {
    title: string;
    description?: string;
    gradeLevel: string;
    subject: string;
    medium: "English" | "Sinhala" | "Tamil";
    stream?: string;
    duration: number;
    xp: number;
    isPublished?: boolean;
    questions: QuestionInput[];
}

export async function createQuizAction(data: CreateQuizInput) {
    try {
        const quiz = await db.quiz.create({
            data: {
                title: data.title,
                description: data.description,
                gradeLevel: data.gradeLevel,
                subject: data.subject,
                medium: data.medium,
                stream: data.stream,
                duration: data.duration, // Ensure this is expected to be number
                xp: data.xp, // Ensure this is expected to be number
                isPublished: data.isPublished || false,
                questions: {
                    create: data.questions.map((q) => ({
                        text: q.text,
                        explanation: q.explanation,
                        difficulty: q.difficulty,
                        options: {
                            create: q.options.map((opt) => ({
                                text: opt.text,
                                isCorrect: opt.isCorrect,
                            })),
                        },
                    })),
                },
            },
            include: {
                questions: {
                    include: {
                        options: true,
                    },
                },
            },
        });

        revalidatePath("/instructor/papers");
        return { success: true, quizId: quiz.id, quiz };
    } catch (error) {
        console.error("Error creating quiz:", error);
        return { success: false, error: "Failed to create quiz" };
    }
}

export async function getQuizzesAction() {
    try {
        const quizzes = await db.quiz.findMany({
            orderBy: {
                updatedAt: "desc",
            },
            include: {
                questions: {
                    include: {
                        options: true,
                    },
                },
            },
        });
        return { success: true, quizzes };
    } catch (error) {
        console.error("Error fetching quizzes:", error);
        return { success: false, error: "Failed to fetch quizzes" };
    }
}

export async function updateQuizAction(id: string, data: CreateQuizInput) {
    try {
        // First, delete existing questions (simplest approach for full update)
        // In a real prod app, you might want to diff and update, but for this generic editor, replacing is safer for consistency

        // Transaction to ensure atomicity
        const quiz = await db.$transaction(async (tx) => {
            // 1. Delete existing questions (and options via cascade)
            await tx.question.deleteMany({
                where: { quizId: id }
            });

            // 2. Update quiz details and create new questions
            return await tx.quiz.update({
                where: { id },
                data: {
                    title: data.title,
                    description: data.description,
                    gradeLevel: data.gradeLevel,
                    subject: data.subject,
                    medium: data.medium,
                    stream: data.stream,
                    duration: data.duration,
                    xp: data.xp,
                    isPublished: data.isPublished,
                    questions: {
                        create: data.questions.map((q) => ({
                            text: q.text,
                            explanation: q.explanation,
                            difficulty: q.difficulty,
                            options: {
                                create: q.options.map((opt) => ({
                                    text: opt.text,
                                    isCorrect: opt.isCorrect,
                                })),
                            },
                        })),
                    },
                },
                include: {
                    questions: {
                        include: {
                            options: true,
                        },
                    },
                },
            });
        });

        revalidatePath("/instructor/papers");
        return { success: true, quizId: quiz.id, quiz };
    } catch (error) {
        console.error("Error updating quiz:", error);
        return { success: false, error: "Failed to update quiz" };
    }
}
