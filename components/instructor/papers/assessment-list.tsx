"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface AssessmentListProps {
    quizzes: any[]; // Using any for now to avoid extensive type imports, but strictly it's the specific Prisma return type
    selectedId: string | null;
    onSelect: (id: string | null) => void;
}

export function AssessmentList({ quizzes, selectedId, onSelect }: AssessmentListProps) {
    return (
        <div className="flex flex-col h-full space-y-4">
            <div className="flex items-center justify-between px-1">
                <h3 className="font-semibold text-lg">Your Assessments</h3>
                <Button
                    size="sm"
                    variant={selectedId === null ? "secondary" : "outline"}
                    onClick={() => onSelect(null)}
                    className="gap-2"
                >
                    <Plus className="h-4 w-4" />
                    Create New
                </Button>
            </div>

            <ScrollArea className="h-[600px] rounded-md border p-4">
                <div className="flex flex-col gap-3">
                    {quizzes.length === 0 ? (
                        <div className="text-center text-muted-foreground py-8">
                            No assessments created yet.
                        </div>
                    ) : (
                        quizzes.map((quiz) => (
                            <button
                                key={quiz.id}
                                onClick={() => onSelect(quiz.id)}
                                className={cn(
                                    "flex flex-col items-start gap-2 rounded-lg border p-3 text-left text-sm transition-all hover:bg-accent",
                                    selectedId === quiz.id && "bg-accent border-primary"
                                )}
                            >
                                <div className="flex w-full flex-col gap-1">
                                    <div className="flex items-center justify-between">
                                        <span className="font-semibold line-clamp-1">
                                            {quiz.title}
                                        </span>
                                        <span className="ml-auto text-xs text-muted-foreground">
                                            {formatDistanceToNow(new Date(quiz.updatedAt), {
                                                addSuffix: true,
                                            })}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <Badge variant="outline" className="text-[10px] px-1 py-0 h-5">
                                            {quiz.gradeLevel.replace("_", " ").toUpperCase()}
                                        </Badge>
                                        <span className="line-clamp-1">
                                            {quiz.subject}
                                        </span>
                                    </div>
                                </div>
                                <div className="line-clamp-2 text-xs text-muted-foreground">
                                    {quiz.questions.length} Questions • {quiz.duration} mins • {quiz.xp} XP
                                </div>
                            </button>
                        ))
                    )}
                </div>
            </ScrollArea>
        </div>
    );
}
