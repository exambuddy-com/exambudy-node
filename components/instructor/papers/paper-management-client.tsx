"use client";

import { useState } from "react";
import { CreateAssessmentForm } from "@/components/instructor/papers/create-assessment-form";
import { AssessmentList } from "@/components/instructor/papers/assessment-list";

interface PaperManagementClientProps {
    initialQuizzes: any[];
}

export function PaperManagementClient({ initialQuizzes }: PaperManagementClientProps) {
    const [selectedQuizId, setSelectedQuizId] = useState<string | null>(null);
    const [quizzes, setQuizzes] = useState(initialQuizzes);

    const selectedQuiz = selectedQuizId ? quizzes.find(q => q.id === selectedQuizId) : null;

    const handleSuccess = async () => {
        // In a real app we might re-fetch or optimistically update.
        // For now, since we use Server Actions with revalidatePath, 
        // we might not see the update immediately in this local state 
        // unless we refresh or fetch again. 
        // But revalidatePath should update the server component's data on next navigation.

        // A simple way to refresh the list without full reload is difficult without strict data fetching pattern.
        // We will just let the user know and maybe clear selection.
        setSelectedQuizId(null);
        // Ideally we should refresh the list. 
        // We can reload the page or use a router.refresh()
        window.location.reload();
    };

    return (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 h-[calc(100vh-12rem)]">
            {/* Left Column: Form (2/3 width) */}
            <div className="lg:col-span-2 space-y-6 overflow-y-auto pr-4">
                <div className="rounded-xl border bg-card p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-semibold">
                            {selectedQuizId ? "Edit Assessment" : "Create New Assessment"}
                        </h2>
                    </div>

                    {/* Key forces re-mount when selection changes to reset form properly */}
                    <CreateAssessmentForm
                        key={selectedQuizId || 'new'}
                        initialData={selectedQuiz}
                        onSuccess={handleSuccess}
                    />
                </div>
            </div>

            {/* Right Column: List (1/3 width) */}
            <div className="lg:col-span-1 border-l pl-8">
                <AssessmentList
                    quizzes={quizzes}
                    selectedId={selectedQuizId}
                    onSelect={setSelectedQuizId}
                />
            </div>
        </div>
    );
}
