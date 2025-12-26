"use client";

import { useState } from "react";
import { type Editor } from "@tiptap/react";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { ImageIcon } from "lucide-react";

interface ImageButtonProps {
  editor: Editor | null;
}

export function ImageButton({ editor }: ImageButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [width, setWidth] = useState("600");
  const [height, setHeight] = useState("");

  if (!editor) return null;

  const handleSubmit = () => {
    if (!url) return;

    editor
      .chain()
      .focus()
      .setImage({
        src: url,
        width: width ? parseInt(width, 10) : undefined,
        height: height ? parseInt(height, 10) : undefined,
      })
      .run();

    setUrl("");
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="ghost" type="button" className="h-8 w-8 p-0">
          <ImageIcon className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Insert Image from URL</DialogTitle>
          <DialogDescription className="sr-only">
            Enter the URL of an image to insert it into the editor.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6 pt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="image-width">Width (px or %)</Label>
              <Input
                id="image-width"
                placeholder="600"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="image-height">Height (px or %)</Label>
              <Input
                id="image-height"
                placeholder="Auto"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="image-url">Image URL</Label>
            <Input
              id="image-url"
              type="url"
              placeholder="https://example.com/image.jpg"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
            />
            <p className="text-xs text-muted-foreground">
              Paste a link to an image (JPEG, PNG, GIF, WebP, etc.)
            </p>
          </div>
        </div>
        <DialogFooter className="mt-4">
          <Button
            onClick={handleSubmit}
            disabled={!url}
            className="w-full sm:w-auto"
          >
            Insert Image
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
