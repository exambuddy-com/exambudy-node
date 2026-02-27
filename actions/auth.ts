"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { createSession, deleteSession } from "@/lib/session";
import { Role } from "@/types/auth";
import { redirect } from "next/navigation";

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1, "Password is required"),
});

export async function login(prevState: any, formData: FormData) {
    const result = loginSchema.safeParse(Object.fromEntries(formData));

    if (!result.success) {
        return {
            success: false,
            error: "Invalid input",
        };
    }

    const { email, password } = result.data;

    const user = await prisma.user.findUnique({
        where: { email },
        include: { role: true },
    });

    if (!user || !user.isActive) {
        return {
            success: false,
            error: "Invalid email or password",
        };
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
        return {
            success: false,
            error: "Invalid email or password",
        };
    }

    await createSession(user.id, user.role.name);

    // Redirect based on role
    if (user.role.name === Role.ADMIN) {
        redirect("/instructor");
    } else if (user.role.name === Role.INSTRUCTOR) {
        redirect("/instructor");
    } else if (user.role.name === Role.STUDENT) {
        redirect("/student");
    } else {
        redirect("/");
    }
}

export async function logout() {
    await deleteSession();
    redirect("/login");
}
