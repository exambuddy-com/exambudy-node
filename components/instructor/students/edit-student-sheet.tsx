"use client";

import { useEffect, useState } from "react";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { StudentForm } from "@/components/instructor/students/student-form";
import { getStudent } from "@/actions/student";
import { toast } from "sonner";

interface EditStudentSheetProps {
    studentId: string | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function EditStudentSheet({ studentId, open, onOpenChange }: EditStudentSheetProps) {
    const [student, setStudent] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open && studentId) {
            setLoading(true);
            setStudent(null);
            getStudent(studentId)
                .then((result) => {
                    if (result.success) {
                        setStudent(result.student);
                    } else {
                        toast.error(result.error);
                        onOpenChange(false);
                    }
                })
                .catch(() => {
                    toast.error("Failed to load student details");
                    onOpenChange(false);
                })
                .finally(() => {
                    setLoading(false);
                });
        }
    }, [open, studentId, onOpenChange]);

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-[90vw] sm:max-w-160 overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>Student Details</SheetTitle>
                    <SheetDescription>
                        View and edit student information.
                    </SheetDescription>
                </SheetHeader>

                {loading ? (
                    <div className="flex items-center justify-center p-4">
                        Loading student details...
                    </div>
                ) : student ? (
                    <div className="p-4">
                        <StudentForm
                            initialData={student}
                            onSuccess={() => onOpenChange(false)}
                        />
                    </div>
                ) : null}
            </SheetContent>
        </Sheet>
    );
}
