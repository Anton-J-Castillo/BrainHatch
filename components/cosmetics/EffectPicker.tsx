"use client";

import * as React from "react";
import {
  Check,
  Search,
  ChevronDown,
  Sparkles,
  LayoutGrid,
  Zap,
  Move,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type EffectCategory =
  | "Base Style"
  | "Atmosphere"
  | "Decorations"
  | "Motion";

export interface BadgeEffect {
  id: string;
  name: string;
  description: string;
  category: EffectCategory;
  exclusive?: boolean; // If true, only one from this category can be active
}

export const badgeEffects: BadgeEffect[] = [
  {
    id: "none",
    name: "None",
    description: "No special effect",
    category: "Base Style",
    exclusive: true,
  },
  /* Base Styles (Exclusive) */
  {
    id: "rgb",
    name: "RGB",
    description: "Rainbow color cycle",
    category: "Base Style",
    exclusive: true,
  },
  {
    id: "stripe",
    name: "Stripe",
    description: "Moving diagonal stripes",
    category: "Base Style",
    exclusive: true,
  },
  {
    id: "glow",
    name: "Glow",
    description: "Soft outer luminescence",
    category: "Base Style",
    exclusive: true,
  },
  {
    id: "shadow",
    name: "Shadow",
    description: "Enhanced container depth",
    category: "Base Style",
    exclusive: true,
  },
  {
    id: "pixelated",
    name: "Pixelated",
    description: "Retro 8-bit dithered look",
    category: "Base Style",
    exclusive: true,
  },
  {
    id: "glitch",
    name: "Glitch",
    description: "Jittery RGB split effect",
    category: "Base Style",
    exclusive: true,
  },
  {
    id: "holographic",
    name: "Holographic",
    description: "Shifting iridescent gradient",
    category: "Base Style",
    exclusive: true,
  },
  /* Elemental (Atmosphere - Exclusive) */
  {
    id: "fire",
    name: "Fire",
    description: "Flickering orange glow",
    category: "Atmosphere",
    exclusive: true,
  },
  {
    id: "water",
    name: "Water",
    description: "Calm floating blue aura",
    category: "Atmosphere",
    exclusive: true,
  },
  {
    id: "ice",
    name: "Ice",
    description: "Frosty crystalline border",
    category: "Atmosphere",
    exclusive: true,
  },
  {
    id: "lightning",
    name: "Lightning",
    description: "Sharp energetic flashes",
    category: "Atmosphere",
    exclusive: true,
  },
  /* Decorations (Combinable) */
  {
    id: "crowned",
    name: "Crowned",
    description: "Floating golden crown",
    category: "Decorations",
  },
  {
    id: "stars",
    name: "Stars",
    description: "Spinning/fading star field",
    category: "Decorations",
  },
  /* Motion (Combinable) */
  {
    id: "pulse",
    name: "Pulse",
    description: "Slow breathing scale",
    category: "Motion",
  },
  {
    id: "enlarge",
    name: "Enlarge",
    description: "Smooth scaling animation",
    category: "Motion",
  },
];

interface EffectPickerProps {
  value: string | string[];
  onChange: (value: string[]) => void;
}

export function EffectPicker({ value, onChange }: EffectPickerProps) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");

  const selectedIds = Array.isArray(value) ? value : value ? [value] : [];

  const toggleEffect = (effect: BadgeEffect) => {
    let newSelection = [...selectedIds];

    if (newSelection.includes(effect.id)) {
      newSelection = newSelection.filter((id) => id !== effect.id);
    } else {
      // If none is selected, clear everything else
      if (effect.id === "none") {
        newSelection = ["none"];
      } else {
        // Remove 'none' if we select something else
        newSelection = newSelection.filter((id) => id !== "none");

        // Handle exclusivity (only one per category if exclusive: true)
        if (effect.exclusive) {
          const categoryEffects = badgeEffects
            .filter((e) => e.category === effect.category)
            .map((e) => e.id);
          newSelection = newSelection.filter(
            (id) => !categoryEffects.includes(id)
          );
        }
        newSelection.push(effect.id);
      }
    }

    if (newSelection.length === 0) newSelection = ["none"];
    onChange(newSelection);
  };

  const filteredEffects = badgeEffects.filter(
    (effect) =>
      effect.name.toLowerCase().includes(search.toLowerCase()) ||
      effect.description.toLowerCase().includes(search.toLowerCase())
  );

  const categories: EffectCategory[] = [
    "Base Style",
    "Atmosphere",
    "Decorations",
    "Motion",
  ];

  return (
    <div className="relative w-full">
      <Button
        type="button"
        variant="outline"
        className="w-full justify-between gap-2 h-auto py-2.5 min-h-[44px]"
        onClick={() => setOpen(!open)}
      >
        <div className="flex flex-wrap gap-1.5 items-center truncate">
          <Sparkles
            className={cn(
              "size-3.5 shrink-0",
              selectedIds.some((id) => id !== "none") && "text-primary"
            )}
          />
          {selectedIds.length === 0 ||
          (selectedIds.length === 1 && selectedIds[0] === "none") ? (
            <span className="text-xs text-muted-foreground">Normal Badge</span>
          ) : (
            selectedIds
              .filter((id) => id !== "none")
              .map((id) => (
                <span
                  key={id}
                  className="bg-primary/10 text-primary text-[10px] font-black px-1.5 py-0.5 rounded-sm border border-primary/20 uppercase tracking-tighter"
                >
                  {badgeEffects.find((e) => e.id === id)?.name}
                </span>
              ))
          )}
        </div>
        <ChevronDown className="size-4 opacity-50 shrink-0" />
      </Button>

      {open && (
        <div className="absolute top-full left-0 w-full mt-1 bg-popover text-popover-foreground border rounded-xl shadow-2xl z-100 max-h-[400px] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div className="p-3 border-b sticky top-0 bg-popover z-20 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                Effect System
              </span>
              <button
                onClick={() => {
                  onChange(["none"]);
                  setSearch("");
                }}
                className="text-[10px] font-black uppercase text-primary hover:underline"
              >
                Reset All
              </button>
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
              <Input
                placeholder="Search premium effects..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-9 text-xs rounded-lg bg-muted/50 border-none focus-visible:ring-1 focus-visible:ring-primary/30"
                autoFocus
              />
            </div>
          </div>

          <div className="overflow-y-auto custom-scrollbar p-2 space-y-4">
            {categories.map((cat) => {
              const catEffects = filteredEffects.filter(
                (e) => e.category === cat
              );
              if (catEffects.length === 0) return null;

              return (
                <div key={cat} className="space-y-1.5">
                  <div className="flex items-center gap-2 px-2 py-1">
                    {cat === "Base Style" && (
                      <LayoutGrid className="size-3 text-muted-foreground/60" />
                    )}
                    {cat === "Atmosphere" && (
                      <Zap className="size-3 text-muted-foreground/60" />
                    )}
                    {cat === "Decorations" && (
                      <Sparkles className="size-3 text-muted-foreground/60" />
                    )}
                    {cat === "Motion" && (
                      <Move className="size-3 text-muted-foreground/60" />
                    )}
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                      {cat}
                    </h4>
                    {catEffects[0].exclusive && (
                      <span className="text-[8px] bg-muted px-1 rounded uppercase font-bold text-muted-foreground/40">
                        Exclusive
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-1">
                    {catEffects.map((effect) => (
                      <button
                        key={effect.id}
                        type="button"
                        className={cn(
                          "flex flex-col items-start w-full px-3 py-2 text-sm rounded-lg hover:bg-muted/50 transition-all border border-transparent",
                          selectedIds.includes(effect.id) &&
                            "bg-primary/10 border-primary/20"
                        )}
                        onClick={() => toggleEffect(effect)}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span
                            className={cn(
                              "font-bold text-xs truncate",
                              selectedIds.includes(effect.id) && "text-primary"
                            )}
                          >
                            {effect.name}
                          </span>
                          {selectedIds.includes(effect.id) && (
                            <div className="size-3.5 bg-primary rounded-full flex items-center justify-center">
                              <Check className="size-2 text-primary-foreground stroke-[4px]" />
                            </div>
                          )}
                        </div>
                        <span className="text-[9px] text-muted-foreground/70 line-clamp-1 italic text-left">
                          {effect.description}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
            {filteredEffects.length === 0 && (
              <div className="py-10 text-center">
                <span className="text-xs text-muted-foreground">
                  No matching effects found
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
