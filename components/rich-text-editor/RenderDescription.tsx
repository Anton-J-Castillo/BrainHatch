"use client";

import { useMemo } from "react";
import { generateHTML } from "@tiptap/html";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import Link from "@tiptap/extension-link";
import { AlignableYoutube } from "@/lib/extensions/AlignableYoutube";
import { FontSize } from "@/lib/extensions/FontSize";
import { ResizableImage } from "@/lib/extensions/ResizableImage";
import parse from "html-react-parser";

interface RenderDescriptionProps {
  json: any;
}

export function RenderDescription({ json }: RenderDescriptionProps) {
  const output = useMemo(() => {
    return generateHTML(json, [
      StarterKit,
      TextAlign.configure({
        types: ["heading", "paragraph", "resizableImage", "youtube"],
      }),
      TextStyle,
      FontSize,
      ResizableImage,
      Link.configure({
        openOnClick: true,
        HTMLAttributes: {
          class: "text-primary underline cursor-pointer",
        },
      }),
      AlignableYoutube.configure({
        controls: true,
        nocookie: true,
      }),
    ]);
  }, [json]);

  return (
    <div className="prose prose-sm sm:prose lg:prose-lg xl:prose-xl dark:prose-invert prose-li:marker:text-primary w-full! max-w-none! wrap-break-word">
      {parse(output)}
    </div>
  );
}
