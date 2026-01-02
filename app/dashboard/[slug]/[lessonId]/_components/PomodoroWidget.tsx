"use client";

import { Button } from "@/components/ui/button";
import { Play, Pause, RotateCcw, Timer, Settings2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { usePomodoro } from "./PomodoroContext";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";

export function PomodoroWidget() {
  const {
    mode,
    timeLeft,
    isActive,
    initialTime,
    workDuration,
    breakDuration,
    toggleTimer,
    resetTimer,
    setMode,
    updateSettings,
  } = usePomodoro();

  const [tempWork, setTempWork] = useState(workDuration);
  const [tempBreak, setTempBreak] = useState(breakDuration);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const progress = ((initialTime - timeLeft) / initialTime) * 100;

  const [isOpen, setIsOpen] = useState(false);

  const handleSaveSettings = () => {
    updateSettings(tempWork, tempBreak);
    setIsOpen(false);
  };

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

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="size-10 rounded-full"
            >
              <Settings2 className="size-4" />
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[325px]">
            <DialogHeader>
              <DialogTitle>Timer Settings</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="work" className="text-right text-xs">
                  Work
                </Label>
                <Input
                  id="work"
                  type="number"
                  value={tempWork}
                  onChange={(e) => setTempWork(parseInt(e.target.value) || 1)}
                  className="col-span-3 h-8 text-sm"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="break" className="text-right text-xs">
                  Break
                </Label>
                <Input
                  id="break"
                  type="number"
                  value={tempBreak}
                  onChange={(e) => setTempBreak(parseInt(e.target.value) || 1)}
                  className="col-span-3 h-8 text-sm"
                />
              </div>
            </div>
            <Button size="sm" onClick={handleSaveSettings}>
              Save Changes
            </Button>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
