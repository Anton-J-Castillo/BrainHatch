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
  const [manualTime, setManualTime] = useState(formatTime(currentTime));
  const [isEditingTime, setIsEditingTime] = useState(false);

  // Sync with currentTime if not manually editing and currentTime is not 0
  if (
    !isEditingTime &&
    formatTime(currentTime) !== manualTime &&
    currentTime > 0
  ) {
    setManualTime(formatTime(currentTime));
  }

  const handleSaveNote = () => {
    if (!newNote.trim()) return;

    startTransition(async () => {
      // Parse manualTime (HH:MM:SS, MM:SS, or SS)
      const parts = manualTime.split(":").map(Number);
      let seconds = 0;
      if (parts.length === 3) {
        seconds = parts[0] * 3600 + parts[1] * 60 + parts[2];
      } else if (parts.length === 2) {
        seconds = (parts[0] || 0) * 60 + (parts[1] || 0);
      } else {
        seconds = parts[0] || 0;
      }

      const res = await saveNote(
        lessonId,
        newNote,
        isNaN(seconds) ? 0 : seconds
      );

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
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Clock className="size-4 text-muted-foreground" />
              <div className="flex items-center gap-1.5">
                <span className="text-sm text-muted-foreground font-medium">
                  At
                </span>
                <input
                  type="text"
                  value={manualTime}
                  onChange={(e) => {
                    setManualTime(e.target.value);
                    setIsEditingTime(true);
                  }}
                  onBlur={() => setIsEditingTime(false)}
                  className="w-24 px-2 py-1 text-sm bg-muted rounded border border-transparent focus:border-primary/30 focus:outline-none transition-colors font-mono"
                  placeholder="00:00"
                />
              </div>
            </div>
            <Button
              disabled={pending}
              onClick={handleSaveNote}
              className="w-full sm:w-auto shadow-sm"
            >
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
  if (isNaN(seconds) || seconds < 0) return "00:00";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);

  if (h > 0) {
    return `${h}:${m.toString().padStart(2, "0")}:${s
      .toString()
      .padStart(2, "0")}`;
  }
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}
