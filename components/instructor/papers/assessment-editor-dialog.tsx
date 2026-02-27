"use client";

import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription, // Import DialogDescription
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Flag } from "lucide-react";
import { produce } from "immer";

interface Question {
    id: number;
    question: string;
    options: string[];
    correctAnswer: string;
}

interface AssessmentEditorDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    initialQuestions: any[];
    onSave: (questions: any[]) => void;
    onImageUpload: (file: File) => Promise<string>;
}

export function AssessmentEditorDialog({
    open,
    onOpenChange,
    initialQuestions,
    onSave,
    onImageUpload
}: AssessmentEditorDialogProps) {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);

    // Initialize questions with proper structure when dialog opens
    useEffect(() => {
        if (open && initialQuestions.length > 0) {
            setQuestions(initialQuestions);
            setCurrentIndex(0);
        }
    }, [open, initialQuestions]);

    const currentQuestion = questions[currentIndex];

    const handleQuestionChange = (value: string) => {
        setQuestions(
            produce((draft) => {
                draft[currentIndex].question = value;
            })
        );
    };

    const handleOptionChange = (index: number, value: string) => {
        setQuestions(
            produce((draft) => {
                draft[currentIndex].options[index] = value;
            })
        );
    };

    const handleSetCorrectAnswer = (value: string) => {
        setQuestions(
            produce((draft) => {
                draft[currentIndex].correctAnswer = value;
            })
        );
    };

    const handleSave = () => {
        onSave(questions);
        onOpenChange(false);
    };

    if (!currentQuestion) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-6xl h-[90vh] flex flex-col p-0 gap-0">
                <DialogHeader className="px-6 py-4 border-b">
                    <DialogTitle>Edit Assessment Questions</DialogTitle>
                    <DialogDescription>
                        Review and edit the questions parsed from your CSV file.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-1 overflow-hidden">
                    {/* Sidebar - Question Map */}
                    <div className="w-64 border-r bg-muted/30 flex flex-col">
                        <div className="p-4 border-b">
                            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                                Question Map
                            </h3>
                        </div>
                        <ScrollArea className="flex-1 p-4">
                            <div className="grid grid-cols-4 gap-2">
                                {questions.map((q, index) => (
                                    <Button
                                        key={q.id}
                                        variant={currentIndex === index ? "default" : "outline"}
                                        onClick={() => setCurrentIndex(index)}
                                        className={`w-10 h-10 p-0 ${currentIndex === index ? "" : "hover:bg-accent hover:text-accent-foreground"}`}
                                    >
                                        {index + 1}
                                    </Button>
                                ))}
                            </div>
                        </ScrollArea>
                    </div>

                    {/* Main Content - Editor */}
                    <div className="flex-1 flex flex-col overflow-hidden bg-background">
                        <div className="flex-1 overflow-y-auto p-8">
                            <div className="max-w-3xl mx-auto space-y-8">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <h2 className="text-2xl font-bold text-primary">
                                                Question {currentIndex + 1} of {questions.length}
                                            </h2>
                                            <Badge variant="outline" className="text-muted-foreground">
                                                Multiple Choice
                                            </Badge>
                                        </div>
                                    </div>
                                    <Button variant="ghost" size="icon" className="text-muted-foreground">
                                        <Flag className="h-5 w-5" />
                                    </Button>
                                </div>

                                {/* Question Editor */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold">Question Text</h3>
                                    <RichTextEditor
                                        value={currentQuestion.question}
                                        onChange={handleQuestionChange}
                                        placeholder="Enter your question here..."
                                        className="min-h-[200px] text-lg"
                                        onImageUpload={onImageUpload}
                                    />
                                </div>

                                {/* Options Editor */}
                                <div className="space-y-6">
                                    <h3 className="text-lg font-semibold">Answer Options</h3>
                                    <div className="grid gap-6">
                                        {currentQuestion.options.map((option, index) => (
                                            <div key={index} className="space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-sm font-medium text-muted-foreground uppercase">
                                                        Option {index + 1}
                                                    </span>
                                                    <Button
                                                        variant={currentQuestion.correctAnswer === option ? "default" : "outline"}
                                                        size="sm"
                                                        onClick={() => handleSetCorrectAnswer(option)}
                                                        className={currentQuestion.correctAnswer === option ? "bg-green-600 hover:bg-green-700" : ""}
                                                    >
                                                        {currentQuestion.correctAnswer === option ? "Correct Answer" : "Mark as Correct"}
                                                    </Button>
                                                </div>
                                                <RichTextEditor
                                                    value={option}
                                                    onChange={(val) => {
                                                        const isCorrect = currentQuestion.correctAnswer === option;
                                                        handleOptionChange(index, val);
                                                        if (isCorrect) {
                                                            handleSetCorrectAnswer(val);
                                                        }
                                                    }}
                                                    placeholder={`Enter option ${index + 1}...`}
                                                    onImageUpload={onImageUpload}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer Navigation */}
                        <div className="border-t bg-muted/30 p-4">
                            <div className="max-w-3xl mx-auto flex items-center justify-between">
                                <Button
                                    variant="outline"
                                    onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                                    disabled={currentIndex === 0}
                                >
                                    <ChevronLeft className="mr-2 h-4 w-4" /> Previous
                                </Button>

                                <Button onClick={handleSave}>
                                    Finish Review
                                </Button>

                                <Button
                                    variant="outline"
                                    onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                                    disabled={currentIndex === questions.length - 1}
                                >
                                    Next <ChevronRight className="ml-2 h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
