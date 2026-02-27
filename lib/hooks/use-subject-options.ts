import { useMemo } from "react";
import { subjectOptions } from "@/lib/data/subjects";

interface UseSubjectOptionsProps {
    gradeLevel: string;
    advancedLevelStream?: string;
}

export function useSubjectOptions({
    gradeLevel,
    advancedLevelStream = "",
}: UseSubjectOptionsProps) {
    const isPrimaryLevel = [
        "grade_1",
        "grade_2",
        "grade_3",
        "grade_4",
        "grade_5",
    ].includes(gradeLevel);

    const isSecondaryLevel = [
        "grade_6",
        "grade_7",
        "grade_8",
        "grade_9",
        "grade_10",
        "grade_11",
    ].includes(gradeLevel);

    const isAdvancedLevel = ["grade_12", "grade_13"].includes(gradeLevel);

    const subjectGroups = useMemo(() => {
        if (isPrimaryLevel) {
            return [
                {
                    label: "Primary Subjects",
                    items: subjectOptions.primary_education_grades_1_5,
                },
            ];
        }

        if (isSecondaryLevel) {
            return [
                {
                    label: "Core Subjects",
                    items: subjectOptions.secondary_education_grades_6_11.core_subjects,
                },
                {
                    label: "Elective Subjects",
                    items: subjectOptions.secondary_education_grades_6_11.elective_subjects,
                },
            ];
        }

        if (isAdvancedLevel && advancedLevelStream) {
            const streamSubjects =
                subjectOptions.advanced_level_grades_12_13[
                advancedLevelStream as keyof typeof subjectOptions.advanced_level_grades_12_13
                ];
            return streamSubjects
                ? [
                    {
                        label: "Stream Subjects",
                        items: streamSubjects,
                    },
                ]
                : [];
        }

        return [];
    }, [advancedLevelStream, isAdvancedLevel, isPrimaryLevel, isSecondaryLevel]);

    return {
        isPrimaryLevel,
        isSecondaryLevel,
        isAdvancedLevel,
        subjectGroups,
        showStreamSelect: isAdvancedLevel,
    };
}
