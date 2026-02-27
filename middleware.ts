import { Role } from "@/types/auth";
import { NextRequest, NextResponse } from "next/server";
import { decrypt } from "@/lib/session";

// 1. Specify protected and public routes
const protectedRoutes = ["/instructor", "/student"];
const publicRoutes = ["/login", "/signup", "/"];

export default async function middleware(req: NextRequest) {
    // 2. Check if the current route is protected or public
    const path = req.nextUrl.pathname;
    const isProtectedRoute = protectedRoutes.some((route) =>
        path.startsWith(route)
    );
    const isPublicRoute = publicRoutes.includes(path);

    // 3. Decrypt the session from the cookie
    const cookie = req.cookies.get("session")?.value;
    const session = await decrypt(cookie);

    // 4. Redirect to /login if the user is not authenticated
    if (isProtectedRoute && !session?.userId) {
        return NextResponse.redirect(new URL("/login", req.nextUrl));
    }

    // 5. Redirect to /dashboard if the user is authenticated
    if (
        isPublicRoute &&
        session?.userId &&
        !req.nextUrl.pathname.startsWith("/dashboard")
    ) {
        // Redirect based on role if trying to access login page while authenticated
        if (path === "/login") {
            if (session.role === Role.ADMIN) {
                return NextResponse.redirect(new URL("/instructor", req.nextUrl));
            } else if (session.role === Role.INSTRUCTOR) {
                return NextResponse.redirect(new URL("/instructor", req.nextUrl));
            } else if (session.role === Role.STUDENT) {
                return NextResponse.redirect(new URL("/student", req.nextUrl));
            }
        }
    }

    // 6. Role-based access control
    if (isProtectedRoute && session?.userId) {
        if (
            path.startsWith("/instructor") &&
            session.role !== Role.INSTRUCTOR &&
            session.role !== Role.ADMIN
        ) {
            return NextResponse.redirect(new URL("/", req.nextUrl));
        }

        if (path.startsWith("/student") && session.role !== Role.STUDENT) {
            return NextResponse.redirect(new URL("/", req.nextUrl));
        }
    }

    return NextResponse.next();
}

// Routes Middleware should not run on
export const config = {
    matcher: ["/((?!api|_next/static|_next/image|.*\\.png$).*)"],
};
