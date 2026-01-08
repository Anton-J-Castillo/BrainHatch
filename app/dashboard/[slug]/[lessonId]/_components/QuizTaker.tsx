// app/dashboard/[slug]/[lessonId]/_components/QuizTaker.tsx
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle, XCircle, GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import { useConstructUrl } from "@/hooks/use-construct-url";
import Image from "next/image";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

// Match types from schema/admin
type QuestionType =
  | "MULTIPLE_CHOICE"
  | "SELECT_ALL"
  | "LIST_IT"
  | "MATCHING"
  | "ORDER";

interface QuizQuestion {
  id: string;
  question: string;
  imageKey?: string | null;
  explanation?: string | null;
  type?: QuestionType; // Optional in case of old data (defaults to MC)
  options: Array<{
    id: string;
    text: string;
    matchText?: string | null;
    isCorrect: boolean;
  }>;
}

interface QuizTakerProps {
  questions: QuizQuestion[];
  onComplete: (score: number) => void;
  onUncomplete: () => void;
  isCompleted: boolean;
  initialScore?: number;
  isKnowledgeCheck?: boolean;
}

export function QuizTaker({
  questions,
  onComplete,
  onUncomplete,
  isCompleted,
  initialScore,
  isKnowledgeCheck,
}: QuizTakerProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(
    initialScore ?? (isCompleted ? questions.length : 0)
  );
  const [answers, setAnswers] = useState<Record<number, boolean>>({}); // Question Index -> Correctness

  const [hasFinished, setHasFinished] = useState(false);
  const [isRetaking, setIsRetaking] = useState(false);

  // If we are locally retaking, we treat it as not completed regardless of prop
  const effectiveIsCompleted = isCompleted && !isRetaking;

  const question = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const allAnswered = Object.keys(answers).length === questions.length;

  const showResults = (hasFinished && allAnswered) || effectiveIsCompleted;

  // Sync initial score if provided (e.g. data revalidation)
  useEffect(() => {
    if (initialScore !== undefined) {
      // eslint-disable-next-line
      setScore(initialScore);
    }
  }, [initialScore]);

  function handleAnswer(isCorrect: boolean) {
    setAnswers((prev) => ({ ...prev, [currentQuestionIndex]: isCorrect }));
    if (isCorrect) {
      setScore((s) => s + 1);
    }
  }

  function handleNext() {
    if (isLastQuestion) {
      setHasFinished(true); // Trigger results view locally
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  }

  // --- Render Result View ---
  if (showResults) {
    const percentage = Math.round((score / questions.length) * 100);
    const passed = percentage >= 70;

    return (
      <Card>
        <CardHeader>
          <CardTitle>Quiz Complete!</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            className={cn(
              "text-center p-8 rounded-lg",
              passed
                ? "bg-green-50 dark:bg-green-900/20"
                : "bg-red-50 dark:bg-red-900/20"
            )}
          >
            {passed ? (
              <CheckCircle className="size-16 text-green-600 mx-auto mb-4" />
            ) : (
              <XCircle className="size-16 text-red-600 mx-auto mb-4" />
            )}
            <h2 className="text-3xl font-bold mb-2">{percentage}%</h2>
            <p className="text-muted-foreground">
              You scored {score} out of {questions.length}
            </p>
            {passed ? (
              <p className="text-green-600 font-semibold mt-2">
                {isKnowledgeCheck
                  ? "Knowledge requirements finished!"
                  : "Great job! You passed!"}
              </p>
            ) : (
              <p className="text-red-600 font-semibold mt-2">
                Keep trying! You need 70% to pass.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2 w-full">
            {!effectiveIsCompleted ? (
              <Button
                onClick={() => {
                  if (passed) {
                    onComplete(percentage);
                    // If we successfully mark complete, we exit retaking mode
                    // (so it falls back to effectiveIsCompleted=true once prop updates or immediately if prop is true)
                    setIsRetaking(false);
                  } else {
                    // Retry (local only)
                    setCurrentQuestionIndex(0);
                    setScore(0);
                    setAnswers({});
                    setHasFinished(false);
                  }
                }}
                className="w-full"
              >
                {passed
                  ? isKnowledgeCheck
                    ? "Continue Lesson"
                    : "Mark Lesson as Complete"
                  : "Try Again"}
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={() => {
                  onUncomplete();
                  setCurrentQuestionIndex(0);
                  setScore(0);
                  setAnswers({});
                  setHasFinished(false);
                  setIsRetaking(true);
                }}
                className="w-full"
              >
                Retake Quiz
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>
            Question {currentQuestionIndex + 1} of {questions.length}
          </CardTitle>
          <span className="text-sm text-muted-foreground">
            Score: {score}/{questions.length}
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <QuestionView
          key={question.id}
          question={question}
          onAnswer={handleAnswer}
          onNext={handleNext}
          isLastQuestion={isLastQuestion}
        />
      </CardContent>
    </Card>
  );
}

// Sub-component that resets state automatically when key changes
function QuestionView({
  question,
  onAnswer,
  onNext,
  isLastQuestion,
}: {
  question: QuizQuestion;
  onAnswer: (isCorrect: boolean) => void;
  onNext: () => void;
  isLastQuestion: boolean;
}) {
  const [isAnswered, setIsAnswered] = useState(false);
  const [userWasCorrect, setUserWasCorrect] = useState(false);

  // State for different answer types
  const [selectedAnswer, setSelectedAnswer] = useState<string>(""); // MC
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]); // Select All
  const [listAnswer, setListAnswer] = useState<string>(""); // List It

  // Derived shuffled options
  // Use lazy initialization to shuffle once on mount
  const [shuffledOptions] = useState<QuizQuestion["options"]>(() => {
    const type = question.type || "MULTIPLE_CHOICE";
    const opts = [...question.options];
    if (type === "ORDER") {
      return [...opts].sort(() => Math.random() - 0.5);
    } else if (type === "MATCHING") {
      return opts; // Left side fixed
    } else {
      return [...opts].sort(() => Math.random() - 0.5);
    }
  });

  const [rightSideMatches, setRightSideMatches] = useState<
    Array<{ id: string; text: string }>
  >(() => {
    const type = question.type || "MULTIPLE_CHOICE";
    if (type === "MATCHING") {
      const rightSide = question.options.map((o) => ({
        id: o.id,
        text: o.matchText || "",
      }));
      return [...rightSide].sort(() => Math.random() - 0.5);
    }
    return [];
  });

  // We also need to initialize matchedPairs and orderedItems based on the shuffled/initial state
  // For ORDER: orderedItems starts as the shuffled ID order
  // For MATCHING: matchedPairs starts as the shuffled Right Side ID order

  // We can use another state initialized lazily, OR just use useEffect to set them ONCE if we didn't want to complex init.
  // Better: Helper function for initial state

  const [orderedItems, setOrderedItems] = useState<string[]>(() => {
    if (question.type === "ORDER") {
      return shuffledOptions.map((o) => o.id);
    }
    return [];
  });

  const [matchedPairs, setMatchedPairs] = useState<string[]>(() => {
    if (question.type === "MATCHING") {
      return rightSideMatches.map((r) => r.id);
    }
    return [];
  });

  // No useEffect needed for state reset or shuffling! simpler.

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragEndOrder(event: DragEndEvent) {
    const { active, over } = event;
    if (active.id !== over?.id) {
      setOrderedItems((items) => {
        const oldIndex = items.indexOf(active.id as string);
        const newIndex = items.indexOf(over?.id as string);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  }

  function handleDragEndMatching(event: DragEndEvent) {
    const { active, over } = event;
    if (active.id !== over?.id) {
      setMatchedPairs((items) => {
        const oldIndex = items.indexOf(active.id as string);
        const newIndex = items.indexOf(over?.id as string);
        const newRightSide = arrayMove(rightSideMatches, oldIndex, newIndex);
        setRightSideMatches(newRightSide);
        return newRightSide.map((i) => i.id);
      });
    }
  }

  function handleSubmit() {
    let isCorrect = false;
    const type = question.type || "MULTIPLE_CHOICE";

    if (type === "MULTIPLE_CHOICE") {
      const selectedOption = question.options.find(
        (opt) => opt.id === selectedAnswer
      );
      isCorrect = selectedOption?.isCorrect || false;
    } else if (type === "SELECT_ALL") {
      const correctIds = question.options
        .filter((o) => o.isCorrect)
        .map((o) => o.id);
      const selectedIds = selectedAnswers;
      const missedCorrect = correctIds.some((id) => !selectedIds.includes(id));
      const selectedIncorrect = selectedIds.some(
        (id) => !correctIds.includes(id)
      );
      isCorrect =
        !missedCorrect && !selectedIncorrect && selectedIds.length > 0;
    } else if (type === "LIST_IT") {
      const normalize = (s: string) => s.trim().toLowerCase();
      const userVal = normalize(listAnswer);
      isCorrect = question.options.some((o) => normalize(o.text) === userVal);
    } else if (type === "ORDER") {
      const correctOrderIds = question.options.map((o) => o.id);
      isCorrect =
        JSON.stringify(orderedItems) === JSON.stringify(correctOrderIds);
    } else if (type === "MATCHING") {
      isCorrect = question.options.every(
        (opt, idx) => opt.id === matchedPairs[idx]
      );
    }

    setIsAnswered(true);
    setUserWasCorrect(isCorrect);
    onAnswer(isCorrect);
  }

  const type = question.type || "MULTIPLE_CHOICE";

  return (
    <>
      <p className="text-lg font-medium">{question.question}</p>

      {question.imageKey && (
        <div className="rounded-lg overflow-hidden border">
          <QuestionImage imageKey={question.imageKey} />
        </div>
      )}

      {type === "MULTIPLE_CHOICE" && (
        <RadioGroup
          value={selectedAnswer}
          onValueChange={setSelectedAnswer}
          disabled={isAnswered}
        >
          {shuffledOptions.map((option) => (
            <div
              key={option.id}
              className={cn(
                "flex items-center space-x-2 p-4 rounded-lg border-2 transition-colors",
                isAnswered &&
                  option.isCorrect &&
                  "border-green-500 bg-green-50 dark:bg-green-900/20",
                isAnswered &&
                  !option.isCorrect &&
                  selectedAnswer === option.id &&
                  "border-red-500 bg-red-50 dark:bg-red-900/20",
                !isAnswered && selectedAnswer === option.id && "border-primary"
              )}
            >
              <RadioGroupItem value={option.id} id={option.id} />
              <Label htmlFor={option.id} className="flex-1 cursor-pointer">
                {option.text}
              </Label>
              {isAnswered && option.isCorrect && (
                <CheckCircle className="size-5 text-green-600" />
              )}
              {isAnswered &&
                !option.isCorrect &&
                selectedAnswer === option.id && (
                  <XCircle className="size-5 text-red-600" />
                )}
            </div>
          ))}
        </RadioGroup>
      )}

      {type === "SELECT_ALL" && (
        <div className="space-y-2">
          {shuffledOptions.map((option) => {
            const isSelected = selectedAnswers.includes(option.id);
            return (
              <div
                key={option.id}
                className={cn(
                  "flex items-center space-x-2 p-4 rounded-lg border-2 transition-colors cursor-pointer",
                  isAnswered &&
                    option.isCorrect &&
                    "border-green-500 bg-green-50 dark:bg-green-900/20",
                  isAnswered &&
                    !option.isCorrect &&
                    isSelected &&
                    "border-red-500 bg-red-50 dark:bg-red-900/20",
                  !isAnswered && isSelected && "border-primary"
                )}
                onClick={() => {
                  if (isAnswered) return;
                  if (isSelected)
                    setSelectedAnswers((prev) =>
                      prev.filter((id) => id !== option.id)
                    );
                  else setSelectedAnswers((prev) => [...prev, option.id]);
                }}
              >
                <Checkbox checked={isSelected} />
                <Label className="flex-1 cursor-pointer">{option.text}</Label>
                {isAnswered && option.isCorrect && (
                  <CheckCircle className="size-5 text-green-600" />
                )}
                {isAnswered && !option.isCorrect && isSelected && (
                  <XCircle className="size-5 text-red-600" />
                )}
              </div>
            );
          })}
        </div>
      )}

      {type === "LIST_IT" && (
        <div className="space-y-4">
          <Input
            placeholder="Type your answer..."
            value={listAnswer}
            onChange={(e) => setListAnswer(e.target.value)}
            disabled={isAnswered}
            className={cn(
              isAnswered && userWasCorrect && "border-green-500 bg-green-50",
              isAnswered && !userWasCorrect && "border-red-500 bg-red-50"
            )}
          />
          {isAnswered && !userWasCorrect && (
            <p className="text-sm text-muted-foreground">
              Possible answers: {question.options.map((o) => o.text).join(", ")}
            </p>
          )}
        </div>
      )}

      {type === "ORDER" && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEndOrder}
        >
          <SortableContext
            items={orderedItems}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2">
              {orderedItems.map((id) => {
                const opt = question.options.find((o) => o.id === id);
                if (!opt) return null;
                return (
                  <SortableItem
                    key={id}
                    id={id}
                    text={opt.text}
                    disabled={isAnswered}
                  />
                );
              })}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {type === "MATCHING" && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            {question.options.map((opt) => (
              <div
                key={opt.id}
                className="h-14 p-2 flex items-center justify-center border rounded-md bg-muted/50 font-medium text-sm text-center"
              >
                {opt.text}
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEndMatching}
            >
              <SortableContext
                items={matchedPairs}
                strategy={verticalListSortingStrategy}
              >
                {rightSideMatches.map((item) => (
                  <SortableItem
                    key={item.id}
                    id={item.id}
                    text={item.text}
                    disabled={isAnswered}
                  />
                ))}
              </SortableContext>
            </DndContext>
          </div>
        </div>
      )}

      {isAnswered && !userWasCorrect && question.explanation && (
        <div className="bg-muted p-4 rounded-lg text-sm">
          <span className="font-semibold block mb-1">Explanation:</span>
          {question.explanation}
        </div>
      )}

      {isAnswered && (
        <div
          className={cn(
            "p-4 rounded-lg mb-4 flex items-start gap-3",
            userWasCorrect
              ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200"
              : "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200"
          )}
        >
          {userWasCorrect ? (
            <CheckCircle className="size-5 shrink-0 mt-0.5" />
          ) : (
            <XCircle className="size-5 shrink-0 mt-0.5" />
          )}
          <div className="flex-1">
            <p className="font-bold">
              {userWasCorrect ? "Correct!" : "Incorrect"}
            </p>
            {!userWasCorrect && type === "ORDER" && (
              <div className="mt-3 text-sm text-foreground bg-background/50 p-3 rounded border">
                <p className="font-semibold mb-2">Correct Order:</p>
                <ol className="list-decimal list-inside space-y-1">
                  {question.options.map((o) => (
                    <li key={o.id}>{o.text}</li>
                  ))}
                </ol>
              </div>
            )}
            {!userWasCorrect && type === "MATCHING" && (
              <div className="mt-3 text-sm text-foreground bg-background/50 p-3 rounded border">
                <p className="font-semibold mb-2">Correct Matches:</p>
                <ul className="space-y-1">
                  {question.options.map((o) => (
                    <li key={o.id} className="flex items-center gap-2">
                      <span className="font-medium">{o.text}</span>
                      <span className="text-muted-foreground">→</span>
                      <span>{o.matchText}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {!isAnswered ? (
        <Button
          onClick={handleSubmit}
          disabled={
            (type === "MULTIPLE_CHOICE" && !selectedAnswer) ||
            (type === "LIST_IT" && !listAnswer) ||
            (type === "SELECT_ALL" && selectedAnswers.length === 0)
          }
          className="w-full"
        >
          Submit Answer
        </Button>
      ) : (
        <Button onClick={onNext} className="w-full">
          {isLastQuestion ? "Finish Quiz" : "Next Question"}
        </Button>
      )}
    </>
  );
}

// Helper: Sortable Item
function SortableItem(props: { id: string; text: string; disabled?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: props.id, disabled: props.disabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="h-14 p-2 flex items-center gap-2 border rounded-md bg-background hover:bg-muted cursor-move touch-none"
    >
      <GripVertical className="size-4 text-muted-foreground shrink-0" />
      <span className="text-sm font-medium line-clamp-2">{props.text}</span>
    </div>
  );
}

function QuestionImage({ imageKey }: { imageKey: string }) {
  const imageUrl = useConstructUrl(imageKey);
  return (
    <div className="relative w-full">
      <Image
        src={imageUrl}
        alt="Question illustration"
        width={800}
        height={500}
        className="w-full h-auto object-contain max-h-96"
      />
    </div>
  );
}
