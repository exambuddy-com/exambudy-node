"use client";

import {useCallback, useMemo, useState} from "react";
import {useMutation} from "@tanstack/react-query";
import Image from "next/image";
import {useRouter} from "next/navigation";
import {Plus, Trash2} from "lucide-react";
import {Badge} from "@/components/ui/badge";
import {Button} from "@/components/ui/button";
import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from "@/components/ui/card";
import {Field, FieldContent, FieldError, FieldLabel,} from "@/components/ui/field";
import {Input} from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectSeparator,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {Textarea} from "@/components/ui/textarea";

import {DatePickerSimple} from "@/components/date-picker-simple";
import {educationLevels} from "@/lib/data/education-levels";
import {mediumOfKnowledgeOptions} from "@/lib/data/medium-of-knowledge";
import {provinces} from "@/lib/data/provinces";
import {advancedLevelStreams} from "@/lib/data/subjects";
import {useSubjectOptions} from "@/lib/hooks/use-subject-options";
import {
    addSubjectRow,
    initialFormState,
    removeSubjectRow,
    updateFormField,
    updateSubjectField,
    validateStudentRegistration,
} from "@/lib/student-registration-form";
import type {FieldErrorMap, FormState, SubjectErrorMap, SubjectField,} from "@/types/student-registration";
import type {StudentRegistration} from "@/lib/schemas/student";

type StartPageProps = {
    userId?: string;
};

