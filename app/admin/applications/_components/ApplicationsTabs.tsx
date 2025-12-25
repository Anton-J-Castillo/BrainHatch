"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

export function ApplicationsTabs({
  creatorCount,
  tutorCount,
  creatorContent,
  tutorContent,
}: {
  creatorCount: number;
  tutorCount: number;
  creatorContent: React.ReactNode;
  tutorContent: React.ReactNode;
}) {
  return (
    <Tabs defaultValue="tutors" className="w-full">
      <TabsList className="gap-4">
        <TabsTrigger value="tutors" className="min-w-[150px]">
          Tutors
          {tutorCount > 0 && (
            <Badge
              variant="secondary"
              className="ml-2 h-5 px-1.5 min-w-[20px] justify-center"
            >
              {tutorCount}
            </Badge>
          )}
        </TabsTrigger>
        <TabsTrigger value="creators" className="min-w-[150px]">
          Creators
          {creatorCount > 0 && (
            <Badge
              variant="secondary"
              className="ml-2 h-5 px-1.5 min-w-[20px] justify-center"
            >
              {creatorCount}
            </Badge>
          )}
        </TabsTrigger>
      </TabsList>
      <div className="mt-6">
        <TabsContent value="tutors">{tutorContent}</TabsContent>
        <TabsContent value="creators">{creatorContent}</TabsContent>
      </div>
    </Tabs>
  );
}
