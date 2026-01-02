import { cn } from "@/lib/utils";
import React from "react";

export type UsernameEffectType = "wave" | "rgb" | "typewriter" | "none";

export interface UsernameEffect {
  font?: string;
  color?: string;
  size?: string;
  effect?: UsernameEffectType;
}

interface UsernameDisplayProps {
  name: string;
  effect?: string | UsernameEffect | null;
  className?: string;
}

export function UsernameDisplay({
  name,
  effect,
  className,
}: UsernameDisplayProps) {
  let parsedEffect: UsernameEffect = {};

  try {
    if (typeof effect === "string") {
      parsedEffect = JSON.parse(effect);
    } else if (effect && typeof effect === "object") {
      parsedEffect = effect as UsernameEffect;
    }
  } catch (e) {
    console.error("Failed to parse username effect:", e);
  }

  const { font, color, size, effect: effectType } = parsedEffect;

  const style: React.CSSProperties = {
    fontFamily: font || undefined,
    color: color || undefined,
    fontSize: size || undefined,
  };

  const renderContent = () => {
    if (effectType === "wave") {
      return (
        <span className="effect-wave">
          {name.split("").map((char, i) => (
            <span key={i} style={{ animationDelay: `${i * 0.1}s` }}>
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
        </span>
      );
    }

    if (effectType === "typewriter") {
      // Simple CSS typewriter simulation or just a subtle blinking cursor
      return (
        <span className="relative inline-block overflow-hidden whitespace-nowrap border-r-2 border-primary pr-1 animate-pulse">
          {name}
        </span>
      );
    }

    return name;
  };

  return (
    <span
      className={cn(
        "font-medium",
        effectType === "rgb" && "effect-rgb",
        className
      )}
      style={style}
    >
      {renderContent()}
    </span>
  );
}