export default function StudentDetails({userId}: StartPageProps) {
    const [form, setForm] = useState<FormState>({
        ...initialFormState,
        userId: userId ?? "",
    });
    const [errors, setErrors] = useState<FieldErrorMap>({});
    const [subjectErrors, setSubjectErrors] = useState<SubjectErrorMap>({});
    const [advancedLevelStream, setAdvancedLevelStream] = useState("");
    const router = useRouter();
    const saveStudentMutation = useMutation({
        mutationFn: async (payload: StudentRegistration) => {
            const response = await fetch("/api/student-registration", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const errorPayload = await response.json().catch(() => null);
                throw new Error(errorPayload?.message ?? "Failed to save registration");
            }

            return await response.json();
        },
        onSuccess: () => {
            setForm(initialFormState);
            setAdvancedLevelStream("");
            router.push("/student/registration/success");
        },
    });

    const {
        isAdvancedLevel,
        subjectGroups
    } = useSubjectOptions({
        gradeLevel: form.gradeLevel,
        advancedLevelStream
    });

    const isGradeSelected = !!form.gradeLevel;
    const isUserLinked = !!form.userId;

    const isSubjectSelectionReady =
        isGradeSelected && (!isAdvancedLevel || !!advancedLevelStream);

    const fieldErrors = useMemo(
        () => ({
            dateOfBirth: errors.dateOfBirth
                ? [{message: errors.dateOfBirth}]
                : undefined,
            telephone: errors.telephone ? [{message: errors.telephone}] : undefined,
            district: errors.district ? [{message: errors.district}] : undefined,
            schoolAddress: errors.schoolAddress
                ? [{message: errors.schoolAddress}]
                : undefined,
            gradeLevel: errors.gradeLevel ? [{message: errors.gradeLevel}] : undefined,
            mediumOfKnowledge: errors.mediumOfKnowledge
                ? [{message: errors.mediumOfKnowledge}]
                : undefined,
            parentGuardianTelephone: errors.parentGuardianTelephone
                ? [{message: errors.parentGuardianTelephone}]
                : undefined,
        }),
        [errors]
    );

    const updateField = useCallback(
        <K extends keyof FormState>(field: K, value: FormState[K]) => {
            setForm((previous) => {
                const next = updateFormField(previous, field, value);
                if (field === "gradeLevel") {
                    return {
                        ...next,
                        subjects: [{subjectName: "", lastTermAverageMark: 0}],
                    };
                }
                return next;
            });
            if (field === "gradeLevel") {
                setAdvancedLevelStream("");
                setSubjectErrors({});
            }
            if (errors[field]) {
                setErrors((previous) => {
                    const next = {...previous};
                    delete next[field];
                    return next;
                });
            }
        },
        [errors]
    );

    const addSubject = useCallback(() => {
        setForm((previous) => addSubjectRow(previous));
    }, []);

    const removeSubject = useCallback((index: number) => {
        setForm((previous) => removeSubjectRow(previous, index));
        setSubjectErrors((previous) => {
            if (!previous[index]) {
                return previous;
            }
            const next = {...previous};
            delete next[index];
            return next;
        });
    }, []);

    const updateSubject = useCallback(
        (index: number, field: SubjectField, value: string | number) => {
            setForm((previous) => updateSubjectField(previous, index, field, value));
            if (subjectErrors[index]?.[field]) {
                setSubjectErrors((previous) => {
                    const current = previous[index];
                    if (!current) {
                        return previous;
                    }
                    const next = {...previous};
                    const updatedEntry = {...current};
                    delete updatedEntry[field];
                    if (Object.keys(updatedEntry).length === 0) {
                        delete next[index];
                    } else {
                        next[index] = updatedEntry;
                    }
                    return next;
                });
            }
        },
        [subjectErrors]
    );

    const handleSubmit = useCallback(
        (event: React.FormEvent) => {
            event.preventDefault();
            setErrors({});
            setSubjectErrors({});

            const result = validateStudentRegistration(form);

            if (!result.success) {
                const newErrors: FieldErrorMap = {};
                const newSubjectErrors: SubjectErrorMap = {};

                result.error.issues.forEach((issue) => {
                    const path = issue.path;
                    if (path[0] === "subjects" && typeof path[1] === "number") {
                        const index = path[1];
                        const field = path[2] as SubjectField;
                        if (!newSubjectErrors[index]) {
                            newSubjectErrors[index] = {};
                        }
                        newSubjectErrors[index][field] = issue.message;
                    } else {
                        newErrors[path[0] as string] = issue.message;
                    }
                });

                setErrors(newErrors);
                setSubjectErrors(newSubjectErrors);

                setTimeout(() => {
                    const firstError = document.querySelector(".border-destructive");
                    if (firstError) {
                        firstError.scrollIntoView({behavior: "smooth", block: "center"});
                    }
                }, 100);

                return;
            }
            saveStudentMutation.mutate(result.data);
        },
        [form, saveStudentMutation]
    );

    const resetForm = useCallback(() => {
        setForm((previous) => ({
            ...initialFormState,
            userId: previous.userId,
        }));
        setErrors({});
        setSubjectErrors({});
        setAdvancedLevelStream("");
    }, []);

    return (
        <div className="container mx-auto py-8 px-4 max-w-4xl">
            <div className="flex flex-col gap-6">
                <div className="text-center">
                    <div className="mb-4 flex items-center justify-center">
                        <Image
                            src="/ExamBudyLogo.png"
                            alt="ExamBudy"
                            width={240}
                            height={80}
                            priority
                        />
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Student Registration
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Register a new student with their academic information
                    </p>
                    {!isUserLinked && (
                        <p className="mt-3 text-sm text-destructive">
                            Please complete user registration first.
                        </p>
                    )}
                </div>

                <form onSubmit={handleSubmit}>
                    <Card className="mb-6">
                        <CardHeader>
                            <CardTitle>Personal Information</CardTitle>
                            <CardDescription>
                                Enter the student&apos;s basic details
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <DatePickerSimple
                                    id="dateOfBirth"
                                    label="Date of Birth"
                                    value={form.dateOfBirth}
                                    onChange={(value) => updateField("dateOfBirth", value)}
                                    error={errors.dateOfBirth}
                                    required
                                />

                                <Field>
                                    <FieldLabel htmlFor="telephone">
                                        Telephone <span className="text-destructive">*</span>
                                    </FieldLabel>
                                    <FieldContent>
                                        <Input
                                            id="telephone"
                                            type="tel"
                                            value={form.telephone}
                                            onChange={(e) => updateField("telephone", e.target.value)}
                                            aria-invalid={!!errors.telephone}
                                            placeholder="+94 XX XXX XXXX"
                                        />
                                        <FieldError errors={fieldErrors.telephone}/>
                                    </FieldContent>
                                </Field>

                                <Field>
                                    <FieldLabel htmlFor="district">
                                        District <span className="text-destructive">*</span>
                                    </FieldLabel>
                                    <FieldContent>
                                        <Select
                                            value={form.district}
                                            onValueChange={(value) => updateField("district", value)}
                                        >
                                            <SelectTrigger
                                                id="district"
                                                className="w-full"
                                                aria-invalid={!!errors.district}
                                            >
                                                <SelectValue placeholder="Select district"/>
                                            </SelectTrigger>
                                            <SelectContent>
                                                {provinces.map((province, provinceIndex) => (
                                                    <SelectGroup key={province.value}>
                                                        <SelectLabel>{province.label}</SelectLabel>
                                                        {province.districts.map((district) => (
                                                            <SelectItem
                                                                key={district.value}
                                                                value={district.value}
                                                            >
                                                                {district.label}
                                                            </SelectItem>
                                                        ))}
                                                        {provinceIndex < provinces.length - 1 && (
                                                            <SelectSeparator/>
                                                        )}
                                                    </SelectGroup>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FieldError errors={fieldErrors.district}/>
                                    </FieldContent>
                                </Field>

                                <Field className="md:col-span-2">
                                    <FieldLabel htmlFor="schoolAddress">
                                        School Address
                                    </FieldLabel>
                                    <FieldContent>
                                        <Textarea
                                            id="schoolAddress"
                                            value={form.schoolAddress}
                                            onChange={(e) =>
                                                updateField("schoolAddress", e.target.value)
                                            }
                                            aria-invalid={!!errors.schoolAddress}
                                            placeholder="Enter complete school address"
                                            rows={3}
                                        />
                                        <FieldError errors={fieldErrors.schoolAddress}/>
                                    </FieldContent>
                                </Field>

                                <Field>
                                    <FieldLabel htmlFor="gradeLevel">
                                        Grade Level <span className="text-destructive">*</span>
                                    </FieldLabel>
                                    <FieldContent>
                                        <Select
                                            value={form.gradeLevel}
                                            onValueChange={(value) =>
                                                updateField("gradeLevel", value)
                                            }
                                        >
                                            <SelectTrigger
                                                id="gradeLevel"
                                                className="w-full"
                                                aria-invalid={!!errors.gradeLevel}
                                            >
                                                <SelectValue placeholder="Select grade level"/>
                                            </SelectTrigger>
                                            <SelectContent>
                                                {educationLevels.map((level, levelIndex) => (
                                                    <SelectGroup key={level.group}>
                                                        <SelectLabel>{level.group}</SelectLabel>
                                                        {level.grades.map((grade) => (
                                                            <SelectItem key={grade.value} value={grade.value}>
                                                                {grade.label}
                                                            </SelectItem>
                                                        ))}
                                                        {levelIndex < educationLevels.length - 1 && (
                                                            <SelectSeparator/>
                                                        )}
                                                    </SelectGroup>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FieldError errors={fieldErrors.gradeLevel}/>
                                    </FieldContent>
                                </Field>

                                {isAdvancedLevel && (
                                    <Field>
                                        <FieldLabel htmlFor="advancedLevelStream">
                                            A/L Stream <span className="text-destructive">*</span>
                                        </FieldLabel>
                                        <FieldContent>
                                            <Select
                                                value={advancedLevelStream}
                                                onValueChange={(value) => {
                                                    setAdvancedLevelStream(value);
                                                    setForm((previous) => ({
                                                        ...previous,
                                                        subjects: [{subjectName: "", lastTermAverageMark: 0}],
                                                    }));
                                                }}
                                            >
                                                <SelectTrigger
                                                    id="advancedLevelStream"
                                                    className="w-full"
                                                >
                                                    <SelectValue placeholder="Select stream"/>
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {advancedLevelStreams.map((stream) => (
                                                        <SelectItem key={stream.value} value={stream.value}>
                                                            {stream.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </FieldContent>
                                    </Field>
                                )}

                                <Field>
                                    <FieldLabel htmlFor="mediumOfKnowledge">
                                        Medium of Knowledge{" "}
                                        <span className="text-destructive">*</span>
                                    </FieldLabel>
                                    <FieldContent>
                                        <Select
                                            value={form.mediumOfKnowledge}
                                            onValueChange={(value) =>
                                                updateField("mediumOfKnowledge", value)
                                            }
                                        >
                                            <SelectTrigger
                                                id="mediumOfKnowledge"
                                                className="w-full"
                                                aria-invalid={!!errors.mediumOfKnowledge}
                                            >
                                                <SelectValue placeholder="Select medium"/>
                                            </SelectTrigger>
                                            <SelectContent>
                                                {mediumOfKnowledgeOptions.map((option) => (
                                                    <SelectItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FieldError errors={fieldErrors.mediumOfKnowledge}/>
                                    </FieldContent>
                                </Field>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="mb-6">
                        <CardHeader>
                            <CardTitle>
                                Parent/Guardian Information{" "}
                                <Badge variant="secondary" className="ml-2">
                                    Optional
                                </Badge>
                            </CardTitle>
                            <CardDescription>
                                Enter parent or guardian contact details if available
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Field>
                                    <FieldLabel htmlFor="parentGuardianName">
                                        Parent/Guardian Name
                                    </FieldLabel>
                                    <FieldContent>
                                        <Input
                                            id="parentGuardianName"
                                            value={form.parentGuardianName}
                                            onChange={(e) =>
                                                updateField("parentGuardianName", e.target.value)
                                            }
                                        />
                                    </FieldContent>
                                </Field>

                                <Field>
                                    <FieldLabel htmlFor="parentGuardianTelephone">
                                        Parent/Guardian Telephone
                                    </FieldLabel>
                                    <FieldContent>
                                        <Input
                                            id="parentGuardianTelephone"
                                            type="tel"
                                            value={form.parentGuardianTelephone}
                                            onChange={(e) =>
                                                updateField("parentGuardianTelephone", e.target.value)
                                            }
                                            aria-invalid={!!errors.parentGuardianTelephone}
                                            placeholder="+94 XX XXX XXXX"
                                        />
                                        <FieldError errors={fieldErrors.parentGuardianTelephone}/>
                                    </FieldContent>
                                </Field>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="mb-6">
                        <CardHeader>
                            <CardTitle>Subjects and Marks</CardTitle>
                            <CardDescription>
                                Add subjects and their last term average marks
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {form.subjects.map((subject, index) => (
                                    <div
                                        key={index}
                                        className="flex flex-col sm:flex-row gap-4 p-4 rounded-lg border bg-muted/30"
                                    >
                                        <Field className="flex-1">
                                            <FieldLabel htmlFor={`subject-${index}`}>
                                                Subject Name{" "}
                                                <span className="text-destructive">*</span>
                                            </FieldLabel>
                                            <FieldContent>
                                                <Select
                                                    value={subject.subjectName}
                                                    onValueChange={(value) =>
                                                        updateSubject(index, "subjectName", value)
                                                    }
                                                    disabled={!isSubjectSelectionReady}
                                                >
                                                    <SelectTrigger
                                                        id={`subject-${index}`}
                                                        className="w-full"
                                                        aria-invalid={!!subjectErrors[index]?.subjectName}
                                                    >
                                                        <SelectValue
                                                            placeholder={
                                                                !isSubjectSelectionReady
                                                                    ? "Select grade first"
                                                                    : "Select subject"
                                                            }
                                                        />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {subjectGroups.map((group) => (
                                                            <SelectGroup key={group.label}>
                                                                <SelectLabel>{group.label}</SelectLabel>
                                                                {group.items.map((item) => (
                                                                    <SelectItem key={item.value} value={item.value}>
                                                                        {item.label}
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectGroup>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FieldError
                                                    errors={
                                                        subjectErrors[index]?.subjectName
                                                            ? [{message: subjectErrors[index].subjectName}]
                                                            : undefined
                                                    }
                                                />
                                            </FieldContent>
                                        </Field>

                                        <Field className="w-full sm:w-40">
                                            <FieldLabel htmlFor={`mark-${index}`}>
                                                Average Mark{" "}
                                                <span className="text-destructive">*</span>
                                            </FieldLabel>
                                            <FieldContent>
                                                <Input
                                                    id={`mark-${index}`}
                                                    type="number"
                                                    min={0}
                                                    max={100}
                                                    value={subject.lastTermAverageMark}
                                                    onChange={(e) =>
                                                        updateSubject(
                                                            index,
                                                            "lastTermAverageMark",
                                                            e.target.value
                                                        )
                                                    }
                                                    disabled={!isSubjectSelectionReady}
                                                    aria-invalid={
                                                        !!subjectErrors[index]?.lastTermAverageMark
                                                    }
                                                    placeholder="0-100"
                                                />
                                                <FieldError
                                                    errors={
                                                        subjectErrors[index]?.lastTermAverageMark
                                                            ? [
                                                                {
                                                                    message:
                                                                    subjectErrors[index]?.lastTermAverageMark,
                                                                },
                                                            ]
                                                            : undefined
                                                    }
                                                />
                                            </FieldContent>
                                        </Field>

                                        <div className="flex items-end">
                                            <Button
                                                type="button"
                                                variant="destructive"
                                                size="icon"
                                                onClick={() => removeSubject(index)}
                                                disabled={
                                                    !isSubjectSelectionReady || form.subjects.length <= 1
                                                }
                                                className="shrink-0"
                                            >
                                                <Trash2 className="h-4 w-4"/>
                                            </Button>
                                        </div>
                                    </div>
                                ))}

                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={addSubject}
                                    disabled={!isSubjectSelectionReady}
                                    className="w-full sm:w-auto"
                                >
                                    <Plus className="mr-2 h-4 w-4"/>
                                    Add Subject
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex gap-4">
                        <Button
                            type="button"
                            variant="outline"
                            size="lg"
                            onClick={resetForm}
                        >
                            Reset
                        </Button>
                        <Button
                            type="submit"
                            size="lg"
                            className="flex-1"
                            disabled={!isUserLinked || saveStudentMutation.isPending}
                        >
                            {saveStudentMutation.isPending
                                ? "Submitting..."
                                : "Submit Registration"}
                        </Button>
                    </div>
                </form>

            </div>
        </div>
    );
}
