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
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

const SUBJECT_OPTIONS = [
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

export function TutorFilter({ basePath = "/tutoring" }: { basePath?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const subjectsParam = searchParams.get("subject");
  const queryParam = searchParams.get("query") || "";

  const [subject, setSubject] = useState(subjectsParam || "All Subjects");
  const [searchQuery, setSearchQuery] = useState(queryParam);

  const updateParams = useCallback(
    (newParams: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(newParams).forEach(([key, value]) => {
        if (value === null) {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      });
      router.push(`${basePath}?${params.toString()}`);
    },
    [router, searchParams, basePath]
  );

  // Debounce Search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery !== queryParam) {
        updateParams({ query: searchQuery || null });
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, updateParams, queryParam]);

  const handleSubjectChange = (value: string) => {
    setSubject(value);
    updateParams({ subject: value === "All Subjects" ? null : value });
  };

  const handleClear = () => {
    setSubject("All Subjects");
    setSearchQuery("");
    router.push(basePath);
  };

  return (
    <div className="flex flex-col gap-6 mb-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        {/* Search */}
        <div className="md:col-span-2 space-y-2">
          <Label>Search Tutors</Label>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by name or subject..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Subject Filter */}
        <div className="space-y-2">
          <Label htmlFor="subject">Filter by Subject</Label>
          <Select value={subject} onValueChange={handleSubjectChange}>
            <SelectTrigger id="subject">
              <SelectValue placeholder="Select a subject" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All Subjects">All Subjects</SelectItem>
              {SUBJECT_OPTIONS.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {(subjectsParam || queryParam) && (
        <Button variant="ghost" onClick={handleClear} className="self-start">
          Clear Filters
        </Button>
      )}
    </div>
  );
}
