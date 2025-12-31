import Image from "next/image";
import { createElement } from "react";
import { cn } from "@/lib/utils";
import { getBadgeIcon } from "@/lib/badge-icons";

export interface BadgeConfig {
  textColor?: string;
  outlineColor?: string;
  borderRadius?: string;
  borderColor?: string;
  borderSize?: string;
  effect?: string;
  shadowColor?: string;
  glowColor?: string;
  badgeIcon?: string | null;
}

interface UserBadgeProps {
  badgeUrl?: string | null;
  badgeText?: string;
  badgeIcon?: string | null;
  badgeConfig?: BadgeConfig;
  className?: string;
}

export function UserBadge({
  badgeUrl,
  badgeText,
  badgeIcon,
  badgeConfig,
  className,
}: UserBadgeProps) {
  if (!badgeUrl) return null;

  // Check if it's a hex color (starts with #)
  const isColor = badgeUrl.startsWith("#");

  if (isColor) {
    // Only show text badge if badgeText is provided and not empty
    if (!badgeText || badgeText.trim() === "") return null;

    const config = badgeConfig || {};
    const Icon =
      badgeIcon || config.badgeIcon
        ? getBadgeIcon(badgeIcon || config.badgeIcon)
        : null;

    const effect = (config.effect as string) || "none";

    return (
      <div
        className={cn(
          "px-2 py-0.5 text-xs font-bold inline-flex items-center gap-1 transition-all",
          effect === "rgb" && "animate-gradient-x p-px",
          className
        )}
        style={{
          borderRadius: config.borderRadius || "9999px",
          background:
            effect === "rgb"
              ? "linear-gradient(to right, #ef4444, #eab308, #22c55e, #3b82f6, #ef4444)"
              : undefined,
        }}
      >
        <div
          className="px-2 py-0.5 inline-flex items-center gap-1 w-full h-full"
          style={{
            backgroundColor: badgeUrl,
            color: config.textColor || "#ffffff",
            borderRadius: config.borderRadius || "9999px",
            border: config.borderSize
              ? `${config.borderSize} solid ${
                  config.borderColor || "transparent"
                }`
              : "none",
            textShadow:
              config.outlineColor && config.outlineColor !== "transparent"
                ? `0 0 2px ${config.outlineColor}, 0 0 4px ${config.outlineColor}`
                : "0 0 2px rgba(0,0,0,0.8), 0 0 4px rgba(0,0,0,0.6)",
            boxShadow:
              effect === "glow"
                ? `0 0 10px ${config.glowColor || "rgba(255,255,255,0.5)"}`
                : effect === "shadow"
                ? `0 4px 6px -1px ${config.shadowColor || "rgba(0,0,0,0.5)"}`
                : "none",
          }}
        >
          {Icon && createElement(Icon, { className: "size-3" })}
          {badgeText}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative inline-flex items-center", className)}>
      <Image
        src={badgeUrl}
        alt="Badge"
        width={20}
        height={20}
        className="object-contain"
      />
    </div>
  );
}
