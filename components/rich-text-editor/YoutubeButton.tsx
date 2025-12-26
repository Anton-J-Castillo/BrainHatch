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
} from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Youtube } from "lucide-react";

interface YoutubeButtonProps {
  editor: Editor | null;
}

export function YoutubeButton({ editor }: YoutubeButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [width, setWidth] = useState("640");
  const [height, setHeight] = useState("360");

  if (!editor) return null;

  const extractYoutubeId = (url: string): string | null => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/,
      /youtube\.com\/embed\/([^&\n?#]+)/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }

    return null;
  };

  const handleSubmit = () => {
    if (!url) return;

    const videoId = extractYoutubeId(url);

    if (!videoId) {
      alert("Invalid YouTube URL. Please enter a valid YouTube video URL.");
      return;
    }

    editor
      .chain()
      .focus()
      .setYoutubeVideo({
        src: `https://www.youtube.com/watch?v=${videoId}`,
        width: width ? parseInt(width) : 640,
        height: height ? parseInt(height) : 360,
      })
      .run();

    setUrl("");
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="ghost" type="button" className="h-8 w-8 p-0">
          <Youtube className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Embed YouTube Video</DialogTitle>
        </DialogHeader>
        <div className="space-y-6 pt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="youtube-width">Width (px)</Label>
              <Input
                id="youtube-width"
                type="number"
                placeholder="640"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="youtube-height">Height (px)</Label>
              <Input
                id="youtube-height"
                type="number"
                placeholder="360"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="youtube-url">YouTube URL</Label>
            <Input
              id="youtube-url"
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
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
              Supports standard watch URLs and short links.
            </p>
          </div>
        </div>
        <DialogFooter className="mt-4">
          <Button
            onClick={handleSubmit}
            disabled={!url}
            className="w-full sm:w-auto"
          >
            Embed Video
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
