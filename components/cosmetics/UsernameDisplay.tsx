"use client";

import { cn } from "@/lib/utils";
import React from "react";

export type UsernameEffectType =
  | "wave"
  | "rgb"
  | "typewriter"
  | "glitch"
  | "fire"
  | "sparkle"
  | "none";

export interface UsernameEffect {
  font?: string;
  fontFamily?: string; // Support both formats
  color?: string;
  size?: string;
  fontSize?: string; // Support both formats
  effect?: UsernameEffectType;
  effectType?: UsernameEffectType; // Support both formats
}

interface UsernameDisplayProps {
  name: string;
  level?: number;
  effect?: string | UsernameEffect | null;
  className?: string;
}

export function UsernameDisplay({
  name,
  level,
  effect,
  className,
}: UsernameDisplayProps) {
  let parsedEffect: UsernameEffect = {};

  try {
    if (typeof effect === "string") {
      // First try to parse as JSON
      try {
        const parsed = JSON.parse(effect);
        // Handle composite object: { effectId: string, config: BadgeConfig }
        if (parsed && typeof parsed === "object" && parsed.config) {
          parsedEffect = parsed.config as UsernameEffect;
        } else {
          // Handle legacy direct config object
          parsedEffect = parsed as UsernameEffect;
        }
      } catch {
        // Not a JSON string - likely a raw itemId from the "store raw ID" phase
        // In this case we can't render the effect without a DB lookup,
        // so we just fail gracefully and show the name normally.
        console.warn(
          "UsernameDisplay: Received raw ID or invalid JSON string for effect. Re-equip needed."
        );
        parsedEffect = {};
      }
    } else if (effect && typeof effect === "object") {
      parsedEffect = effect as UsernameEffect;
    }
  } catch (e) {
    console.error("Failed to parse username effect:", e);
  }

  const {
    font,
    fontFamily,
    color,
    size,
    fontSize,
    effect: effectProp,
    effectType: effectTypeProp,
  } = parsedEffect;

  const effectType = effectTypeProp || effectProp;

  const style: React.CSSProperties = {
    fontFamily: fontFamily || font || undefined,
    color: effectType === "rgb" ? undefined : color || undefined, // Don't apply color for RGB effect
    fontSize: fontSize || size || undefined,
  };

  const renderContent = () => {
    // Handle new shop effect types
    if (effectType === "rgb") {
      return (
        <span className="bg-linear-to-r from-red-500 via-green-500 to-blue-500 bg-clip-text text-transparent animate-gradient-x">
          {name}
        </span>
      );
    }

    if (effectType === "glitch") {
      return (
        <span className="animate-pulse text-red-500 font-mono">{name}</span>
      );
    }

    if (effectType === "fire") {
      return (
        <span className="bg-linear-to-r from-orange-600 via-red-500 to-yellow-500 bg-clip-text text-transparent animate-pulse font-bold">
          {name}
        </span>
      );
    }

    if (effectType === "sparkle") {
      return (
        <span className="relative inline-block">
          <span className="bg-linear-to-r from-yellow-400 via-pink-500 to-purple-600 bg-clip-text text-transparent animate-pulse font-bold">
            {name}
          </span>
          <span className="absolute inset-0 animate-ping opacity-20 bg-linear-to-r from-yellow-400 via-pink-500 to-purple-600 bg-clip-text text-transparent">
            {name}
          </span>
        </span>
      );
    }

    if (effectType === "wave") {
      return (
        <span className="inline-flex">
          {name.split("").map((char, i) => (
            <span
              key={i}
              className="inline-block animate-bounce"
              style={{
                animationDelay: `${i * 0.1}s`,
                animationDuration: "1s",
              }}
            >
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
        </span>
      );
    }

    if (effectType === "typewriter") {
      return (
        <span className="inline-block">
          <style jsx>{`
            @keyframes typing {
              from {
                width: 0;
              }
              to {
                width: 100%;
              }
            }
            @keyframes blink {
              50% {
                border-color: transparent;
              }
            }
            .typewriter-text {
              display: inline-block;
              overflow: hidden;
              white-space: nowrap;
              border-right: 2px solid currentColor;
              animation: typing 3s steps(${name.length}, end) infinite,
                blink 0.75s step-end infinite;
            }
          `}</style>
          <span className="typewriter-text">{name}</span>
        </span>
      );
    }

    return name;
  };

  return (
    <span
      className={cn("font-medium flex items-center gap-1.5", className)}
      style={style}
    >
      {renderContent()}
      {level !== undefined && (
        <span className="inline-flex items-center justify-center bg-primary/10 text-primary text-[0.6em] px-1.5 py-0.5 rounded-md border border-primary/20 font-black ml-1">
          {level}
        </span>
      )}
    </span>
  );
}
