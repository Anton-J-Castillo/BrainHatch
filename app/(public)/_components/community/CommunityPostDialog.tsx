"use client";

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
import { Button } from "@/components/ui/button";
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
import { createCommunityPost } from "@/app/actions/community";
import { toast } from "sonner";
import { IconTrophy, IconLoader2, IconSparkles } from "@tabler/icons-react";
import { useRouter } from "next/navigation";

interface CommunityPostDialogProps {
  children?: React.ReactNode;
  defaultCategory?: string;
  isLoggedIn: boolean;
}

export function CommunityPostDialog({
  children,
  defaultCategory = "success-stories",
  isLoggedIn,
}: CommunityPostDialogProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [categorySlug, setCategorySlug] = useState(defaultCategory);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleOpenCheck = (newOpen: boolean) => {
    if (newOpen && !isLoggedIn) {
      toast.info("Please sign in to share an accomplishment or post!");
      router.push("/login");
      return;
    }
    setOpen(newOpen);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error("Please fill in both title and description.");
      return;
    }

    startTransition(async () => {
      const res = await createCommunityPost({
        title,
        content,
        categorySlug,
      });

      if (res.success) {
        toast.success(
          categorySlug === "success-stories"
            ? "🎉 Accomplishment shared with the community!"
            : "Post published to community forum!"
        );
        setTitle("");
        setContent("");
        setOpen(false);
        router.refresh();
      } else {
        toast.error(res.error || "Failed to publish post.");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenCheck}>
      <DialogTrigger asChild>
        {children || (
          <Button className="gap-2 font-medium bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-md">
            <IconTrophy className="size-4" />
            Share Accomplishment
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[550px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader className="space-y-1">
            <DialogTitle className="flex items-center gap-2 text-xl font-bold">
              <IconSparkles className="size-5 text-amber-500" />
              Share with BrainHatch Community
            </DialogTitle>
            <DialogDescription>
              Celebrate your learning milestones, ask for advice, or start a discussion with fellow learners.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="post-category">Category</Label>
              <Select value={categorySlug} onValueChange={setCategorySlug}>
                <SelectTrigger id="post-category">
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="success-stories">
                    🏆 Accomplishment / Win (Exam, Grade, Milestone)
                  </SelectItem>
                  <SelectItem value="general-discussion">
                    💬 General Discussion & Tips
                  </SelectItem>
                  <SelectItem value="course-questions">
                    💡 Study Question & Homework Help
                  </SelectItem>
                  <SelectItem value="feature-requests">
                    🚀 Ideas & Improvements
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="post-title">
                {categorySlug === "success-stories" ? "What did you accomplish?" : "Title"}
              </Label>
              <Input
                id="post-title"
                placeholder={
                  categorySlug === "success-stories"
                    ? "e.g. Scored a 95% on my AP Chemistry midterm!"
                    : "e.g. How do you stay focused for 3-hour study blocks?"
                }
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="post-content">Details & Notes</Label>
              <Textarea
                id="post-content"
                placeholder={
                  categorySlug === "success-stories"
                    ? "Tell us how you prepared, what resources or study group helped you, or give tips to others!"
                    : "Write your question, context, or thoughts here..."
                }
                rows={5}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="gap-2 bg-gradient-to-r from-primary to-primary/80"
            >
              {isPending && <IconLoader2 className="size-4 animate-spin" />}
              Publish Post
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
