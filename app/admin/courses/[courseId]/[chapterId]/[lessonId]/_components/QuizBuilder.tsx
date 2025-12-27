"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2, X } from "lucide-react";
import { tryCatch } from "@/hooks/try-catch";
import { getQuiz } from "../actions";
import { Uploader } from "@/components/file-uploader/Uploader";
import { useConstructUrl } from "@/hooks/use-construct-url";
import Image from "next/image";

export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  imageKey?: string; // Add image support
  explanation?: string; // Add explanation support
  options: QuizOption[];
}

interface ExistingQuizQuestion {
  id: string;
  question: string;
  imageKey?: string | null; // Allow null from database
  explanation?: string | null; // Allow null from database
  position: number;
  options: Array<{
    id: string;
    text: string;
    isCorrect: boolean;
    position: number;
  }>;
}

interface QuizBuilderProps {
  lessonId: string;
  onChange?: (questions: QuizQuestion[]) => void;
}

export function QuizBuilder({ lessonId, onChange }: QuizBuilderProps) {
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
  const [isLoading, setIsLoading] = useState(true);

  // Load existing quiz
  useEffect(() => {
    async function loadQuiz() {
      const { data: existingQuiz } = await tryCatch(getQuiz(lessonId));
      if (existingQuiz?.questions?.length) {
        setQuestions(
          existingQuiz.questions.map((q: ExistingQuizQuestion) => ({
            id: q.id,
            question: q.question,
            imageKey: q.imageKey ?? undefined, // Convert null to undefined
            explanation: q.explanation ?? undefined,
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

  // Lift state up to parent
  useEffect(() => {
    if (onChange) onChange(questions);
  }, [questions, onChange]);

  // Quiz editing helpers
  const addQuestion = () =>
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

  const removeQuestion = (questionId: string) =>
    setQuestions(questions.filter((q) => q.id !== questionId));

  const updateQuestion = (questionId: string, text: string) =>
    setQuestions(
      questions.map((q) => (q.id === questionId ? { ...q, question: text } : q))
    );

  const updateExplanation = (questionId: string, text: string) =>
    setQuestions(
      questions.map((q) =>
        q.id === questionId ? { ...q, explanation: text } : q
      )
    );

  const updateQuestionImage = (questionId: string, imageKey?: string) =>
    setQuestions(
      questions.map((q) => (q.id === questionId ? { ...q, imageKey } : q))
    );

  const removeQuestionImage = (questionId: string) =>
    setQuestions(
      questions.map((q) =>
        q.id === questionId ? { ...q, imageKey: undefined } : q
      )
    );

  const addOption = (questionId: string) =>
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

  const removeOption = (questionId: string, optionId: string) =>
    setQuestions(
      questions.map((q) =>
        q.id === questionId
          ? { ...q, options: q.options.filter((o) => o.id !== optionId) }
          : q
      )
    );

  const updateOption = (questionId: string, optionId: string, text: string) =>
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

  const toggleCorrect = (questionId: string, optionId: string) =>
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

  if (isLoading) return <div className="text-center py-8">Loading quiz...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Quiz Questions</h3>
        <Button type="button" onClick={addQuestion} variant="outline" size="sm">
          <Plus className="size-4 mr-2" />
          Add Question
        </Button>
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

            {/* Image Upload Section */}
            <div>
              <Label className="mb-2 block">Question Image (Optional)</Label>
              {question.imageKey ? (
                <QuestionImagePreview
                  imageKey={question.imageKey}
                  onRemove={() => removeQuestionImage(question.id)}
                />
              ) : (
                <Uploader
                  onChange={(key) => updateQuestionImage(question.id, key)}
                  value={question.imageKey}
                  fileTypeAccepted="image"
                />
              )}
              <p className="text-xs text-muted-foreground mt-1">
                Add an image to help illustrate your question
              </p>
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

            {/* Explanation Section */}
            <div>
              <Label className="mb-2 block">Explanation (Optional)</Label>
              <textarea
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Explain why the correct answer is correct..."
                value={question.explanation || ""}
                onChange={(e) => updateExplanation(question.id, e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">
                This will be shown to users after they submit a wrong answer
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// Helper component to show image preview with remove option
function QuestionImagePreview({
  imageKey,
  onRemove,
}: {
  imageKey: string;
  onRemove: () => void;
}) {
  const imageUrl = useConstructUrl(imageKey);

  return (
    <div className="relative inline-block">
      <div className="relative w-full max-w-md rounded-lg overflow-hidden border">
        <Image
          src={imageUrl}
          alt="Question image"
          width={400}
          height={300}
          className="w-full h-auto object-cover"
        />
      </div>
      <Button
        type="button"
        variant="destructive"
        size="sm"
        className="absolute top-2 right-2"
        onClick={onRemove}
      >
        <X className="size-4" />
      </Button>
    </div>
  );
}
