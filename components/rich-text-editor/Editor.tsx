"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import { AlignableYoutube } from "@/lib/extensions/AlignableYoutube";
import { Color } from "@tiptap/extension-color";
import { Menubar } from "./Menubar";
import { FontSize } from "@/lib/extensions/FontSize";
import { ResizableImage } from "@/lib/extensions/ResizableImage";

interface RichTextEditorProps {
  field: any; // you can replace `any` with your proper type if you have one
}

export function RichTextEditor({ field }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      TextAlign.configure({
        types: ["heading", "paragraph", "image", "youtube"],
      }),
      TextStyle, // <--- Important for FontSize and Color
      Color,
      FontSize,
      ResizableImage,
      /* 
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class:
            "text-blue-600 underline underline-offset-4 cursor-pointer hover:text-blue-700 transition-colors",
        },
      }), 
      */
      AlignableYoutube.configure({
        controls: true,
        nocookie: true,
      }),
    ],
    immediatelyRender: false, // Fix SSR hydration issues
    editorProps: {
      attributes: {
        class:
          "min-h-[300px] p-4 focus:outline-none prose prose-sm sm:prose lg:prose-lg xl:prose-xl dark:prose-invert !w-full !max-w-none break-words",
        style: "word-wrap: break-word; overflow-wrap: break-word;",
      },
    },
    onUpdate: ({ editor }) => {
      const content = JSON.stringify(editor.getJSON());
      field.onChange(content);
    },
    content: field.value ? JSON.parse(field.value) : "<p>Hello World</p>",
  });

  // Passive save timer (optional enhancement, but user asked for "every few seconds passively as well")
  // Actually, since this is part of a form, the parent LessonForm will handle the actual "save" call.
  // We just need to make sure field.onChange is called.
  // TipTap's onUpdate is already pretty good, but for "after u stop typing for a few seconds",
  // we might want to signal the parent form to save.

  return (
    <div className="w-full border border-input rounded-lg overflow-hidden dark:bg-input/30 flex flex-col h-[600px]">
      <div className="shrink-0 border-b border-input">
        <Menubar editor={editor} />
      </div>
      <div className="flex-1 overflow-y-auto min-h-0 bg-background/50">
        <EditorContent editor={editor} className="h-full" />
      </div>
    </div>
  );
}
