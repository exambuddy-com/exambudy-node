import { Button } from "@/components/ui/button";
import { MoreVertical, Trash2, Eye, EyeOff } from "lucide-react";
import { useLMS } from "@/lib/providers/lms-provider";
import { format } from "date-fns";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function PublishedPapersList() {
    const { quiz } = useLMS();
    const quizzes = quiz.state.quizzes;

    const handleDelete = (id: string) => {
        if (confirm("Are you sure you want to delete this assessment?")) {
            quiz.actions.deleteQuiz(id);
        }
    };

    const handleTogglePublish = (id: string, isPublished: boolean) => {
        if (isPublished) {
            quiz.actions.unpublishQuiz(id);
        } else {
            quiz.actions.publishQuiz(id);
        }
    };

    if (quizzes.length === 0) {
        return (
            <div className="text-center py-12 border rounded-xl bg-muted/10">
                <p className="text-muted-foreground">No assessments created yet.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-bold">Published Papers</h2>
                    <p className="text-sm text-muted-foreground">Track and manage your recently created assessments.</p>
                </div>
            </div>

            <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
                <div className="grid grid-cols-12 gap-4 border-b bg-muted/40 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <div className="col-span-5">Assessment Title</div>
                    <div className="col-span-2">Category</div>
                    <div className="col-span-2">Date Created</div>
                    <div className="col-span-2">Submissions</div>
                    <div className="col-span-1">Status</div>
                </div>

                <div className="divide-y">
                    {quizzes.map((paper) => {
                        const attempts = quiz.actions.getAttemptsByQuiz(paper.id);
                        const submissionCount = attempts.length;

                        return (
                            <div key={paper.id} className="grid grid-cols-12 gap-4 px-6 py-4 items-center text-sm">
                                <div className="col-span-5 flex items-center gap-3">
                                    <div className={`flex h-8 w-8 items-center justify-center rounded-md bg-blue-500 text-white font-bold`}>
                                        {paper.title.substring(0, 1).toUpperCase()}
                                    </div>
                                    <span className="font-semibold">{paper.title}</span>
                                </div>
                                <div className="col-span-2">
                                    <span className="inline-flex items-center rounded-md bg-muted px-2 py-1 text-xs font-medium ring-1 ring-inset ring-gray-500/10">
                                        {paper.subject || "General"}
                                    </span>
                                </div>
                                <div className="col-span-2 text-muted-foreground">
                                    {format(new Date(paper.createdAt), "Oct d, yyyy")}
                                </div>
                                <div className="col-span-2">
                                    <div className="flex items-center gap-2">
                                        <span className="font-semibold">{submissionCount}</span>
                                        {/* Mock total students for now as we don't have enrollment per quiz */}
                                        <span className="text-muted-foreground text-xs">attempts</span>
                                    </div>
                                </div>
                                <div className="col-span-1 flex items-center justify-between">
                                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${paper.isPublished ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                        <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${paper.isPublished ? 'bg-green-600' : 'bg-yellow-600'}`}></span>
                                        {paper.isPublished ? "Active" : "Draft"}
                                    </span>

                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                                <MoreVertical className="h-4 w-4 text-muted-foreground" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem onClick={() => handleTogglePublish(paper.id, paper.isPublished)}>
                                                {paper.isPublished ? (
                                                    <><EyeOff className="mr-2 h-4 w-4" /> Unpublish</>
                                                ) : (
                                                    <><Eye className="mr-2 h-4 w-4" /> Publish</>
                                                )}
                                            </DropdownMenuItem>
                                            <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => handleDelete(paper.id)}>
                                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    );
}
