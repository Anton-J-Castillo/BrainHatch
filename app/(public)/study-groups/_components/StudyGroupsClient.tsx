"use client";

import { useState, useTransition } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  IconUsers,
  IconPlus,
  IconSearch,
  IconSchool,
  IconArrowRight,
  IconLoader2,
  IconLock,
  IconWorld,
  IconLogin,
  IconMessage,
} from "@tabler/icons-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createNewStudyGroup, joinGroup } from "@/app/actions/study-groups";

export interface StudyGroupItem {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  isPublic: boolean;
  isMember: boolean;
  creator?: {
    id: string;
    name: string | null;
    image: string | null;
  } | null;
  members: {
    user: {
      id: string;
      name: string | null;
      image: string | null;
    };
  }[];
  _count?: {
    members: number;
  };
}

interface StudyGroupsClientProps {
  exploreGroups: StudyGroupItem[];
  myGroups: StudyGroupItem[];
  isLoggedIn: boolean;
}

export function StudyGroupsClient({
  exploreGroups,
  myGroups,
  isLoggedIn,
}: StudyGroupsClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [openCreate, setOpenCreate] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleOpenCreate = (open: boolean) => {
    if (open && !isLoggedIn) {
      toast.info("Please sign in to create a study group!");
      router.push("/login");
      return;
    }
    setOpenCreate(open);
  };

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    startTransition(async () => {
      const res = await createNewStudyGroup({
        name: name.trim(),
        description: description.trim(),
        isPublic,
      });

      if (res.success && res.groupId) {
        toast.success("Study group created successfully!");
        setOpenCreate(false);
        setName("");
        setDescription("");
        router.push(`/study-groups/${res.groupId}`);
      } else {
        toast.error(res.error || "Failed to create study group.");
      }
    });
  };

  const handleJoin = (groupId: string) => {
    if (!isLoggedIn) {
      toast.info("Please sign in to join study groups!");
      router.push("/login");
      return;
    }

    setJoiningId(groupId);
    startTransition(async () => {
      const res = await joinGroup(groupId);
      if (res.success) {
        toast.success("You joined the study group!");
        router.refresh();
      } else {
        toast.error(res.error || "Failed to join group");
      }
      setJoiningId(null);
    });
  };

  const filterGroups = (groups: StudyGroupItem[]) => {
    if (!searchQuery.trim()) return groups;
    const q = searchQuery.toLowerCase();
    return groups.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.description?.toLowerCase().includes(q)
    );
  };

  const filteredExplore = filterGroups(exploreGroups);
  const filteredMy = filterGroups(myGroups);

  const renderGroupCard = (group: StudyGroupItem) => {
    const memberCount = group._count?.members ?? group.members.length;

    return (
      <Card
        key={group.id}
        className="flex flex-col border border-border/70 hover:border-primary/50 transition-all duration-200 hover:shadow-md bg-card/70 backdrop-blur-xs overflow-hidden"
      >
        <CardHeader className="p-5 pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar className="size-11 rounded-xl border border-border shrink-0">
                <AvatarImage src={group.image || ""} />
                <AvatarFallback className="rounded-xl bg-primary/10 text-primary font-bold text-sm">
                  {group.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <CardTitle className="text-base font-bold truncate">
                  {group.name}
                </CardTitle>
                <div className="flex items-center gap-2 mt-0.5">
                  <Badge variant="outline" className="text-[10px] py-0 px-1.5 h-4 gap-1">
                    {group.isPublic ? (
                      <>
                        <IconWorld className="size-2.5 text-emerald-500" />
                        <span>Public</span>
                      </>
                    ) : (
                      <>
                        <IconLock className="size-2.5 text-amber-500" />
                        <span>Private</span>
                      </>
                    )}
                  </Badge>
                  <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                    <IconUsers className="size-3" />
                    {memberCount} {memberCount === 1 ? "member" : "members"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-5 pt-0 flex-1 space-y-3">
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed min-h-[2rem]">
            {group.description || "A collaborative study group for BrainHatch members."}
          </p>

          {/* Member avatars */}
          {group.members.length > 0 && (
            <div className="flex items-center gap-1.5 pt-1">
              <div className="flex -space-x-1.5 overflow-hidden">
                {group.members.slice(0, 4).map((m, i) => (
                  <Avatar
                    key={i}
                    className="size-6 border-2 border-background shrink-0"
                  >
                    <AvatarImage src={m.user.image || ""} />
                    <AvatarFallback className="text-[10px]">
                      {m.user.name?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                ))}
              </div>
              {memberCount > 4 && (
                <span className="text-[11px] text-muted-foreground font-medium pl-1">
                  +{memberCount - 4} more
                </span>
              )}
            </div>
          )}
        </CardContent>

        <CardFooter className="p-5 pt-3 border-t border-border/40 bg-muted/20">
          {group.isMember ? (
            <Link
              href={`/study-groups/${group.id}`}
              className="w-full"
            >
              <Button
                size="sm"
                className="w-full gap-1.5 bg-gradient-to-r from-primary to-primary/80 font-semibold"
              >
                <IconMessage className="size-3.5" />
                <span>Enter Study Room</span>
              </Button>
            </Link>
          ) : (
            <Button
              size="sm"
              variant="outline"
              disabled={joiningId === group.id}
              onClick={() => handleJoin(group.id)}
              className="w-full gap-1.5 hover:bg-primary hover:text-primary-foreground transition-colors font-medium"
            >
              {joiningId === group.id ? (
                <IconLoader2 className="size-3.5 animate-spin" />
              ) : (
                <IconPlus className="size-3.5" />
              )}
              <span>{isLoggedIn ? "Join Group" : "Sign in to Join"}</span>
            </Button>
          )}
        </CardFooter>
      </Card>
    );
  };

  return (
    <div className="py-6 sm:py-8 space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-border/50">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <IconSchool className="size-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Study Groups
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Form study groups, chat in real-time, share files, and study together.
          </p>
        </div>

        {/* Create Study Group Dialog */}
        <Dialog open={openCreate} onOpenChange={handleOpenCreate}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary text-primary-foreground font-semibold shadow-md">
              <IconPlus className="size-4" />
              <span>Create Study Group</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[480px]">
            <form onSubmit={handleCreateGroup}>
              <DialogHeader>
                <DialogTitle>Create New Study Group</DialogTitle>
                <DialogDescription>
                  Start a study room with your peers. Group members get dedicated chat, notes, and meeting links.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="space-y-1.5">
                  <Label htmlFor="grp-name">Group Name</Label>
                  <Input
                    id="grp-name"
                    placeholder="e.g. AP Biology Study Hub, LeetCode Grinders..."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="grp-desc">Description & Goals</Label>
                  <Textarea
                    id="grp-desc"
                    placeholder="What subject or topic is this group focused on? When do you meet?"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="flex items-center space-x-2 pt-2">
                  <Checkbox
                    id="grp-public"
                    checked={isPublic}
                    onCheckedChange={(checked) => setIsPublic(!!checked)}
                  />
                  <Label htmlFor="grp-public" className="text-xs font-normal cursor-pointer">
                    <strong>Public Group</strong> — Anyone in BrainHatch can find and join this group.
                  </Label>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpenCreate(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isPending}>
                  {isPending && <IconLoader2 className="size-4 animate-spin mr-1" />}
                  Create Group
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search and Tabs */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <IconSearch className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search groups by name or topic..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-xs sm:text-sm bg-background/60"
            />
          </div>
        </div>

        <Tabs defaultValue="explore" className="w-full">
          <TabsList className="bg-muted/50 p-1 rounded-xl">
            <TabsTrigger value="explore" className="text-xs sm:text-sm gap-1.5 rounded-lg">
              <IconWorld className="size-3.5" />
              <span>Explore Groups</span>
              <Badge variant="secondary" className="text-[10px] ml-1 py-0 px-1.5 h-4">
                {filteredExplore.length}
              </Badge>
            </TabsTrigger>

            {isLoggedIn && (
              <TabsTrigger value="my-groups" className="text-xs sm:text-sm gap-1.5 rounded-lg">
                <IconUsers className="size-3.5" />
                <span>My Groups</span>
                <Badge variant="secondary" className="text-[10px] ml-1 py-0 px-1.5 h-4">
                  {filteredMy.length}
                </Badge>
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="explore" className="mt-6">
            {filteredExplore.length === 0 ? (
              <Card className="border border-dashed p-10 text-center text-muted-foreground bg-card/30">
                <div className="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
                  <IconSchool className="size-6" />
                </div>
                <h3 className="font-semibold text-foreground text-base mb-1">
                  No study groups found
                </h3>
                <p className="text-xs max-w-sm mx-auto mb-4">
                  {searchQuery
                    ? "Try adjusting your search query."
                    : "Be the pioneer and start the first study group for your subject!"}
                </p>
                <Button size="sm" onClick={() => handleOpenCreate(true)}>
                  Create a Study Group
                </Button>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredExplore.map(renderGroupCard)}
              </div>
            )}
          </TabsContent>

          {isLoggedIn && (
            <TabsContent value="my-groups" className="mt-6">
              {filteredMy.length === 0 ? (
                <Card className="border border-dashed p-10 text-center text-muted-foreground bg-card/30">
                  <div className="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
                    <IconUsers className="size-6" />
                  </div>
                  <h3 className="font-semibold text-foreground text-base mb-1">
                    You haven't joined any groups yet
                  </h3>
                  <p className="text-xs max-w-sm mx-auto mb-4">
                    Explore public groups to collaborate with fellow students or create your own.
                  </p>
                  <Button size="sm" onClick={() => handleOpenCreate(true)}>
                    Create a Study Group
                  </Button>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredMy.map(renderGroupCard)}
                </div>
              )}
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
}
