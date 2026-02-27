"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    FileQuestion,
    ClipboardList,
    Users,
    LayoutDashboard,
    FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const navItems = [
    { href: "/instructor/papers", label: "Papers", icon: FileText },
    { href: "/instructor/students", label: "Students", icon: Users },
];




export function InstructorSidebar() {
    const pathname = usePathname();

    return (
        <div className="flex h-screen w-64 flex-col border-r bg-card">
            <div className="p-6">
                <Link href="/instructor/papers" className="flex items-center gap-2">
                    <img
                        src="/ExamBudyLogo.png"
                        alt="ExamBudy Logo"
                        className="h-8 object-contain"
                    />
                </Link>
                <p className="text-xs text-muted-foreground ml-2 mt-1">Teacher Admin</p>
            </div>

            <div className="flex-1 overflow-auto px-4 py-2">
                <nav className="flex flex-col gap-1 space-y-1">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
                                    isActive ? "bg-accent/50 text-primary border-r-2 border-primary rounded-r-none" : "text-muted-foreground"
                                )}
                            >
                                <item.icon className={cn("h-4 w-4", isActive ? "text-primary" : "text-muted-foreground")} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* User Profile Section - Optional if not in header */}
            {/* <div className="border-t p-4">
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src="/placeholder-user.jpg" />
            <AvatarFallback>TA</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-medium">Teacher Admin</p>
            <p className="text-xs text-muted-foreground">admin@edumaster.com</p>
          </div>
        </div>
      </div> */}
        </div>
    );
}
