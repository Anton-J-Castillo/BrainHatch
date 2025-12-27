// app/dashboard/[slug]/[lessonId]/_components/QuizTaker.tsx
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CheckCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useConstructUrl } from "@/hooks/use-construct-url";
import Image from "next/image";

interface QuizQuestion {
  id: string;
  question: string;
  imageKey?: string | null;
  explanation?: string | null; // Add explanation
  options: Array<{
    id: string;
    text: string;
    isCorrect: boolean;
  }>;
}

interface QuizTakerProps {
  questions: QuizQuestion[];
  onComplete: () => void;
  onUncomplete: () => void;
  isCompleted: boolean;
}

export function QuizTaker({
  questions,
  onComplete,
  onUncomplete,
  isCompleted,
}: QuizTakerProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const [isAnswered, setIsAnswered] = useState(false);
  // Default score to max if completed, though exact score isn't persisted
  const [score, setScore] = useState(isCompleted ? questions.length : 0);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});

  const question = questions[currentQuestion];
  const isLastQuestion = currentQuestion === questions.length - 1;
  const allAnswered = Object.keys(answers).length === questions.length;

  // Show results if all answered OR if lesson is already completed
  const showResults = (allAnswered && isAnswered) || isCompleted;

  function handleSubmitAnswer() {
    const selectedOption = question.options.find(
      (opt) => opt.id === selectedAnswer
    );
    const isCorrect = selectedOption?.isCorrect || false;

    setAnswers({ ...answers, [currentQuestion]: isCorrect });
    if (isCorrect) {
      setScore(score + 1);
    }
    setIsAnswered(true);
  }

  function handleNext() {
    if (isLastQuestion && allAnswered) {
      // Quiz complete
      onComplete();
    } else {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer("");
      setIsAnswered(false);
    }
  }

  // Move quiz complete logic to the main return or a separate component
  // For now, let's keep it here but we need to ensure usage of hooks is consistent
  // The conditional return below (lines 65-120 in original) causes the hook issue
  // We will instead return the result view component if quiz is done

  // Move this useEffect/useMemo logic outside of the return
  const [shuffledOptions, setShuffledOptions] = useState<
    QuizQuestion["options"]
  >([]);

  useEffect(() => {
    // eslint-disable-next-line
    setShuffledOptions([...question.options].sort(() => Math.random() - 0.5));
  }, [question.options]);

  if (showResults) {
    // If isCompleted is true, assume 100% or use tracked score if available
    // Since we don't persist score, we assume passing if 'isCompleted' is true
    const percentage = isCompleted
      ? 100
      : Math.round((score / questions.length) * 100);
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
              {isCompleted
                ? "You have already completed this quiz."
                : `You scored ${score} out of ${questions.length}`}
            </p>
            {passed ? (
              <p className="text-green-600 font-semibold mt-2">
                Great job! You passed!
              </p>
            ) : (
              <p className="text-red-600 font-semibold mt-2">
                Keep trying! You need 70% to pass.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2 w-full">
            <Button
              onClick={() => {
                if (passed) {
                  onComplete(); // mark lesson complete
                } else {
                  // reset quiz to retry
                  setCurrentQuestion(0);
                  setSelectedAnswer("");
                  setIsAnswered(false);
                  setScore(0);
                  setAnswers({});
                }
              }}
              className="w-full"
            >
              {passed ? "Mark Lesson as Complete" : "Try Again"}
            </Button>

            {passed && (
              <Button
                variant="outline"
                onClick={() => {
                  onUncomplete();
                  setCurrentQuestion(0);
                  setSelectedAnswer("");
                  setIsAnswered(false);
                  setScore(0);
                  setAnswers({});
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
            Question {currentQuestion + 1} of {questions.length}
          </CardTitle>
          <span className="text-sm text-muted-foreground">
            Score: {score}/{questions.length}
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <p className="text-lg font-medium">{question.question}</p>

        {/* Image Display */}
        {question.imageKey && (
          <div className="rounded-lg overflow-hidden border">
            <QuestionImage imageKey={question.imageKey} />
          </div>
        )}

        {/* Randomized Options */}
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
                  "border-red-500 bg-red-50 dark:bg-red-900/20"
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

        {/* Explanation Display */}
        {isAnswered && !answers[currentQuestion] && question.explanation && (
          <div className="bg-muted p-4 rounded-lg text-sm">
            <span className="font-semibold block mb-1">Explanation:</span>
            {question.explanation}
          </div>
        )}

        {!isAnswered ? (
          <Button
            onClick={handleSubmitAnswer}
            disabled={!selectedAnswer}
            className="w-full"
          >
            Submit Answer
          </Button>
        ) : (
          <Button onClick={handleNext} className="w-full">
            {isLastQuestion ? "Finish Quiz" : "Next Question"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

// Helper component to display the question image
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
