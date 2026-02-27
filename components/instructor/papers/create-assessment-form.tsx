"use client";

import { useState, useEffect } from "react";
import { FileText, Loader2, Upload, X, Clock, Star } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { produce } from "immer";
import { Field, FieldContent, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from "@/components/ui/empty";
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
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useLMS } from "@/lib/providers/lms-provider";

import Papa from "papaparse";
import { AssessmentEditorDialog } from "@/components/instructor/papers/assessment-editor-dialog";
import { educationLevels } from "@/lib/data/education-levels";
import { mediumOfKnowledgeOptions } from "@/lib/data/medium-of-knowledge";
import { advancedLevelStreams } from "@/lib/data/subjects";
import { useSubjectOptions } from "@/lib/hooks/use-subject-options";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createAssessmentSchema, CreateAssessmentInput } from "@/lib/schemas/assessment";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { createQuizAction, updateQuizAction } from "@/actions/quiz";

interface EditorQuestion {
    id: number;
    question: string;
    options: string[];
    correctAnswer: string;
}

interface CreateAssessmentFormProps {
    initialData?: any; // Replace with proper type if available, e.g. Quiz & { questions: Question[] }
    onSuccess?: () => void;
}


export function CreateAssessmentForm({ initialData, onSuccess }: CreateAssessmentFormProps) {
    const { quiz, questionBank } = useLMS();
    const [file, setFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [showEditor, setShowEditor] = useState(false);
    const [questions, setQuestions] = useState<EditorQuestion[]>(
        initialData
            ? initialData.questions.map((q: any, index: number) => ({
                id: index + 1,
                question: q.text,
                options: q.options.map((o: any) => o.text),
                correctAnswer: q.options.find((o: any) => o.isCorrect)?.text || "",
            }))
            : []
    );
    const [isReviewFinished, setIsReviewFinished] = useState(!!initialData);

    // React Hook Form
    const form = useForm<CreateAssessmentInput>({
        resolver: zodResolver(createAssessmentSchema),
        defaultValues: initialData
            ? {
                title: initialData.title,
                gradeLevel: initialData.gradeLevel,
                stream: initialData.stream || "",
                medium: initialData.medium,
                subject: initialData.subject,
                duration: String(initialData.duration),
                xp: String(initialData.xp),
            }
            : {
                title: "",
                gradeLevel: "",
                stream: "",
                medium: "",
                subject: "",
                duration: "60",
                xp: "100",
            },
    });

    // Reset when key changes is handled by parent remounting, 
    // but if we want to be safe we can keep a simpler effect or just rely on defaultValues.
    // Since parent uses key={selectedId}, this component is fresh every time.


    // Watch values for dependent fields
    const gradeLevel = form.watch("gradeLevel");
    const stream = form.watch("stream");

    const { subjectGroups, showStreamSelect } = useSubjectOptions({
        gradeLevel: gradeLevel,
        advancedLevelStream: stream
    });

    // Reset stream when grade level changes
    useEffect(() => {
        if (!showStreamSelect) {
            form.setValue("stream", undefined);
        }
    }, [gradeLevel, showStreamSelect, form]);


    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile) {
            if (droppedFile.type !== "text/csv" && !droppedFile.name.endsWith(".csv")) {
                toast.error("Please upload a CSV file.");
                return;
            }
            setFile(droppedFile);
            setIsReviewFinished(false);
            setQuestions([]);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            if (selectedFile.type !== "text/csv" && !selectedFile.name.endsWith(".csv")) {
                toast.error("Please upload a CSV file.");
                return;
            }
            setFile(selectedFile);
            setIsReviewFinished(false);
            setQuestions([]);
        }
    };

    const handleProcessFile = async () => {
        if (!file) {
            toast.error("Please upload a CSV file first.");
            return;
        }

        setIsUploading(true);

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                setIsUploading(false);
                if (results.data && results.data.length > 0) {
                    const formattedQuestions: EditorQuestion[] = results.data.map((q: any, index: number) => {
                        const options: string[] = [];
                        Object.keys(q).forEach((key) => {
                            if (key.startsWith("option_")) {
                                options.push(q[key]);
                            }
                        });
                        return {
                            id: index + 1,
                            question: q.question || "",
                            options: options,
                            correctAnswer: q.correct_answer || "",
                        };
                    });
                    setQuestions(formattedQuestions);
                    setFile(null); // Clear file after import/processing
                    setShowEditor(true);
                } else {
                    toast.error("CSV file is empty or invalid.");
                }
            },
            error: (error) => {
                setIsUploading(false);
                toast.error(`Error parsing CSV: ${error.message}`);
            }
        });
    };

    const uploadFileToS3 = async (fileToUpload: File): Promise<string> => {
        try {
            const response = await fetch("/api/upload", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    filename: fileToUpload.name,
                    contentType: fileToUpload.type,
                }),
            });

            if (!response.ok) throw new Error("Failed to get upload URL");
            const { url, fields, fileKey } = await response.json();

            const formData = new FormData();
            Object.entries(fields).forEach(([key, value]) => {
                formData.append(key, value as string);
            });
            formData.append("file", fileToUpload);

            const uploadResponse = await fetch(url, {
                method: "POST",
                body: formData,
            });

            if (!uploadResponse.ok) throw new Error("S3 Upload failed");

            return `${url}${url.endsWith('/') ? '' : '/'}${fileKey}`;
        } catch (error) {
            throw error;
        }
    };

    const handleImageUpload = async (file: File): Promise<string> => {
        try {
            return await uploadFileToS3(file);
        } catch (error) {
            console.error("Image upload failed:", error);
            toast.error("Image upload failed");
            return "";
        }
    };

    const handleReviewFinish = (updatedQuestions: any[]) => {
        setQuestions(updatedQuestions);
        setIsReviewFinished(true);
        setShowEditor(false);
        toast.success("Questions reviewed. Ready to create assessment.");
    };

    const onSubmit = async (data: CreateAssessmentInput) => {
        if (questions.length === 0) {
            toast.error("Please add questions to create an assessment.");
            return;
        }

        if (!isReviewFinished) {
            toast.error("Please review questions before creating the assessment.");
            return;
        }

        setIsUploading(true);

        try {
            // Note: We no longer upload the CSV file to S3 as per user request.
            // We only process the questions extracted from it.

            // 1. Prepare questions for server action
            const formattedQuestions = questions.map((q) => {
                return {
                    text: q.question,
                    explanation: "",
                    difficulty: "MEDIUM" as const,
                    options: q.options.map((opt) => ({
                        text: opt || "",
                        isCorrect: opt === q.correctAnswer
                    }))
                };
            });

            // 2. Call server action
            const payload = {
                title: data.title,
                gradeLevel: data.gradeLevel,
                subject: data.subject,
                medium: data.medium as "English" | "Sinhala" | "Tamil",
                stream: data.stream || undefined,
                duration: parseInt(data.duration),
                xp: parseInt(data.xp),
                questions: formattedQuestions,
                isPublished: true
            };

            let result;
            if (initialData) {
                result = await updateQuizAction(initialData.id, payload);
            } else {
                result = await createQuizAction(payload);
            }

            if (result.success) {
                toast.success(initialData ? "Assessment updated successfully!" : "Assessment created successfully!");
                if (!initialData) {
                    setFile(null);
                    setQuestions([]);
                    setIsReviewFinished(false);
                    form.reset();
                }
                onSuccess?.();
            } else {
                toast.error(result.error || "Failed to save assessment");
            }

        } catch (error) {
            console.error(error);
            toast.error("Failed to save assessment.");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>EXAM TITLE</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g. Calculus Midterm 2024" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="gradeLevel"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>
                                    GRADE LEVEL <span className="text-destructive">*</span>
                                </FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select grade level" />
                                        </SelectTrigger>
                                    </FormControl>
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
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {showStreamSelect && (
                        <FormField
                            control={form.control}
                            name="stream"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>
                                        A/L STREAM <span className="text-destructive">*</span>
                                    </FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select stream" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {advancedLevelStreams.map((s) => (
                                                <SelectItem key={s.value} value={s.value}>
                                                    {s.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    )}

                    <FormField
                        control={form.control}
                        name="medium"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>
                                    MEDIUM <span className="text-destructive">*</span>
                                </FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select medium" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {mediumOfKnowledgeOptions.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="subject"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>
                                    SUBJECT CATEGORY <span className="text-destructive">*</span>
                                </FormLabel>
                                <Select
                                    onValueChange={field.onChange}
                                    value={field.value}
                                    disabled={subjectGroups.length === 0}
                                >
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select subject" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {subjectGroups.map((group, groupIndex) => (
                                            <SelectGroup key={group.label}>
                                                <SelectLabel>{group.label}</SelectLabel>
                                                {group.items.map((item) => (
                                                    <SelectItem key={item.value} value={item.value}>
                                                        {item.label}
                                                    </SelectItem>
                                                ))}
                                                {groupIndex < subjectGroups.length - 1 && (
                                                    <SelectSeparator />
                                                )}
                                            </SelectGroup>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="duration"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>DURATION (MINUTES)</FormLabel>
                                <FormControl>
                                    <InputGroup>
                                        <InputGroupInput
                                            type="number"
                                            placeholder="60"
                                            {...field}
                                        />
                                        <InputGroupAddon align="inline-start">
                                            <Clock className="size-4 text-muted-foreground" />
                                        </InputGroupAddon>
                                    </InputGroup>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="xp"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>TOTAL XP POINTS</FormLabel>
                                <FormControl>
                                    <InputGroup>
                                        <InputGroupInput
                                            type="number"
                                            placeholder="100"
                                            {...field}
                                        />
                                        <InputGroupAddon align="inline-start">
                                            <Star className="size-4 text-muted-foreground" />
                                        </InputGroupAddon>
                                    </InputGroup>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <Empty
                    className={`transition-colors ${isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/25"}`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                >
                    {isUploading ? (
                        <EmptyHeader>
                            <EmptyMedia variant="icon" className="animate-spin text-primary">
                                <Loader2 />
                            </EmptyMedia>
                            <EmptyTitle>Processing {file?.name}...</EmptyTitle>
                        </EmptyHeader>
                    ) : questions.length > 0 ? (
                        <>
                            <EmptyHeader>
                                <EmptyMedia variant="icon" className="bg-primary/10 text-primary">
                                    <FileText />
                                </EmptyMedia>
                                <EmptyTitle>{questions.length} Questions Loaded</EmptyTitle>
                                <EmptyDescription>
                                    Your questions are ready for review.
                                </EmptyDescription>
                            </EmptyHeader>
                            <EmptyContent>
                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            setQuestions([]);
                                            setIsReviewFinished(false);
                                            setFile(null);
                                        }}
                                    >
                                        <X className="mr-2 h-4 w-4" /> Clear
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={() => setShowEditor(true)}
                                    >
                                        Review/Edit Questions
                                    </Button>
                                </div>
                            </EmptyContent>
                        </>
                    ) : file ? (
                        <>
                            <EmptyHeader>
                                <EmptyMedia variant="icon" className="bg-primary/10 text-primary">
                                    <FileText />
                                </EmptyMedia>
                                <EmptyTitle>{file.name}</EmptyTitle>
                                <EmptyDescription>
                                    {(file.size / 1024 / 1024).toFixed(2)} MB
                                </EmptyDescription>
                            </EmptyHeader>
                            <EmptyContent>
                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setFile(null)}
                                    >
                                        <X className="mr-2 h-4 w-4" /> Remove
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={handleProcessFile}
                                    >
                                        Show Preview
                                    </Button>
                                </div>
                            </EmptyContent>
                        </>
                    ) : (
                        <>
                            <EmptyHeader>
                                <EmptyMedia variant="icon" className="bg-primary/10 text-primary">
                                    <Upload />
                                </EmptyMedia>
                                <EmptyTitle>Drag and drop CSV</EmptyTitle>
                                <EmptyDescription>
                                    Upload CSV for instant question import.
                                </EmptyDescription>
                            </EmptyHeader>
                            <EmptyContent>
                                <Label htmlFor="file-upload" className="cursor-pointer">
                                    <div
                                        className="inline-flex h-10 items-center justify-center rounded-md bg-background border px-8 text-sm font-medium shadow-sm hover:bg-accent hover:text-accent-foreground transition-colors">
                                        Browse Files
                                    </div>
                                    <Input
                                        id="file-upload"
                                        type="file"
                                        className="hidden"
                                        accept=".csv"
                                        onChange={handleFileChange}
                                    />
                                </Label>
                            </EmptyContent>
                        </>
                    )}
                </Empty>

                <div className="flex">
                    <Button
                        type="submit"
                        className="w-full"
                        disabled={questions.length === 0 || !isReviewFinished || isUploading}
                    >
                        {initialData ? "Update Assessment" : "Create Assessment"}
                    </Button>
                </div>

                <AssessmentEditorDialog
                    open={showEditor}
                    onOpenChange={setShowEditor}
                    initialQuestions={questions}
                    onSave={handleReviewFinish}
                    onImageUpload={handleImageUpload}
                />
            </form>
        </Form>
    );
}
