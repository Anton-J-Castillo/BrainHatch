"use client";

import { useState, useTransition } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CommunityResource } from "@/lib/community-store";
import {
  createCommunityResource,
  deleteCommunityResource,
} from "@/app/actions/community";
import { toast } from "sonner";
import {
  IconFileText,
  IconPlus,
  IconDownload,
  IconExternalLink,
  IconTrash,
  IconLoader2,
  IconBookmark,
} from "@tabler/icons-react";
import { useRouter } from "next/navigation";

interface CommunityResourcesCardProps {
  resources: CommunityResource[];
  isAdmin: boolean;
}

export function CommunityResourcesCard({
  resources,
  isAdmin,
}: CommunityResourcesCardProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState<
    "Cheat Sheet" | "Study Guide" | "Practice Test" | "Notes" | "Tool"
  >("Cheat Sheet");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await createCommunityResource({
        title,
        description,
        url,
        category,
      });

      if (res.success) {
        toast.success("Resource shared!");
        setOpen(false);
        setTitle("");
        setDescription("");
        setUrl("");
        router.refresh();
      } else {
        toast.error(res.error || "Failed to add resource");
      }
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      const res = await deleteCommunityResource(id);
      if (res.success) {
        toast.success("Resource removed");
        router.refresh();
      } else {
        toast.error(res.error || "Failed to remove resource");
      }
    });
  };

  return (
    <Card className="border border-border/80 shadow-xs bg-card/60 backdrop-blur-sm overflow-hidden">
      <CardHeader className="p-4 sm:p-5 pb-2 flex flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <IconBookmark className="size-4" />
          </div>
          <div>
            <CardTitle className="text-sm font-bold tracking-tight">
              Study Resources
            </CardTitle>
            <p className="text-[11px] text-muted-foreground">Cheat sheets & study guides</p>
          </div>
        </div>

        {isAdmin && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="h-7 text-xs gap-1">
                <IconPlus className="size-3" />
                Add Resource
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[460px]">
              <form onSubmit={handleCreate}>
                <DialogHeader>
                  <DialogTitle>Upload Community Resource</DialogTitle>
                </DialogHeader>
                <div className="space-y-3 py-3">
                  <div className="space-y-1">
                    <Label htmlFor="res-cat">Category</Label>
                    <Select
                      value={category}
                      onValueChange={(val: "Cheat Sheet" | "Study Guide" | "Practice Test" | "Notes" | "Tool") =>
                        setCategory(val)
                      }
                    >
                      <SelectTrigger id="res-cat">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Cheat Sheet">Cheat Sheet</SelectItem>
                        <SelectItem value="Study Guide">Study Guide</SelectItem>
                        <SelectItem value="Practice Test">Practice Test</SelectItem>
                        <SelectItem value="Notes">Lecture Notes</SelectItem>
                        <SelectItem value="Tool">Study Tool / Link</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="res-title">Resource Title</Label>
                    <Input
                      id="res-title"
                      placeholder="e.g. Organic Chemistry Reaction Sheet"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="res-url">Link or Download URL</Label>
                    <Input
                      id="res-url"
                      placeholder="https://..."
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="res-desc">Description</Label>
                    <Textarea
                      id="res-desc"
                      placeholder="Brief notes on what is covered in this resource..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={3}
                      required
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isPending}>
                    {isPending && <IconLoader2 className="size-4 animate-spin mr-1" />}
                    Save Resource
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </CardHeader>

      <CardContent className="p-4 sm:p-5 pt-2 space-y-2.5">
        {resources.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">
            No study resources shared yet.
          </p>
        ) : (
          resources.slice(0, 5).map((res) => (
            <div
              key={res.id}
              className="p-2.5 rounded-lg border border-border/50 bg-background/50 hover:bg-muted/30 transition-colors flex items-start justify-between gap-3 group"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <Badge variant="outline" className="text-[10px] py-0 px-1.5 h-4">
                    {res.category}
                  </Badge>
                  <h4 className="font-semibold text-xs text-foreground line-clamp-1">
                    {res.title}
                  </h4>
                </div>
                <p className="text-[11px] text-muted-foreground line-clamp-1">
                  {res.description}
                </p>
              </div>

              <div className="flex items-center gap-1 shrink-0 mt-0.5">
                <a
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                  title="Open Resource"
                >
                  <IconExternalLink className="size-3.5" />
                </a>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleDelete(res.id)}
                    className="p-1 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                    title="Delete Resource"
                  >
                    <IconTrash className="size-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
