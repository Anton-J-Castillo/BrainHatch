/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import {EditorContent, useEditor} from '@tiptap/react';
import StarterKit from "@tiptap/starter-kit";
import { Menubar } from './Menubar';
import TextAlign from '@tiptap/extension-text-align'

export function RichTextEditor({ field }: { field: any }) {
    const editor = useEditor({
        extensions: [
            StarterKit,
            TextAlign.configure({
                types: ['heading', "paragraph"],
            }),
        ],
        
        immediatelyRender: false, // Add this to fix SSR hydration issues

        editorProps: {
            attributes: {
                class: 'min-h-[300px] p-4 focus:outline-none prose prose-sm sm:prose lg:prose-lg xl:prose-xl dark:prose-invert !w-full !max-w-none break-words',
                style: 'word-wrap: break-word; overflow-wrap: break-word;',
            },
        },

        onUpdate: ({editor}) => {
            field.onChange(JSON.stringify(editor.getJSON()));
        },

        content: field.value ? JSON.parse(field.value) : '<p>Hello World</p>'
    });

    return (
        <div className='w-full border border-input rounded-lg overflow-hidden dark:bg-input/30'>
            <Menubar editor={editor} />
            <div className="overflow-x-auto">
                <EditorContent editor={editor} />
            </div>
        </div>
    )
}
