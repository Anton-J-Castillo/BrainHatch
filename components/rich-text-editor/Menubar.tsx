"use client";

import { type Editor } from "@tiptap/react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";
import { Toggle } from "../ui/toggle";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  ListIcon,
  ListOrdered,
  Redo,
  Strikethrough,
  Undo,
} from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { ImageButton } from "./ImageButton";
import { AttachFileButton } from "./AttachFileButton";
import { LinkButton } from "./LinkButton";
import { YoutubeButton } from "./YoutubeButton";
import { ColorPicker } from "./ColorPicker";

interface MenubarProps {
  editor: Editor | null;
}

export function Menubar({ editor }: MenubarProps) {
  const [, forceUpdate] = useState({});

  useEffect(() => {
    if (!editor) return;
    const handleUpdate = () => forceUpdate({});
    editor.on("update", handleUpdate);
    editor.on("selectionUpdate", handleUpdate);
    editor.on("transaction", handleUpdate);
    return () => {
      editor.off("update", handleUpdate);
      editor.off("selectionUpdate", handleUpdate);
      editor.off("transaction", handleUpdate);
    };
  }, [editor]);

  if (!editor) return null;

  const fontSizes = ["12px", "14px", "16px", "18px", "24px", "32px", "48px"];

  return (
    <div className="p-2 bg-card flex flex-wrap gap-1 items-center">
      <TooltipProvider>
        {/* Bold / Italic / Strike */}
        <div className="flex flex-wrap gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                size="sm"
                pressed={editor.isActive("bold")}
                onPressedChange={() =>
                  editor.chain().focus().toggleBold().run()
                }
                className={cn(
                  editor.isActive("bold") && "bg-muted text-muted-foreground"
                )}
              >
                <Bold />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent className="bg-orange-400 text-white font-bold">
              Bold
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                size="sm"
                pressed={editor.isActive("italic")}
                onPressedChange={() =>
                  editor.chain().focus().toggleItalic().run()
                }
                className={cn(
                  editor.isActive("italic") && "bg-muted text-muted-foreground"
                )}
              >
                <Italic />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent className="bg-orange-400 text-white font-bold">
              Italic
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                size="sm"
                pressed={editor.isActive("strike")}
                onPressedChange={() =>
                  editor.chain().focus().toggleStrike().run()
                }
                className={cn(
                  editor.isActive("strike") && "bg-muted text-muted-foreground"
                )}
              >
                <Strikethrough />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent className="bg-orange-400 text-white font-bold">
              Strike
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Headings */}
        <div className="flex flex-wrap gap-1">
          {([1, 2, 3] as const).map((level) => {
            const icons = [Heading1, Heading2, Heading3];
            const Icon = icons[level - 1];
            return (
              <Tooltip key={level}>
                <TooltipTrigger asChild>
                  <Toggle
                    size="sm"
                    pressed={editor.isActive("heading", { level })}
                    onPressedChange={() =>
                      editor.chain().focus().toggleHeading({ level }).run()
                    }
                    className={cn(
                      editor.isActive("heading", { level }) &&
                        "bg-muted text-muted-foreground"
                    )}
                  >
                    <Icon />
                  </Toggle>
                </TooltipTrigger>
                <TooltipContent className="bg-orange-400 text-white font-bold">
                  Heading {level}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>

        {/* Lists */}
        <div className="flex flex-wrap gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                size="sm"
                pressed={editor.isActive("bulletList")}
                onPressedChange={() =>
                  editor.chain().focus().toggleBulletList().run()
                }
                className={cn(
                  editor.isActive("bulletList") &&
                    "bg-muted text-muted-foreground"
                )}
              >
                <ListIcon />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent className="bg-orange-400 text-white font-bold">
              Bullet List
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                size="sm"
                pressed={editor.isActive("orderedList")}
                onPressedChange={() =>
                  editor.chain().focus().toggleOrderedList().run()
                }
                className={cn(
                  editor.isActive("orderedList") &&
                    "bg-muted text-muted-foreground"
                )}
              >
                <ListOrdered />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent className="bg-orange-400 text-white font-bold">
              Ordered List
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Font Size Dropdown */}
        <div className="flex items-center gap-1">
          <select
            className="border rounded px-2 py-1 text-sm"
            onChange={(e) =>
              editor.chain().focus().setFontSize(e.target.value).run()
            }
            value={editor.getAttributes("textStyle").fontSize || ""}
          >
            <option value="" disabled>
              Font Size
            </option>
            {fontSizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>

          <Tooltip>
            <TooltipTrigger asChild>
              <div>
                <ColorPicker editor={editor} />
              </div>
            </TooltipTrigger>
            <TooltipContent className="bg-orange-400 text-white font-bold">
              Text Color
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Text Align */}
        <div className="flex flex-wrap gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                size="sm"
                pressed={editor.isActive({ textAlign: "left" })}
                onPressedChange={() =>
                  editor.chain().focus().setTextAlign("left").run()
                }
                className={cn(
                  editor.isActive({ textAlign: "left" }) &&
                    "bg-muted text-muted-foreground"
                )}
              >
                <AlignLeft />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent className="bg-orange-400 text-white font-bold">
              Align Left
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                size="sm"
                pressed={editor.isActive({ textAlign: "center" })}
                onPressedChange={() =>
                  editor.chain().focus().setTextAlign("center").run()
                }
                className={cn(
                  editor.isActive({ textAlign: "center" }) &&
                    "bg-muted text-muted-foreground"
                )}
              >
                <AlignCenter />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent className="bg-orange-400 text-white font-bold">
              Align Center
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                size="sm"
                pressed={editor.isActive({ textAlign: "right" })}
                onPressedChange={() =>
                  editor.chain().focus().setTextAlign("right").run()
                }
                className={cn(
                  editor.isActive({ textAlign: "right" }) &&
                    "bg-muted text-muted-foreground"
                )}
              >
                <AlignRight />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent className="bg-orange-400 text-white font-bold">
              Align Right
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Media Buttons */}
        <div className="flex flex-wrap gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <div>
                <ImageButton editor={editor} />
              </div>
            </TooltipTrigger>
            <TooltipContent className="bg-orange-400 text-white font-bold">
              Image URL
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <div>
                <AttachFileButton editor={editor} />
              </div>
            </TooltipTrigger>
            <TooltipContent className="bg-orange-400 text-white font-bold">
              Attach File
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <div>
                <LinkButton editor={editor} />
              </div>
            </TooltipTrigger>
            <TooltipContent className="bg-orange-400 text-white font-bold">
              Insert Link
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <div>
                <YoutubeButton editor={editor} />
              </div>
            </TooltipTrigger>
            <TooltipContent className="bg-orange-400 text-white font-bold">
              Embed YouTube
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Undo / Redo */}
        <div className="flex flex-wrap gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="sm"
                variant="ghost"
                type="button"
                onClick={() => editor.chain().focus().undo().run()}
                disabled={!editor.can().undo()}
              >
                <Undo />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="bg-orange-400 text-white font-bold">
              Undo
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="sm"
                variant="ghost"
                type="button"
                onClick={() => editor.chain().focus().redo().run()}
                disabled={!editor.can().redo()}
              >
                <Redo />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="bg-orange-400 text-white font-bold">
              Redo
            </TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    </div>
  );
}
