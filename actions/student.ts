"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { userRegistrationSchema } from "@/lib/schemas/user";
import { studentRegistrationSchema } from "@/lib/schemas/student";
import { z } from "zod";

// Composed schema for the unified form
const createStudentSchema = userRegistrationSchema.merge(studentRegistrationSchema.omit({ userId: true }));

export type CreateStudentInput = z.infer<typeof createStudentSchema>;

export async function getStudent(id: string) {
    try {
        const student = await prisma.student.findUnique({
            where: { id },
            include: {
                user: {
                    select: {
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
                subjects: true,
            },
        });

        if (!student) {
            return { success: false, error: "Student not found" };
        }

        return { success: true, student };
    } catch (error) {
        console.error("Error fetching student:", error);
        return { success: false, error: "Failed to fetch student" };
    }
}

export async function updateStudent(id: string, data: Partial<CreateStudentInput>) {
    try {
        // We only support updating student details for now, not user email/password in this action essentially
        // But let's allow updating distinct fields if provided

        // Separate User and Student fields
        const {
            firstName, lastName, email,
            dateOfBirth, telephone, schoolAddress, district,
            gradeLevel, mediumOfKnowledge,
            parentGuardianName, parentGuardianTelephone,
            subjects
        } = data;

        await prisma.$transaction(async (tx) => {
            // 1. Update Student
            await tx.student.update({
                where: { id },
                data: {
                    dateOfBirth, telephone, schoolAddress, district,
                    gradeLevel, mediumOfKnowledge,
                    parentGuardianName, parentGuardianTelephone,
                    // Handle subjects update - delete existing and recreate is simplest strategy for now 
                    // or smarter update. Recreating is easier.
                    subjects: subjects ? {
                        deleteMany: {},
                        create: subjects.map((s) => ({
                            subjectName: s.subjectName,
                            lastTermAverageMark: s.lastTermAverageMark,
                        })),
                    } : undefined,
                }
            });

            // 2. Update User if name changed
            if (firstName || lastName) {
                const student = await tx.student.findUnique({ where: { id }, select: { userId: true } });
                if (student?.userId) {
                    await tx.user.update({
                        where: { id: student.userId },
                        data: { firstName, lastName }
                    });
                }
            }
        });

        revalidatePath("/instructor/students");
        return { success: true };
    } catch (error) {
        console.error("Error updating student:", error);
        return { success: false, error: "Failed to update student" };
    }
}

export async function getStudents() {
    try {
        const students = await prisma.student.findMany({
            include: {
                user: {
                    select: {
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
                subjects: true,
            },
            orderBy: {
                createdAt: "desc",
            },
        });
        return { success: true, students };
    } catch (error) {
        console.error("Error fetching students:", error);
        return { success: false, error: "Failed to fetch students" };
    }
}

export async function createStudentUser(data: CreateStudentInput) {
    try {
        // 1. Validate Input
        const result = createStudentSchema.safeParse(data);
        if (!result.success) {
            return { success: false, error: "Invalid input", errors: result.error.flatten() };
        }

        const {
            firstName, lastName, email, password,
            dateOfBirth, telephone, schoolAddress, district,
            gradeLevel, mediumOfKnowledge,
            parentGuardianName, parentGuardianTelephone,
            subjects
        } = result.data;

        // 2. Check for existing user
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            return { success: false, error: "Email is already registered" };
        }

        // 3. Get Student Role
        const role = await prisma.role.findUnique({ where: { name: "STUDENT" } });
        if (!role) {
            return { success: false, error: "Student role configuration missing" };
        }

        // 4. Transaction: Create User + Student
        await prisma.$transaction(async (tx) => {
            const passwordHash = await bcrypt.hash(password, 10);

            // Create User
            const user = await tx.user.create({
                data: {
                    firstName,
                    lastName,
                    email,
                    passwordHash,
                    roleId: role.id,
                },
            });

            // Create Student
            await tx.student.create({
                data: {
                    userId: user.id,
                    dateOfBirth,
                    telephone,
                    schoolAddress,
                    district,
                    gradeLevel,
                    mediumOfKnowledge,
                    parentGuardianName,
                    parentGuardianTelephone,
                    subjects: {
                        create: subjects.map((s) => ({
                            subjectName: s.subjectName,
                            lastTermAverageMark: s.lastTermAverageMark,
                        })),
                    },
                },
            });
        });

        revalidatePath("/instructor/students");
        return { success: true };
    } catch (error) {
        console.error("Error creating student:", error);
        return { success: false, error: "Failed to create student" };
    }
}

export async function deleteStudent(studentId: string) {
    try {
        await prisma.student.delete({
            where: { id: studentId }
        });
        revalidatePath("/instructor/students");
        return { success: true };
    } catch (error) {
        console.error("Error deleting student:", error);
        return { success: false, error: "Failed to delete student" };
    }
}
