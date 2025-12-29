"use client";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  IconUsers,
  IconMessage,
  IconPlus,
  IconLoader2,
} from "@tabler/icons-react";
import { useState, useTransition } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createStudyGroup } from "../actions";
import { toast } from "sonner";

interface StudyGroup {
  id: string;
  name: string;
  members: number;
  description: string;
  initials: string;
}

export function StudyGroups() {
  // Empty array for now until real data integration
  const groups: StudyGroup[] = [];
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", description: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    startTransition(async () => {
      const res = await createStudyGroup(formData);
      if (res.success) {
        toast.success("Study group created!");
        setOpen(false);
        setFormData({ name: "", description: "" });
      } else {
        toast.error(res.error || "Failed to create study group");
      }
    });
  };

  return (
    <div className="space-y-6">
      {groups.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {groups.map((group) => (
            <Card key={group.id} className="flex flex-col">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="size-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-lg border border-primary/20">
                    {group.initials}
                  </div>
                  <div className="text-xs font-medium text-muted-foreground bg-muted px-2.5 py-1 rounded-full flex items-center gap-1.5">
                    <IconUsers className="size-3" />
                    {group.members} Members
                  </div>
                </div>
                <CardTitle className="mt-4">{group.name}</CardTitle>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {group.description}
                </p>
              </CardContent>
              <CardFooter className="pt-2 gap-3 border-t bg-muted/5">
                <Button variant="ghost" size="sm" className="flex-1 gap-2">
                  <IconMessage className="size-4" />
                  Chat
                </Button>
                <Button variant="outline" size="sm" className="flex-1">
                  View Group
                </Button>
              </CardFooter>
            </Card>
          ))}

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Card className="border-dashed border-2 bg-muted/5 flex flex-col items-center justify-center p-8 text-center hover:bg-muted/10 cursor-pointer transition-colors group h-full">
                <div className="size-12 rounded-full bg-primary/5 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <IconPlus className="size-6 text-primary/40" />
                </div>
                <CardTitle className="text-base">New Group</CardTitle>
              </Card>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Study Group</DialogTitle>
                <DialogDescription>
                  Start a community for learning together. Give your group a
                  name and description.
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
        </div>
      ) : (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Card className="w-full border-dashed border-2 bg-muted/5 flex flex-col items-center justify-center p-16 text-center hover:bg-muted/10 cursor-pointer transition-colors group">
              <div className="size-20 rounded-full bg-primary/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <IconUsers className="size-10 text-primary/40" />
              </div>
              <CardTitle className="text-2xl font-bold">
                Create a Study Group
              </CardTitle>
              <p className="text-muted-foreground mt-3 max-w-md mx-auto">
                Collaborate with friends on specific subjects or projects. Start
                your first group today and invite your peers!
              </p>
              <Button size="lg" className="mt-8 font-semibold px-8">
                Get Started
              </Button>
            </Card>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Study Group</DialogTitle>
              <DialogDescription>
                Set up your study group and start inviting friends.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Group Name</Label>
                <Input
                  id="name"
                  placeholder="e.g. Advanced Calculus Study"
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
                  placeholder="What are your goals for this group?"
                  className="resize-none"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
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
      )}
    </div>
  );
}
