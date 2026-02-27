import { getStudents } from "@/actions/student";
import { StudentTable } from "@/components/instructor/students/student-table";
import { CreateStudentSheet } from "@/components/instructor/students/create-student-sheet";

export default async function StudentsPage() {
  const result = await getStudents();

  // Handle case where getStudents returns { success, students, error } or just data
  const students = result.success ? result.students : [];
  const error = result.success ? null : result.error;

  if (error) {
    return <div>Error loading students: {error}</div>;
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-7xl">
      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Students</h1>
            <p className="text-muted-foreground mt-1">
              View and manage registered students
            </p>
          </div>

          <CreateStudentSheet />
        </div>

        {/* Student Table */}
        <StudentTable data={students || []} />
      </div>
    </div>
  );
}
