"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserSearch } from "./UserSearch";
import { GivePetForm } from "./GivePetForm";

type RoleTab = "creator" | "tutor";

export function UserManagement() {
  const [activeTab, setActiveTab] = useState<RoleTab>("creator");

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as RoleTab)}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="creator">Creators</TabsTrigger>
          <TabsTrigger value="tutor">Tutors</TabsTrigger>
        </TabsList>

        <TabsContent value="creator" className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Search for users and verify them to allow course creation.
          </p>
          <UserSearch roleType="creator" />
        </TabsContent>

        <TabsContent value="tutor" className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Search for users and assign them tutor role.
          </p>
          <UserSearch roleType="tutor" />
        </TabsContent>
      </Tabs>
    </div>
  );
}
