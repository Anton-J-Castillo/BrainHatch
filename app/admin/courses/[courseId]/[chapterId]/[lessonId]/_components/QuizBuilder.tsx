"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2, X, AlertCircle } from "lucide-react";
import { tryCatch } from "@/hooks/try-catch";
import { getQuiz } from "../actions";
import { Uploader } from "@/components/file-uploader/Uploader";
import { useConstructUrl } from "@/hooks/use-construct-url";
import Image from "next/image";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type QuestionType =
  | "MULTIPLE_CHOICE"
  | "SELECT_ALL"
  | "LIST_IT"
  | "MATCHING"
  | "ORDER";

export interface QuizOption {
  id: string;
  text: string;
  matchText?: string; // For MATCHING: The corresponding match pair
  isCorrect: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  imageKey?: string;
  explanation?: string;
  type: QuestionType;
  options: QuizOption[];
}

interface ExistingQuizQuestion {
  id: string;
  question: string;
  imageKey?: string | null;
  explanation?: string | null;
  type?: QuestionType; // From DB
  position: number;
  options: Array<{
    id: string;
    text: string;
    matchText?: string | null;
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
      type: "MULTIPLE_CHOICE",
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
            imageKey: q.imageKey ?? undefined,
            explanation: q.explanation ?? undefined,
            type: q.type ?? "MULTIPLE_CHOICE",
            options: q.options.map((opt) => ({
              id: opt.id,
              text: opt.text,
              matchText: opt.matchText ?? undefined,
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
        type: "MULTIPLE_CHOICE",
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

  const updateQuestionType = (questionId: string, type: QuestionType) =>
    setQuestions(
      questions.map((q) => {
        if (q.id !== questionId) return q;
        // Reset options to sensible defaults when switching types
        let newOptions = q.options;
        if (type === "MATCHING") {
          // Matching needs text and matchText pairs
          newOptions = q.options.map((o) => ({
            ...o,
            matchText: o.matchText || "",
            isCorrect: true, // Matching pairs are implicitly "correct" associations
          }));
        } else if (type === "ORDER") {
          // Order implies the list order is the correct order
          newOptions = q.options.map((o) => ({
            ...o,
            isCorrect: true,
            matchText: undefined,
          }));
        } else if (type === "LIST_IT") {
          // List it answers are all correct possibilities
          newOptions = q.options.map((o) => ({
            ...o,
            isCorrect: true,
            matchText: undefined,
          }));
        } else {
          // MC/Select All standard
          newOptions = q.options.map((o) => ({ ...o, matchText: undefined }));
        }
        return { ...q, type, options: newOptions };
      })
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
                {
                  id: crypto.randomUUID(),
                  text: "",
                  isCorrect:
                    q.type === "LIST_IT" ||
                    q.type === "ORDER" ||
                    q.type === "MATCHING"
                      ? true
                      : false,
                  matchText: q.type === "MATCHING" ? "" : undefined,
                },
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

  const updateOptionText = (
    questionId: string,
    optionId: string,
    text: string
  ) =>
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

  const updateOptionMatchText = (
    questionId: string,
    optionId: string,
    matchText: string
  ) =>
    setQuestions(
      questions.map((q) =>
        q.id === questionId
          ? {
              ...q,
              options: q.options.map((o) =>
                o.id === optionId ? { ...o, matchText } : o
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
              options: q.options.map((o) => {
                if (q.type === "MULTIPLE_CHOICE") {
                  // Ensure only one is correct for MC
                  return { ...o, isCorrect: o.id === optionId };
                }
                return o.id === optionId
                  ? { ...o, isCorrect: !o.isCorrect }
                  : o;
              }),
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
            <div className="flex items-center gap-4">
              <CardTitle className="text-base">Question {qIndex + 1}</CardTitle>
              <Select
                value={question.type}
                onValueChange={(val) =>
                  updateQuestionType(question.id, val as QuestionType)
                }
              >
                <SelectTrigger className="w-[180px] h-8 text-xs">
                  <SelectValue placeholder="Question Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MULTIPLE_CHOICE">
                    Multiple Choice
                  </SelectItem>
                  <SelectItem value="SELECT_ALL">Select All</SelectItem>
                  <SelectItem value="LIST_IT">List It</SelectItem>
                  <SelectItem value="MATCHING">Matching</SelectItem>
                  <SelectItem value="ORDER">Order Steps</SelectItem>
                </SelectContent>
              </Select>
            </div>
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
              <Label className="mb-2 block">Question Text</Label>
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
            </div>

            {/* Options Section based on Type */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>
                  {question.type === "MATCHING"
                    ? "Matching Pairs"
                    : question.type === "ORDER"
                    ? "Steps (In Correct Order)"
                    : question.type === "LIST_IT"
                    ? "Accepted Answers"
                    : "Answer Options"}
                </Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => addOption(question.id)}
                >
                  <Plus className="size-3 mr-1" />
                  {question.type === "MATCHING"
                    ? "Add Pair"
                    : question.type === "ORDER"
                    ? "Add Step"
                    : "Add Option"}
                </Button>
              </div>

              {question.type === "LIST_IT" && (
                <p className="text-xs text-muted-foreground mb-2">
                  Enter all acceptable text variations. The user must type one
                  of these exactly (case-insensitive) to get credit.
                </p>
              )}
              {question.type === "ORDER" && (
                <p className="text-xs text-muted-foreground mb-2">
                  Enter the steps in the correct order top-to-bottom. They will
                  be shuffled for the user.
                </p>
              )}

              {question.options.map((option, oIndex) => (
                <div key={option.id} className="flex items-start gap-2">
                  <div className="flex items-center gap-2 flex-1">
                    {/* Checkbox for MC/Select All */}
                    {(question.type === "MULTIPLE_CHOICE" ||
                      question.type === "SELECT_ALL") && (
                      <Checkbox
                        checked={option.isCorrect}
                        className="mt-3"
                        onCheckedChange={() =>
                          toggleCorrect(question.id, option.id)
                        }
                      />
                    )}

                    {/* Order / List It - Numbering/Bullet */}
                    {(question.type === "ORDER" ||
                      question.type === "LIST_IT") && (
                      <div className="mt-3 w-6 text-center text-xs text-muted-foreground font-mono">
                        {oIndex + 1}.
                      </div>
                    )}

                    <div className="flex-1 space-y-2">
                      <Input
                        value={option.text}
                        onChange={(e) =>
                          updateOptionText(
                            question.id,
                            option.id,
                            e.target.value
                          )
                        }
                        placeholder={
                          question.type === "MATCHING"
                            ? "Left Item (Key)"
                            : "Option Text"
                        }
                      />
                      {question.type === "MATCHING" && (
                        <Input
                          value={option.matchText || ""}
                          onChange={(e) =>
                            updateOptionMatchText(
                              question.id,
                              option.id,
                              e.target.value
                            )
                          }
                          placeholder="Right Item (Match)"
                          className="bg-muted/30"
                        />
                      )}
                    </div>
                  </div>
                  {question.options.length >
                    (question.type === "MATCHING" ? 1 : 2) && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="mt-1"
                      onClick={() => removeOption(question.id, option.id)}
                    >
                      <Trash2 className="size-4 text-muted-foreground" />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            {/* Hint text for MC/Select All */}
            {(question.type === "MULTIPLE_CHOICE" ||
              question.type === "SELECT_ALL") && (
              <p className="text-xs text-muted-foreground">
                Check the box next to the correct answer(s)
              </p>
            )}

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
