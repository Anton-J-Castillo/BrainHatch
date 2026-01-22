"use client";

import { useState, useEffect } from "react";
import { tryCatch } from "@/hooks/try-catch";
import { getQuiz } from "../actions";
import {
  QuestionsListEditor,
  type QuizQuestion,
  type QuestionType,
  type QuizOption,
} from "@/components/dashboard/courses/lessons/QuestionsListEditor";

// Re-export types for backward compatibility with LessonForm
export type { QuizQuestion, QuestionType, QuizOption };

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
  onBlur?: () => void;
}

export function QuizBuilder({ lessonId, onChange, onBlur }: QuizBuilderProps) {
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
          })),
        );
      }
      setIsLoading(false);
    }
    loadQuiz();
  }, [lessonId]);

  // Debounced effect to lift state up to parent to prevent typing lag
  useEffect(() => {
    const timer = setTimeout(() => {
      if (onChange) onChange(questions);
    }, 1000); // Wait 1s after typing stops to sync with parent
    return () => clearTimeout(timer);
  }, [questions, onChange]);

  // Handle manual sync on blur to ensure parent has latest data before saving
  const handleBlur = () => {
    if (onChange) onChange(questions);
    if (onBlur) onBlur();
  };

  if (isLoading) return <div className="text-center py-8">Loading quiz...</div>;

  return (
    <QuestionsListEditor
      questions={questions}
      onChange={setQuestions}
      onBlur={handleBlur}
    />
  );
}
