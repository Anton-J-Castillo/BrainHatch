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

interface AttachFileButtonProps {
  editor: Editor | null;
}

export function AttachFileButton({ editor }: AttachFileButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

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
        width: 600, // Default width for uploaded images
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
