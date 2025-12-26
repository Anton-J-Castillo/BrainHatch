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

interface AttachFileButtonProps {
  editor: Editor | null;
}

export function AttachFileButton({ editor }: AttachFileButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (!editor) return null;

  const handleUploadSuccess = (key: string) => {
    if (!key) return;

    // We use a small hack here: useConstructUrl is a hook,
    // but we are in a callback. However, since the URL construction
    // logic is just string concatenation with env vars,
    // and we want the final URL for Tiptap.

    // Actually, it's better to construct it directly using the same logic
    // or use a utility if available.
    // Based on Uploader.tsx: fileUrl = useConstructUrl(value || '')
    // and useConstructUrl usually returns:
    // `https://${env.NEXT_PUBLIC_S3_BUCKET_NAME_IMAGES}.fly.storage.tigris.dev/${key}`

    const url = `https://brainhatch-images.fly.storage.tigris.dev/${key}`;

    editor
      .chain()
      .focus()
      .setImage({
        src: url,
        width: 600, // Default width for uploaded images
      })
      .run();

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
        <div className="py-4">
          <Uploader fileTypeAccepted="image" onChange={handleUploadSuccess} />
          <p className="text-xs text-muted-foreground mt-2 text-center">
            Drag and drop an image to insert it directly into your text.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
