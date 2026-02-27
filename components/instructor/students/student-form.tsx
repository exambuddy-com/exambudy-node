"use client";

import { useCallback, useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner"; // Assuming sonner is installed

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Field,
    FieldContent,
    FieldError,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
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
import { Textarea } from "@/components/ui/textarea";

import { DatePickerSimple } from "@/components/date-picker-simple";
import { educationLevels } from "@/lib/data/education-levels";
import { mediumOfKnowledgeOptions } from "@/lib/data/medium-of-knowledge";
import { provinces } from "@/lib/data/provinces";
import { advancedLevelStreams } from "@/lib/data/subjects";
import { useSubjectOptions } from "@/lib/hooks/use-subject-options";
import {
    addSubjectRow,
    initialFormState,
    removeSubjectRow,
    updateFormField,
    updateSubjectField,
    validateStudentRegistration,
} from "@/lib/student-registration-form";
import type {
    FieldErrorMap,
    FormState,
    SubjectErrorMap,
    SubjectField,
} from "@/types/student-registration";
import { createStudentUser, updateStudent, CreateStudentInput } from "@/actions/student";
import { userRegistrationSchema } from "@/lib/schemas/user";

interface StudentFormProps {
    initialData?: any; // We'll type this properly or use loose typing for speed since shape matches form state mostly
    onSuccess?: () => void;
}

export function StudentForm({ initialData, onSuccess }: StudentFormProps) {
    // Extended form state to include User fields
    const [form, setForm] = useState<FormState & {
        firstName: string;
        lastName: string;
        email: string;
        password: string
    }>({
        ...initialFormState,
        firstName: initialData?.user?.firstName || "",
        lastName: initialData?.user?.lastName || "",
        email: initialData?.user?.email || "",
        password: "", // Don't populate password
        userId: initialData?.userId || "new",

        // Student fields
        dateOfBirth: initialData?.dateOfBirth || "",
        telephone: initialData?.telephone || "",
        schoolAddress: initialData?.schoolAddress || "",
        district: initialData?.district || "",
        gradeLevel: initialData?.gradeLevel || "",
        mediumOfKnowledge: initialData?.mediumOfKnowledge || "",
        parentGuardianName: initialData?.parentGuardianName || "",
        parentGuardianTelephone: initialData?.parentGuardianTelephone || "",
        subjects: initialData?.subjects?.map((s: any) => ({
            subjectName: s.subjectName,
            lastTermAverageMark: s.lastTermAverageMark
        })) || [{ subjectName: "", lastTermAverageMark: 0 }]
    });

    const [errors, setErrors] = useState<FieldErrorMap>({});
    const [subjectErrors, setSubjectErrors] = useState<SubjectErrorMap>({});
    const [advancedLevelStream, setAdvancedLevelStream] = useState("");

    const isEditing = !!initialData;

    const mutation = useMutation({
        mutationFn: async (payload: CreateStudentInput) => {
            if (isEditing) {
                const result = await updateStudent(initialData.id, payload);
                if (!result.success) throw new Error(result.error);
                return result;
            } else {
                const result = await createStudentUser(payload);
                if (!result.success) throw new Error(result.error);
                return result;
            }
        },
        onSuccess: () => {
            toast.success(isEditing ? "Student updated successfully" : "Student created successfully");
            if (!isEditing) resetForm();
            if (onSuccess) onSuccess();
        },
        onError: (error) => {
            toast.error(error.message);
        }
    });

    const { isAdvancedLevel, subjectGroups } = useSubjectOptions({
        gradeLevel: form.gradeLevel,
        advancedLevelStream,
    });

    const isGradeSelected = !!form.gradeLevel;
    // For new student creation, we don't need to check userId linkage as we creating both
    const isSubjectSelectionReady =
        isGradeSelected && (!isAdvancedLevel || !!advancedLevelStream);

    const fieldErrors = useMemo(
        () => ({
            firstName: errors.firstName ? [{ message: errors.firstName }] : undefined,
            lastName: errors.lastName ? [{ message: errors.lastName }] : undefined,
            email: errors.email ? [{ message: errors.email }] : undefined,
            password: errors.password ? [{ message: errors.password }] : undefined,
            dateOfBirth: errors.dateOfBirth
                ? [{ message: errors.dateOfBirth }]
                : undefined,
            telephone: errors.telephone ? [{ message: errors.telephone }] : undefined,
            district: errors.district ? [{ message: errors.district }] : undefined,
            schoolAddress: errors.schoolAddress
                ? [{ message: errors.schoolAddress }]
                : undefined,
            gradeLevel: errors.gradeLevel
                ? [{ message: errors.gradeLevel }]
                : undefined,
            mediumOfKnowledge: errors.mediumOfKnowledge
                ? [{ message: errors.mediumOfKnowledge }]
                : undefined,
            parentGuardianTelephone: errors.parentGuardianTelephone
                ? [{ message: errors.parentGuardianTelephone }]
                : undefined,
        }),
        [errors]
    );

    const updateField = useCallback(
        <K extends keyof typeof form>(field: K, value: typeof form[K]) => {
            setForm((previous) => {
                // Handle User fields manually as they are not in updateFormField utility
                if (["firstName", "lastName", "email", "password"].includes(field as string)) {
                    return { ...previous, [field]: value };
                }

                const next = updateFormField(previous, field as any, value);
                if (field === "gradeLevel") {
                    return {
                        ...next,
                        subjects: [{ subjectName: "", lastTermAverageMark: 0 }],
                    } as any;
                }
                return next as any;
            });

            if (field === "gradeLevel") {
                setAdvancedLevelStream("");
                setSubjectErrors({});
            }
            if (errors[field as string]) {
                setErrors((previous) => {
                    const next = { ...previous };
                    delete next[field as string];
                    return next;
                });
            }
        },
        [errors]
    );

    const addSubject = useCallback(() => {
        setForm((previous) => addSubjectRow(previous) as any);
    }, []);

    const removeSubject = useCallback((index: number) => {
        setForm((previous) => removeSubjectRow(previous, index) as any);
        setSubjectErrors((previous) => {
            if (!previous[index]) {
                return previous;
            }
            const next = { ...previous };
            delete next[index];
            return next;
        });
    }, []);

    const updateSubject = useCallback(
        (index: number, field: SubjectField, value: string | number) => {
            setForm((previous) => updateSubjectField(previous, index, field, value) as any);
            if (subjectErrors[index]?.[field]) {
                setSubjectErrors((previous) => {
                    const current = previous[index];
                    if (!current) {
                        return previous;
                    }
                    const next = { ...previous };
                    const updatedEntry = { ...current };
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

            // 1. Validate User fields
            // If editing, password is optional/ignored for validation if empty
            // But userSchema probably requires it. We might need to construct a partial schema for update.
            // For now, let's just bypass password validation if editing and password is empty
            const isPasswordUpdate = !isEditing || (isEditing && form.password.length > 0);

            const userValidationPayload = {
                firstName: form.firstName,
                lastName: form.lastName,
                email: form.email,
                password: isPasswordUpdate ? form.password : "placeholder123" // Hack to pass schema validation if not updating password
            };

            const userResult = userRegistrationSchema.safeParse(userValidationPayload);

            // 2. Validate Student fields
            const studentResult = validateStudentRegistration(form);

            const newErrors: FieldErrorMap = {};

            if (!userResult.success) {
                userResult.error.flatten().fieldErrors;
                Object.entries(userResult.error.flatten().fieldErrors).forEach(([key, val]) => {
                    if (val && val.length > 0) newErrors[key] = val[0];
                });
            }

            const newSubjectErrors: SubjectErrorMap = {};

            if (!studentResult.success) {
                studentResult.error.issues.forEach((issue) => {
                    const path = issue.path;
                    if (path[0] === "subjects" && typeof path[1] === "number") {
                        const index = path[1];
                        const field = path[2] as SubjectField;
                        if (!newSubjectErrors[index]) {
                            newSubjectErrors[index] = {};
                        }
                        newSubjectErrors[index][field] = issue.message;
                    } else {
                        // Avoid overwriting user errors if strictly distinct, but usually student validation 
                        // checks for userId which we ignore here.
                        // We only care about student specific fields here.
                        if (path[0] !== 'userId') {
                            newErrors[path[0] as string] = issue.message;
                        }
                    }
                });
            }

            if (!userResult.success || !studentResult.success) {
                setErrors(newErrors);
                setSubjectErrors(newSubjectErrors);

                setTimeout(() => {
                    const firstError = document.querySelector('[aria-invalid="true"]');
                    if (firstError) {
                        firstError.scrollIntoView({ behavior: "smooth", block: "center" });
                    }
                }, 100);
                return;
            }

            // Combine data
            const payload: CreateStudentInput = {
                ...form,
                // ensure mediumOfKnowledge is typed correctly
                mediumOfKnowledge: form.mediumOfKnowledge as "English" | "Sinhala" | "Tamil"
            };

            mutation.mutate(payload);
        },
        [form, mutation, isEditing]
    );

    const resetForm = useCallback(() => {
        setForm({
            ...initialFormState,
            firstName: "",
            lastName: "",
            email: "",
            password: "",
            userId: "new",
        });
        setErrors({});
        setSubjectErrors({});
        setAdvancedLevelStream("");
    }, []);

    return (
        <form onSubmit={handleSubmit} className="space-y-6">

            {/* User Information */}
            <Card>
                <CardHeader>
                    <CardTitle>User Account</CardTitle>
                    <CardDescription>Login credentials for the student</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field>
                        <FieldLabel htmlFor="firstName">First Name <span className="text-destructive">*</span></FieldLabel>
                        <FieldContent>
                            <Input id="firstName" value={form.firstName} onChange={e => updateField("firstName", e.target.value)} aria-invalid={!!errors.firstName} />
                            <FieldError errors={fieldErrors.firstName} />
                        </FieldContent>
                    </Field>
                    <Field>
                        <FieldLabel htmlFor="lastName">Last Name <span className="text-destructive">*</span></FieldLabel>
                        <FieldContent>
                            <Input id="lastName" value={form.lastName} onChange={e => updateField("lastName", e.target.value)} aria-invalid={!!errors.lastName} />
                            <FieldError errors={fieldErrors.lastName} />
                        </FieldContent>
                    </Field>
                    <Field>
                        <FieldLabel htmlFor="email">Email <span className="text-destructive">*</span></FieldLabel>
                        <FieldContent>
                            <Input id="email" type="email" value={form.email} onChange={e => updateField("email", e.target.value)} aria-invalid={!!errors.email} />
                            <FieldError errors={fieldErrors.email} />
                        </FieldContent>
                    </Field>
                    <Field>
                        <FieldLabel htmlFor="password">Password <span className="text-destructive">*</span></FieldLabel>
                        <FieldContent>
                            <Input id="password" type="password" value={form.password} onChange={e => updateField("password", e.target.value)} aria-invalid={!!errors.password} />
                            <FieldError errors={fieldErrors.password} />
                        </FieldContent>
                    </Field>
                </CardContent>
            </Card>

            {/* Personal Information */}
            <Card>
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
                                <FieldError errors={fieldErrors.telephone} />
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
                                        <SelectValue placeholder="Select district" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {provinces.map((province, provinceIndex) => (
                                            <SelectGroup key={province.value}>
                                                <SelectLabel>{province.label}</SelectLabel>
                                                {province.districts.map((district) => (
                                                    <SelectItem key={district.value} value={district.value}>
                                                        {district.label}
                                                    </SelectItem>
                                                ))}
                                                {provinceIndex < provinces.length - 1 && (
                                                    <SelectSeparator />
                                                )}
                                            </SelectGroup>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FieldError errors={fieldErrors.district} />
                            </FieldContent>
                        </Field>

                        <Field className="md:col-span-2">
                            <FieldLabel htmlFor="schoolAddress">School Address</FieldLabel>
                            <FieldContent>
                                <Textarea
                                    id="schoolAddress"
                                    value={form.schoolAddress}
                                    onChange={(e) => updateField("schoolAddress", e.target.value)}
                                    aria-invalid={!!errors.schoolAddress}
                                    placeholder="Enter complete school address"
                                    rows={3}
                                />
                                <FieldError errors={fieldErrors.schoolAddress} />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="gradeLevel">
                                Grade Level <span className="text-destructive">*</span>
                            </FieldLabel>
                            <FieldContent>
                                <Select
                                    value={form.gradeLevel}
                                    onValueChange={(value) => updateField("gradeLevel", value)}
                                >
                                    <SelectTrigger
                                        id="gradeLevel"
                                        className="w-full"
                                        aria-invalid={!!errors.gradeLevel}
                                    >
                                        <SelectValue placeholder="Select grade level" />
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
                                                    <SelectSeparator />
                                                )}
                                            </SelectGroup>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FieldError errors={fieldErrors.gradeLevel} />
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
                                                subjects: [
                                                    { subjectName: "", lastTermAverageMark: 0 },
                                                ],
                                            }) as any);
                                        }}
                                    >
                                        <SelectTrigger
                                            id="advancedLevelStream"
                                            className="w-full"
                                        >
                                            <SelectValue placeholder="Select stream" />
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
                                Medium of Knowledge <span className="text-destructive">*</span>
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
                                        <SelectValue placeholder="Select medium" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {mediumOfKnowledgeOptions.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FieldError errors={fieldErrors.mediumOfKnowledge} />
                            </FieldContent>
                        </Field>
                    </div>
                </CardContent>
            </Card>

            <Card>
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
                                <FieldError errors={fieldErrors.parentGuardianTelephone} />
                            </FieldContent>
                        </Field>
                    </div>
                </CardContent>
            </Card>

            <Card>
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
                                        Subject Name <span className="text-destructive">*</span>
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
                                                    ? [{ message: subjectErrors[index].subjectName }]
                                                    : undefined
                                            }
                                        />
                                    </FieldContent>
                                </Field>

                                <Field className="w-full sm:w-40">
                                    <FieldLabel htmlFor={`mark-${index}`}>
                                        Average Mark <span className="text-destructive">*</span>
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
                                        <Trash2 className="h-4 w-4" />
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
                            <Plus className="mr-2 h-4 w-4" />
                            Add Subject
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <div className="flex gap-4 pt-4">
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
                    disabled={mutation.isPending}
                >
                    {mutation.isPending
                        ? (isEditing ? "Updating..." : "Creating...")
                        : (isEditing ? "Update Student" : "Create Student")}
                </Button>
            </div>
        </form>
    );
}
