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
  DialogDescription,
} from "../ui/dialog";
import { Paperclip } from "lucide-react";
import { Uploader } from "../file-uploader/Uploader";
import { env } from "@/lib/env";
import { Label } from "../ui/label";
import { Input } from "../ui/input";

interface AttachFileButtonProps {
  editor: Editor | null;
}

export function AttachFileButton({ editor }: AttachFileButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [width, setWidth] = useState<string>("600");
  const [height, setHeight] = useState<string>("");

  if (!editor) return null;

  const handleUploadSuccess = (key: string) => {
    console.log("Upload successful, received key:", key);
    if (!key) {
      console.error("Upload key is empty!");
      return;
    }

    const bucketName = env.NEXT_PUBLIC_S3_BUCKET_NAME_IMAGES;
    const url = `https://${bucketName}.fly.storage.tigris.dev/${key}`;

    console.log("Constructed image URL:", url);

    editor
      .chain()
      .focus()
      .setImage({
        src: url,
        width: width ? parseInt(width) : undefined,
        height: height ? parseInt(height) : undefined,
      })
      .run();

    console.log("setImage command executed on editor");
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="ghost" type="button" className="h-8 w-8 p-0">
          <Paperclip className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Upload and Attach Image</DialogTitle>
          <DialogDescription className="sr-only">
            Upload an image file from your computer to insert it into the
            editor.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="upload-width">Width (px)</Label>
              <Input
                id="upload-width"
                type="number"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                placeholder="600"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="upload-height">Height (px)</Label>
              <Input
                id="upload-height"
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="Auto"
              />
            </div>
          </div>
          <Uploader fileTypeAccepted="image" onChange={handleUploadSuccess} />
          <p className="text-xs text-muted-foreground text-center">
            Drag and drop an image to insert it directly into your text.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
