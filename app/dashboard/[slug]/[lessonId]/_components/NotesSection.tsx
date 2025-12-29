"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, Plus, Trash2 } from "lucide-react";
import { saveNote, deleteNote } from "../notes-actions";
import { toast } from "sonner";

interface Note {
  id: string;
  content: string;
  timestamp: number | null;
  createdAt: Date;
}

interface NotesSectionProps {
  lessonId: string;
  initialNotes: Note[];
  currentTime: number;
  onSeek: (time: number) => void;
}

export function NotesSection({
  lessonId,
  initialNotes,
  currentTime,
  onSeek,
}: NotesSectionProps) {
  const [newNote, setNewNote] = useState("");
  const [pending, startTransition] = useTransition();

  const handleSaveNote = () => {
    if (!newNote.trim()) return;

    startTransition(async () => {
      const timestamp = Math.floor(currentTime);
      const res = await saveNote(lessonId, newNote, timestamp);

      if (res.status === "success") {
        toast.success("Note saved");
        setNewNote("");
        // Optimistically add note (though server action revalidates)
        // For simplicity let's rely on server revalidation or local state if needed
        // Since we revalidatePath, we'll get new data via props eventually
      } else {
        toast.error(res.message);
      }
    });
  };

  const handleDeleteNote = (id: string) => {
    startTransition(async () => {
      const res = await deleteNote(id);
      if (res.status === "success") {
        toast.success("Note deleted");
      } else {
        toast.error(res.message);
      }
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Plus className="size-5" />
            Add Note
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="What are your thoughts?"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            className="min-h-[100px] resize-none"
          />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="size-4" />
              <span>Capture at {formatTime(currentTime)}</span>
            </div>
            <Button disabled={pending} onClick={handleSaveNote}>
              Save Note
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {initialNotes.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground italic">
            No notes yet. Start writing!
          </div>
        ) : (
          initialNotes.map((note) => (
            <Card key={note.id}>
              <CardContent className="pt-6">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1 space-y-2">
                    {note.timestamp !== null && (
                      <button
                        onClick={() => onSeek(note.timestamp!)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline bg-primary/5 px-2 py-1 rounded"
                      >
                        <Clock className="size-3" />
                        {formatTime(note.timestamp)}
                      </button>
                    )}
                    <p className="text-sm whitespace-pre-wrap">
                      {note.content}
                    </p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                      {new Date(note.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => handleDeleteNote(note.id)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return [h > 0 ? h : null, m, s]
    .filter((v) => v !== null)
    .map((v) => v!.toString().padStart(2, "0"))
    .join(":");
}
