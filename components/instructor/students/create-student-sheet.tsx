"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { StudentForm } from "@/components/instructor/students/student-form";

export function CreateStudentSheet() {
    const [open, setOpen] = useState(false);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button size="lg">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Student
                </Button>
            </SheetTrigger>
            <SheetContent className="w-[90vw] sm:max-w-160 overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>Create New Student</SheetTitle>
                    <SheetDescription>
                        Create a new user account and Student profile in one step.
                    </SheetDescription>
                </SheetHeader>
                <div className="p-4">
                    <StudentForm onSuccess={() => setOpen(false)} />
                </div>
            </SheetContent>
        </Sheet>
    );
}
