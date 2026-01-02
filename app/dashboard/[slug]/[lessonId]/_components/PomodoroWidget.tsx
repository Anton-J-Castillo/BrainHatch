"use client";

import { Button } from "@/components/ui/button";
import { Play, Pause, RotateCcw, Timer, Settings2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { usePomodoro } from "./PomodoroContext";

export function PomodoroWidget() {
  const {
    mode,
    timeLeft,
    isActive,
    initialTime,
    toggleTimer,
    resetTimer,
    setMode,
  } = usePomodoro();

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const progress = ((initialTime - timeLeft) / initialTime) * 100;

  return (
    <div className="p-4 rounded-xl bg-background border shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold flex items-center gap-2">
          <Timer className="size-4 text-primary" />
          Pomodoro
        </h3>
        <div className="flex gap-1">
          <Button
            variant={mode === "work" ? "default" : "ghost"}
            size="sm"
            className="h-7 text-xs px-2"
            onClick={() => setMode("work")}
          >
            Work
          </Button>
          <Button
            variant={mode === "break" ? "secondary" : "ghost"}
            size="sm"
            className="h-7 text-xs px-2"
            onClick={() => setMode("break")}
          >
            Break
          </Button>
        </div>
      </div>

      <div className="text-center py-4 relative">
        <div className="text-4xl font-mono font-bold tabular-nums">
          {formatTime(timeLeft)}
        </div>
        <p className="text-xs text-muted-foreground mt-1 uppercase tracking-widest font-medium">
          {mode === "work" ? "Stay Focused" : "Take a Break"}
        </p>
      </div>

      <Progress
        value={progress}
        className="h-1.5"
        indicatorClassName={mode === "break" ? "bg-green-500" : ""}
      />

      <div className="flex items-center justify-center gap-2">
        <Button
          variant="outline"
          size="icon"
          className="size-10 rounded-full"
          onClick={resetTimer}
        >
          <RotateCcw className="size-4" />
        </Button>
        <Button
          variant={isActive ? "secondary" : "default"}
          size="icon"
          className="size-12 rounded-full shadow-lg"
          onClick={toggleTimer}
        >
          {isActive ? (
            <Pause className="size-6" />
          ) : (
            <Play className="size-6 fill-current ml-1" />
          )}
        </Button>
        <Button variant="outline" size="icon" className="size-10 rounded-full">
          <Settings2 className="size-4" />
        </Button>
      </div>
    </div>
  );
}
