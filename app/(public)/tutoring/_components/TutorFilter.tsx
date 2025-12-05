"use client";

import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";

const SUBJECT_OPTIONS = [
  "All Subjects",
  "Math",
  "Science",
  "English",
  "History",
  "Computer Science",
  "Physics",
  "Chemistry",
  "Biology",
  "Spanish",
  "French",
  "Music",
  "Art",
];

export function TutorFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const subject = useMemo(
    () => searchParams.get("subject") || "All Subjects",
    [searchParams]
  );

  const handleSubjectChange = (value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value && value !== "All Subjects") {
      params.set("subject", value);
    } else {
      params.delete("subject");
    }
    router.push(`/tutoring?${params.toString()}`);
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 items-end mb-6">
      <div className="grid w-full max-w-sm items-center gap-1.5">
        <Label htmlFor="subject">Filter by Subject</Label>
        <Select value={subject} onValueChange={handleSubjectChange}>
          <SelectTrigger id="subject">
            <SelectValue placeholder="Select a subject" />
          </SelectTrigger>
          <SelectContent>
            {SUBJECT_OPTIONS.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {searchParams.get("subject") && (
        <Button
          variant="ghost"
          onClick={() => {
            router.push("/tutoring");
          }}
        >
          Clear Filter
        </Button>
      )}
    </div>
  );
}
