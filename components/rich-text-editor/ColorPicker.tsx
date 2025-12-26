"use client";

import { type Editor } from "@tiptap/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import { Baseline } from "lucide-react";
import { cn } from "@/lib/utils";

interface ColorPickerProps {
  editor: Editor | null;
}

const colors = [
  { name: "Default", value: "inherit" },
  { name: "Black", value: "#000000" },
  { name: "Gray", value: "#6b7280" },
  { name: "White", value: "#ffffff" },
  { name: "Blue", value: "#3b82f6" },
  { name: "Sky", value: "#0ea5e9" },
  { name: "Red", value: "#ef4444" },
  { name: "Green", value: "#22c55e" },
  { name: "Yellow", value: "#eab308" },
  { name: "Orange", value: "#f97316" },
  { name: "Purple", value: "#a855f7" },
  { name: "Pink", value: "#ec4899" },
];

export function ColorPicker({ editor }: ColorPickerProps) {
  if (!editor) return null;

  const currentColor = editor.getAttributes("textStyle").color || "inherit";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0" type="button">
          <div className="flex flex-col items-center">
            <Baseline className="h-4 w-4" />
            <div
              className="h-1 w-4 mt-0.5 rounded-full"
              style={{
                backgroundColor:
                  currentColor === "inherit" ? "transparent" : currentColor,
                border:
                  currentColor === "inherit"
                    ? "1px solid currentColor"
                    : "none",
              }}
            />
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="p-2 grid grid-cols-4 gap-1 min-w-[120px]"
      >
        {colors.map((color) => (
          <DropdownMenuItem
            key={color.value}
            className="p-0 h-8 w-8 flex items-center justify-center cursor-pointer focus:bg-transparent"
            onClick={() => {
              if (color.value === "inherit") {
                editor.chain().focus().unsetColor().run();
              } else {
                editor.chain().focus().setColor(color.value).run();
              }
            }}
          >
            <div
              className={cn(
                "h-6 w-6 rounded-full border border-muted transition-transform hover:scale-110",
                currentColor === color.value &&
                  "ring-2 ring-primary ring-offset-1"
              )}
              style={{
                backgroundColor:
                  color.value === "inherit" ? "transparent" : color.value,
              }}
              title={color.name}
            />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
