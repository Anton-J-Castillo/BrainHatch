"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";

type TimerMode = "work" | "break";

interface PomodoroContextType {
  mode: TimerMode;
  timeLeft: number;
  isActive: boolean;
  initialTime: number;
  toggleTimer: () => void;
  resetTimer: () => void;
  setMode: (mode: TimerMode) => void;
}

const PomodoroContext = createContext<PomodoroContextType | undefined>(
  undefined
);

export function PomodoroProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<TimerMode>("work");
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [initialTime, setInitialTime] = useState(25 * 60);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      // Mode transition using a single state update or functional update
      setModeState((prevMode) => {
        const nextMode = prevMode === "work" ? "break" : "work";
        const nextTime = nextMode === "work" ? 25 * 60 : 5 * 60;
        setTimeLeft(nextTime);
        setInitialTime(nextTime);
        setIsActive(false);
        return nextMode;
      });
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft, mode]);

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    setIsActive(false);
    const newTime = mode === "work" ? 25 * 60 : 5 * 60;
    setTimeLeft(newTime);
    setInitialTime(newTime);
  };

  const setMode = (newMode: TimerMode) => {
    setIsActive(false);
    setModeState(newMode);
    const newTime = newMode === "work" ? 25 * 60 : 5 * 60;
    setTimeLeft(newTime);
    setInitialTime(newTime);
  };

  return (
    <PomodoroContext.Provider
      value={{
        mode,
        timeLeft,
        isActive,
        initialTime,
        toggleTimer,
        resetTimer,
        setMode,
      }}
    >
      {children}
    </PomodoroContext.Provider>
  );
}

export function usePomodoro() {
  const context = useContext(PomodoroContext);
  if (context === undefined) {
    throw new Error("usePomodoro must be used within a PomodoroProvider");
  }
  return context;
}
