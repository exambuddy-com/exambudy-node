import { getQuizzesAction } from "@/actions/quiz";
import { PaperManagementClient } from "@/components/instructor/papers/paper-management-client";

export const dynamic = "force-dynamic";

export default async function PaperManagementPage() {
    const { quizzes } = await getQuizzesAction();

    return (
        <div className="space-y-8 h-full">
            {/* Top Section */}
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Assessments</h1>
                <p className="text-muted-foreground">
                    Manage your assessments, create new ones, or edit existing papers.
                </p>
            </div>

            <PaperManagementClient initialQuizzes={quizzes || []} />
        </div>
    );
}
