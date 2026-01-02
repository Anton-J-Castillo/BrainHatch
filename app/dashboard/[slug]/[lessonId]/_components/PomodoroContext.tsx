"use client";

import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useRef,
} from "react";

type TimerMode = "work" | "break";

interface PomodoroState {
  mode: TimerMode;
  timeLeft: number;
  isActive: boolean;
  initialTime: number;
  workDuration: number; // in minutes
  breakDuration: number; // in minutes
}

type PomodoroAction =
  | { type: "TICK" }
  | { type: "TOGGLE_TIMER" }
  | { type: "RESET_TIMER" }
  | { type: "SET_MODE"; mode: TimerMode }
  | { type: "UPDATE_SETTINGS"; workDuration: number; breakDuration: number };

interface PomodoroContextType extends PomodoroState {
  toggleTimer: () => void;
  resetTimer: () => void;
  setMode: (mode: TimerMode) => void;
  updateSettings: (work: number, breakTime: number) => void;
}

const initialState: PomodoroState = {
  mode: "work",
  timeLeft: 25 * 60,
  isActive: false,
  initialTime: 25 * 60,
  workDuration: 25,
  breakDuration: 5,
};

function pomodoroReducer(
  state: PomodoroState,
  action: PomodoroAction
): PomodoroState {
  switch (action.type) {
    case "TICK":
      if (state.timeLeft > 0) {
        return { ...state, timeLeft: state.timeLeft - 1 };
      }
      // Transition mode
      const nextMode = state.mode === "work" ? "break" : "work";
      const nextTime =
        (nextMode === "work" ? state.workDuration : state.breakDuration) * 60;
      return {
        ...state,
        mode: nextMode,
        timeLeft: nextTime,
        initialTime: nextTime,
        isActive: false, // Optional: auto-stop on transition to alert user
      };
    case "TOGGLE_TIMER":
      return { ...state, isActive: !state.isActive };
    case "RESET_TIMER":
      const resetTime =
        (state.mode === "work" ? state.workDuration : state.breakDuration) * 60;
      return {
        ...state,
        isActive: false,
        timeLeft: resetTime,
        initialTime: resetTime,
      };
    case "SET_MODE": {
      const newTime =
        (action.mode === "work" ? state.workDuration : state.breakDuration) *
        60;
      return {
        ...state,
        isActive: false,
        mode: action.mode,
        timeLeft: newTime,
        initialTime: newTime,
      };
    }
    case "UPDATE_SETTINGS": {
      const newTime =
        (state.mode === "work" ? action.workDuration : action.breakDuration) *
        60;
      return {
        ...state,
        workDuration: action.workDuration,
        breakDuration: action.breakDuration,
        timeLeft: state.isActive ? state.timeLeft : newTime,
        initialTime: newTime,
      };
    }
    default:
      return state;
  }
}

const PomodoroContext = createContext<PomodoroContextType | undefined>(
  undefined
);

export function PomodoroProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(pomodoroReducer, initialState);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const isAtZero = state.timeLeft === 0;

  useEffect(() => {
    if (state.isActive && state.timeLeft > 0) {
      timerRef.current = setInterval(() => {
        dispatch({ type: "TICK" });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [state.isActive, state.timeLeft, isAtZero]); // satisfies linter, performance impact is negligible

  const toggleTimer = () => dispatch({ type: "TOGGLE_TIMER" });
  const resetTimer = () => dispatch({ type: "RESET_TIMER" });
  const setMode = (mode: TimerMode) => dispatch({ type: "SET_MODE", mode });
  const updateSettings = (work: number, breakTime: number) =>
    dispatch({
      type: "UPDATE_SETTINGS",
      workDuration: work,
      breakDuration: breakTime,
    });

  return (
    <PomodoroContext.Provider
      value={{
        ...state,
        toggleTimer,
        resetTimer,
        setMode,
        updateSettings,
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
