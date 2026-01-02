import Image from "next/image";
import { createElement } from "react";
import { cn } from "@/lib/utils";
import { Crown } from "lucide-react";
import { getBadgeIcon } from "@/lib/badge-icons";

export interface BadgeConfig {
  textColor?: string;
  outlineColor?: string;
  borderRadius?: string;
  borderColor?: string;
  borderSize?: string;
  effect?: string | string[];
  shadowColor?: string;
  glowColor?: string;
  badgeIcon?: string | null;
  backgroundImage?: string | null;
  // Name Effect Properties
  effectType?: string;
  fontFamily?: string;
  fontSize?: string;
  color?: string; // Specific fallback or override color
  // Theme Properties
  themeId?: string;
}

interface UserBadgeProps {
  badgeUrl: string; // This is the original color/gradient field, we'll keep it as fallback/overlay background
  badgeText?: string;
  badgeIcon?: string | null;
  badgeConfig?: BadgeConfig;
  className?: string;
}

export const UserBadge = ({
  badgeUrl,
  badgeText = "Badge",
  badgeIcon,
  badgeConfig,
  className,
}: UserBadgeProps) => {
  const config = badgeConfig || {};

  const iconComponent =
    badgeIcon && badgeIcon !== "none" ? getBadgeIcon(badgeIcon) : null;

  const effects = Array.isArray(config.effect)
    ? config.effect
    : config.effect
    ? [config.effect]
    : ["none"];

  const hasEffect = (name: string) => effects.includes(name);

  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center group/badge",
        className
      )}
    >
      {/* Crown Effect - Positioned relative to wrapper, outside overflow */}
      {hasEffect("crowned") && (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]">
          <Crown className="size-4 rotate-12 animate-bounce-subtle" />
        </div>
      )}

      {/* Main Badge Content - Handles overflow and shape */}
      <div
        className={cn(
          "px-2 py-0.5 text-xs font-bold inline-flex items-center gap-1 transition-all relative overflow-hidden",
          hasEffect("rgb") && "animate-gradient-x p-px",
          hasEffect("radiant") && "animate-radiant",
          hasEffect("shiny") && "animate-shiny",
          hasEffect("pulse") && "animate-pulse-slow",
          hasEffect("enlarge") && "animate-enlarge-shrink",
          hasEffect("glitch") && "animate-glitch",
          hasEffect("holographic") && "animate-holographic",
          hasEffect("pixelated") && "pixelated-badge",
          hasEffect("fire") && "badge-fire",
          hasEffect("water") && "badge-water",
          hasEffect("ice") && "badge-ice",
          hasEffect("lightning") && "badge-lightning",
          hasEffect("stripe") && "animate-stripe"
        )}
        style={{
          backgroundColor: config.backgroundImage ? "transparent" : badgeUrl,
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
          boxShadow: hasEffect("glow")
            ? `0 0 10px ${config.glowColor || "rgba(255,255,255,0.5)"}`
            : hasEffect("shadow")
            ? `0 4px 6px -1px ${config.shadowColor || "rgba(0,0,0,0.5)"}`
            : undefined,
        }}
      >
        {/* Background Image Layer */}
        {config.backgroundImage && (
          <div
            className="absolute inset-0 z-0 overflow-hidden"
            style={{ borderRadius: config.borderRadius || "9999px" }}
          >
            <Image
              src={config.backgroundImage}
              alt="Badge Background"
              fill
              className="object-cover"
            />
            {/* Subtle overlay to ensure text is readable if image is too bright */}
            <div className="absolute inset-0 bg-black/10" />
          </div>
        )}

        {/* Content Layer */}
        <div className="relative z-10 flex items-center gap-1">
          {iconComponent &&
            createElement(iconComponent, {
              className: "size-3 shrink-0",
              style: { color: config.textColor ? "currentColor" : undefined },
            })}
          <span className="relative truncate">
            {badgeText}
            {hasEffect("glitch") && (
              <>
                <span className="absolute inset-0 text-[#ff00c1] opacity-70 animate-glitch-1 -z-1 translate-x-1">
                  {badgeText}
                </span>
                <span className="absolute inset-0 text-[#00fff0] opacity-70 animate-glitch-2 -z-1 -translate-x-1">
                  {badgeText}
                </span>
              </>
            )}
          </span>
        </div>

        {/* Overlay Effects */}
        {hasEffect("shiny") && (
          <div className="absolute inset-0 -translate-x-full group-hover/badge:animate-[shimmer_1.5s_infinite] bg-linear-to-r from-transparent via-white/40 to-transparent z-20" />
        )}

        {hasEffect("stars") && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[inherit] z-5">
            {[
              { t: "10%", l: "20%", d: "0.2s" },
              { t: "80%", l: "10%", d: "0.8s" },
              { t: "40%", l: "85%", d: "1.4s" },
              { t: "15%", l: "70%", d: "2.1s" },
              { t: "85%", l: "75%", d: "0.5s" },
              { t: "50%", l: "5%", d: "1.1s" },
            ].map((s, i) => (
              <span
                key={i}
                className="absolute text-yellow-300 animate-star-fade size-1.5 flex items-center justify-center leading-none"
                style={{
                  top: s.t,
                  left: s.l,
                  animationDelay: s.d,
                  fontSize: "8px",
                }}
              >
                ✦
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
