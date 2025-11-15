// app/admin/courses/[courseId]/[chapterId]/[lessonId]/_components/QuizBuilder.tsx
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { saveQuiz, getQuiz } from "../actions";
import { tryCatch } from "@/hooks/try-catch";

interface QuizBuilderProps {
    lessonId: string;
}

interface QuizOption {
    id: string;
    text: string;
    isCorrect: boolean;
}

interface QuizQuestion {
    id: string;
    question: string;
    options: QuizOption[];
}

interface ExistingQuizQuestion {
    id: string;
    question: string;
    position: number;
    options: Array<{
        id: string;
        text: string;
        isCorrect: boolean;
        position: number;
    }>;
}

export function QuizBuilder({ lessonId }: QuizBuilderProps) {
    const [questions, setQuestions] = useState<QuizQuestion[]>([
        {
            id: crypto.randomUUID(),
            question: "",
            options: [
                { id: crypto.randomUUID(), text: "", isCorrect: false },
                { id: crypto.randomUUID(), text: "", isCorrect: false },
            ],
        },
    ]);
    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // Load existing quiz data
    useEffect(() => {
        async function loadQuiz() {
            const { data: existingQuiz } = await tryCatch(getQuiz(lessonId));
            
            if (existingQuiz && existingQuiz.questions.length > 0) {
                setQuestions(
                    existingQuiz.questions.map((q: ExistingQuizQuestion) => ({
                        id: q.id,
                        question: q.question,
                        options: q.options.map((opt) => ({
                            id: opt.id,
                            text: opt.text,
                            isCorrect: opt.isCorrect,
                        })),
                    }))
                );
            }
            setIsLoading(false);
        }
        
        loadQuiz();
    }, [lessonId]);

    async function handleSaveQuiz() {
        // Validate
        for (const question of questions) {
            if (!question.question.trim()) {
                toast.error("All questions must have text");
                return;
            }
            
            if (question.options.length < 2) {
                toast.error("Each question must have at least 2 options");
                return;
            }
            
            const hasCorrect = question.options.some(opt => opt.isCorrect);
            if (!hasCorrect) {
                toast.error("Each question must have at least one correct answer");
                return;
            }

            const allOptionsFilled = question.options.every(opt => opt.text.trim());
            if (!allOptionsFilled) {
                toast.error("All options must have text");
                return;
            }
        }

        setIsSaving(true);
        const { data: result, error } = await tryCatch(
            saveQuiz(lessonId, questions.map(q => ({
                question: q.question,
                options: q.options.map(opt => ({
                    text: opt.text,
                    isCorrect: opt.isCorrect,
                })),
            })))
        );

        setIsSaving(false);

        if (error || result?.status === 'error') {
            toast.error(result?.message || 'Failed to save quiz');
        } else {
            toast.success('Quiz saved successfully!');
        }
    }

    function addQuestion() {
        setQuestions([
            ...questions,
            {
                id: crypto.randomUUID(),
                question: "",
                options: [
                    { id: crypto.randomUUID(), text: "", isCorrect: false },
                    { id: crypto.randomUUID(), text: "", isCorrect: false },
                ],
            },
        ]);
    }

    function removeQuestion(questionId: string) {
        setQuestions(questions.filter((q) => q.id !== questionId));
    }

    function updateQuestion(questionId: string, text: string) {
        setQuestions(
            questions.map((q) =>
                q.id === questionId ? { ...q, question: text } : q
            )
        );
    }

    function addOption(questionId: string) {
        setQuestions(
            questions.map((q) =>
                q.id === questionId
                    ? {
                          ...q,
                          options: [
                              ...q.options,
                              { id: crypto.randomUUID(), text: "", isCorrect: false },
                          ],
                      }
                    : q
            )
        );
    }

    function removeOption(questionId: string, optionId: string) {
        setQuestions(
            questions.map((q) =>
                q.id === questionId
                    ? { ...q, options: q.options.filter((o) => o.id !== optionId) }
                    : q
            )
        );
    }

    function updateOption(questionId: string, optionId: string, text: string) {
        setQuestions(
            questions.map((q) =>
                q.id === questionId
                    ? {
                          ...q,
                          options: q.options.map((o) =>
                              o.id === optionId ? { ...o, text } : o
                          ),
                      }
                    : q
            )
        );
    }

    function toggleCorrect(questionId: string, optionId: string) {
        setQuestions(
            questions.map((q) =>
                q.id === questionId
                    ? {
                          ...q,
                          options: q.options.map((o) =>
                              o.id === optionId ? { ...o, isCorrect: !o.isCorrect } : o
                          ),
                      }
                    : q
            )
        );
    }

    if (isLoading) {
        return <div className="text-center py-8">Loading quiz...</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Quiz Questions</h3>
                <div className="flex gap-2">
                    <Button type="button" onClick={addQuestion} variant="outline" size="sm">
                        <Plus className="size-4 mr-2" />
                        Add Question
                    </Button>
                    <Button type="button" onClick={handleSaveQuiz} disabled={isSaving} size="sm">
                        {isSaving ? "Saving..." : "Save Quiz"}
                    </Button>
                </div>
            </div>

            {questions.map((question, qIndex) => (
                <Card key={question.id}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                        <CardTitle className="text-base">Question {qIndex + 1}</CardTitle>
                        {questions.length > 1 && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeQuestion(question.id)}
                            >
                                <Trash2 className="size-4 text-destructive" />
                            </Button>
                        )}
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label className="mb-4">Question Text</Label>
                            <Input
                                value={question.question}
                                onChange={(e) => updateQuestion(question.id, e.target.value)}
                                placeholder="Enter your question..."
                            />
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <Label>Answer Options</Label>
                                {question.options.length < 6 && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => addOption(question.id)}
                                    >
                                        <Plus className="size-3 mr-1" />
                                        Add Option
                                    </Button>
                                )}
                            </div>

                            {question.options.map((option, oIndex) => (
                                <div key={option.id} className="flex items-center gap-2">
                                    <div className="flex items-center gap-2 flex-1">
                                        <Checkbox
                                            checked={option.isCorrect}
                                            onCheckedChange={() =>
                                                toggleCorrect(question.id, option.id)
                                            }
                                        />
                                        <Input
                                            value={option.text}
                                            onChange={(e) =>
                                                updateOption(question.id, option.id, e.target.value)
                                            }
                                            placeholder={`Option ${oIndex + 1}`}
                                            className="flex-1"
                                        />
                                    </div>
                                    {question.options.length > 2 && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => removeOption(question.id, option.id)}
                                        >
                                            <Trash2 className="size-4 text-muted-foreground" />
                                        </Button>
                                    )}
                                </div>
                            ))}
                        </div>

                        <p className="text-xs text-muted-foreground">
                            Check the box next to the correct answer(s)
                        </p>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}