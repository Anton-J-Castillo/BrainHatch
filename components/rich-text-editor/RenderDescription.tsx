"use client";

import { useMemo } from "react";
import { type JSONContent } from "@tiptap/react";
import { generateHTML } from "@tiptap/html";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import parse from 'html-react-parser'

export function RenderDescription({json}: {json: JSONContent}) {
    const output = useMemo(() => {
        return generateHTML(json, [
            StarterKit,
            TextAlign.configure({
                types: ['heading', "paragraph"],
            }),
        ]);
    }, [json]);

    return (
        <div className="prose prose-sm sm:prose lg:prose-lg xl:prose-xl dark:prose-invert prose-li:marker:text-primary w-full! max-w-none! wrap-break-word">
            {parse(output)}
        </div>
    );
}