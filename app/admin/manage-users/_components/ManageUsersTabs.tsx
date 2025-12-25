"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function ManageUsersTabs({
  tutorCount,
  creatorCount,
  tutorContent,
  creatorContent,
}: {
  tutorCount: number;
  creatorCount: number;
  tutorContent: React.ReactNode;
  creatorContent: React.ReactNode;
}) {
  return (
    <Tabs defaultValue="tutors" className="w-full">
      <TabsList className="gap-4">
        <TabsTrigger value="tutors" className="min-w-[150px]">
          Tutors ({tutorCount})
        </TabsTrigger>
        <TabsTrigger value="creators" className="min-w-[150px]">
          Creators ({creatorCount})
        </TabsTrigger>
      </TabsList>
      <div className="mt-6">
        <TabsContent value="tutors">{tutorContent}</TabsContent>
        <TabsContent value="creators">{creatorContent}</TabsContent>
      </div>
    </Tabs>
  );
}
