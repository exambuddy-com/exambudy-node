import { Metadata } from "next";
import { InstructorSidebar } from "@/components/instructor/sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Menu, LogOut, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { verifySession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logout } from "@/actions/auth";

export const metadata: Metadata = {
  title: "Instructor Dashboard - ExamBudy",
  description: "Manage your courses, quizzes, and question banks",
};

export default async function InstructorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await verifySession();
  let userName = "Instructor";

  if (session?.userId) {
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { firstName: true, lastName: true }
    });
    if (user) {
      userName = `${user.firstName} ${user.lastName}`;
    }
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Sidebar */}
      <aside className="hidden lg:block">
        <InstructorSidebar />
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex h-16 items-center justify-between border-b bg-card px-6">
          {/* Mobile Sidebar Trigger */}
          <div className="lg:hidden mr-4">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64">
                <InstructorSidebar />
              </SheetContent>
            </Sheet>
          </div>

          <div className="mr-auto" />

          <div className="flex items-center gap-4">
            <ThemeToggle />

            <div className="flex items-center gap-3 border-l pl-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2 hover:bg-muted/50 data-[state=open]:bg-muted/50">
                    <span className="text-sm font-medium">{userName}</span>
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <form action={logout}>
                    <button type="submit" className="w-full">
                      <DropdownMenuItem className="cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive">
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Log out</span>
                      </DropdownMenuItem>
                    </button>
                  </form>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-6 bg-muted/20">
          {children}
        </main>
      </div>
    </div>
  );
}
