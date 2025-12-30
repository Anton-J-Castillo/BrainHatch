"use client";

import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import {
  IconUsers,
  IconMessage,
  IconPlus,
  IconLoader2,
  IconWorld,
  IconUserPlus,
} from "@tabler/icons-react";
import { useState, useTransition } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createStudyGroup, joinStudyGroup } from "../actions";
import { toast } from "sonner";

interface StudyGroup {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  members: {
    user: {
      id: string;
      name: string | null;
      image: string | null;
    };
  }[];
}

interface StudyGroupsProps {
  initialGroups: StudyGroup[];
  publicGroups: StudyGroup[];
}

export function StudyGroups({ initialGroups, publicGroups }: StudyGroupsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    isPublic: false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    startTransition(async () => {
      const res = await createStudyGroup(formData);
      if (res.success) {
        toast.success("Study group created!");
        setOpen(false);
        setFormData({ name: "", description: "", isPublic: false });
      } else {
        toast.error(res.error || "Failed to create study group");
      }
    });
  };

  const handleJoinGroup = (groupId: string) => {
    setJoiningId(groupId);
    startTransition(async () => {
      const res = await joinStudyGroup(groupId);
      if (res.success) {
        toast.success("Joined study group!");
      } else {
        toast.error(res.error || "Failed to join group");
      }
      setJoiningId(null);
    });
  };

  const renderGroupCard = (group: StudyGroup, showJoinButton = false) => (
    <Card
      key={group.id}
      className="flex flex-col hover:border-primary/50 transition-colors group cursor-pointer"
      onClick={() =>
        !showJoinButton && router.push(`/dashboard/social/group/${group.id}`)
      }
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="size-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-lg border border-primary/20 group-hover:scale-110 transition-transform">
            {group.name.charAt(0)}
          </div>
          <div className="text-xs font-medium text-muted-foreground bg-muted px-2.5 py-1 rounded-full flex items-center gap-1.5">
            <IconUsers className="size-3" />
            {group.members.length} Members
          </div>
        </div>
        <CardTitle className="mt-4">{group.name}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {group.description}
        </p>
      </CardContent>
      {showJoinButton ? (
        <CardFooter className="pt-2 border-t bg-muted/5">
          <Button
            className="w-full gap-2"
            onClick={(e) => {
              e.stopPropagation();
              handleJoinGroup(group.id);
            }}
            disabled={joiningId === group.id}
          >
            {joiningId === group.id ? (
              <IconLoader2 className="size-4 animate-spin" />
            ) : (
              <IconUserPlus className="size-4" />
            )}
            Join Group
          </Button>
        </CardFooter>
      ) : (
        <CardFooter className="pt-2 gap-3 border-t bg-muted/5 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="sm"
            className="flex-1 gap-2"
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/dashboard/social/group/${group.id}/chat`);
            }}
          >
            <IconMessage className="size-4" />
            Chat
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/dashboard/social/group/${group.id}`);
            }}
          >
            View Group
          </Button>
        </CardFooter>
      )}
    </Card>
  );

  const GroupDialog = (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Study Group</DialogTitle>
          <DialogDescription>
            Start a community for learning together. Give your group a name and
            description.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Group Name</Label>
            <Input
              id="name"
              placeholder="e.g. Next.js Wizards"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="What is this group about?"
              className="resize-none"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
            />
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="isPublic"
              checked={formData.isPublic}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, isPublic: checked as boolean })
              }
            />
            <label
              htmlFor="isPublic"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-2"
            >
              <IconWorld className="size-4" />
              Make this group discoverable (public)
            </label>
          </div>
          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && (
                <IconLoader2 className="size-4 mr-2 animate-spin" />
              )}
              Create Group
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );

  const CreateGroupCard = (
    <Card
      className="border-dashed border-2 bg-muted/5 flex flex-col items-center justify-center p-8 text-center hover:bg-muted/10 cursor-pointer transition-colors group h-full"
      onClick={() => setOpen(true)}
    >
      <div className="size-12 rounded-full bg-primary/5 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
        <IconPlus className="size-6 text-primary/40" />
      </div>
      <CardTitle className="text-base">New Group</CardTitle>
    </Card>
  );

  return (
    <Tabs defaultValue="my-groups" className="w-full">
      <TabsList className="inline-flex h-auto p-0 bg-transparent border-none gap-4">
        <TabsTrigger
          value="my-groups"
          className="flex items-center gap-2 py-2.5 px-6 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all"
        >
          <IconUsers className="size-4" />
          My Groups
        </TabsTrigger>
        <TabsTrigger
          value="discover"
          className="flex items-center gap-2 py-2.5 px-6 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all"
        >
          <IconWorld className="size-4" />
          Discover
        </TabsTrigger>
      </TabsList>

      <div className="mt-8">
        <TabsContent value="my-groups" className="focus-visible:outline-none">
          {initialGroups.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {initialGroups.map((group) => renderGroupCard(group))}
              {CreateGroupCard}
            </div>
          ) : (
            <Card className="w-full border-dashed border-2 bg-muted/5 flex flex-col items-center justify-center p-8 min-h-[350px] text-center">
              <div className="size-16 rounded-full bg-primary/5 flex items-center justify-center mb-4">
                <IconUsers className="size-8 text-primary/40" />
              </div>
              <CardTitle className="text-xl font-bold">
                Create a Study Group
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-2 max-w-sm mx-auto">
                Collaborate with friends on specific subjects or projects. Start
                your first group today and invite your peers!
              </p>
              <Button
                size="sm"
                className="mt-6 font-semibold px-6"
                onClick={() => setOpen(true)}
              >
                Get Started
              </Button>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="discover" className="focus-visible:outline-none">
          {publicGroups.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {publicGroups.map((group) => renderGroupCard(group, true))}
            </div>
          ) : (
            <Card className="w-full border-dashed border-2 bg-muted/5 flex flex-col items-center justify-center p-8 min-h-[350px] text-center">
              <div className="size-16 rounded-full bg-primary/5 flex items-center justify-center mb-4">
                <IconWorld className="size-8 text-primary/40" />
              </div>
              <CardTitle className="text-xl font-bold">
                No Public Groups Yet
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-2 max-w-sm mx-auto">
                There are no public study groups available to join right now.
                Check back later or create your own!
              </p>
            </Card>
          )}
        </TabsContent>
      </div>
      {GroupDialog}
    </Tabs>
  );
}
