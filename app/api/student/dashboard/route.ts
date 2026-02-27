import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/session";
import { Role } from "@/types/auth";

export async function GET(req: NextRequest) {
    try {
        const session = await verifySession();
        if (!session?.userId || session.role !== Role.STUDENT) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const student = await prisma.student.findUnique({
            where: { userId: session.userId },
            include: {
                user: {
                    select: {
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
                subjects: true,
                quizAttempts: {
                    include: {
                        quiz: true,
                    },
                    orderBy: {
                        completedAt: 'desc'
                    },
                    take: 5
                }
            },
        });

        if (!student) {
            return NextResponse.json({ error: "Student profile not found" }, { status: 404 });
        }

        // Calculate XP
        const allAttempts = await prisma.quizAttempt.findMany({
            where: { studentId: student.id, completedAt: { not: null } },
            include: { quiz: true }
        });

        let totalXP = 0;
        allAttempts.forEach(attempt => {
            if (attempt.score !== null) {
                // Granting full quiz XP if they completed it
                totalXP += attempt.quiz.xp;
            }
        });

        const level = Math.floor(totalXP / 1000) + 1;
        const currentLevelXP = totalXP % 1000;
        const xpProgress = {
            totalXP,
            level,
            currentLevelXP,
            nextLevelXP: 1000,
        };

        // Suggested Exams based on weakest subjects first
        const subjectMarks = [...student.subjects].sort((a, b) => a.lastTermAverageMark - b.lastTermAverageMark);
        const weakSubjects = subjectMarks.map(s => s.subjectName);

        let suggestedExams = await prisma.quiz.findMany({
            where: {
                isPublished: true,
                gradeLevel: student.gradeLevel,
                medium: student.mediumOfKnowledge,
                attempts: {
                    none: {
                        studentId: student.id,
                        completedAt: { not: null }
                    }
                }
            },
            take: 20,
        });

        suggestedExams.sort((a, b) => {
            const indexA = weakSubjects.indexOf(a.subject);
            const indexB = weakSubjects.indexOf(b.subject);

            if (indexA !== -1 && indexB !== -1) return indexA - indexB;
            if (indexA !== -1) return -1;
            if (indexB !== -1) return 1;

            return 0;
        });

        return NextResponse.json({
            student: {
                id: student.id,
                name: `${student.user.firstName} ${student.user.lastName}`,
                gradeLevel: student.gradeLevel,
                userId: student.userId
            },
            xpProgress,
            recentExams: student.quizAttempts,
            suggestedExams: suggestedExams.slice(0, 5),
        });

    } catch (error) {
        console.error("Dashboard API Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
