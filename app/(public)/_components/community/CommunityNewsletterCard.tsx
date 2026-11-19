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
import { CommunityNewsletter } from "@/lib/community-store";
import { updateCommunityNewsletter } from "@/app/actions/community";
import { toast } from "sonner";
import {
  IconNews,
  IconEdit,
  IconLoader2,
  IconCheck,
  IconSparkles,
} from "@tabler/icons-react";
import { useRouter } from "next/navigation";

interface CommunityNewsletterCardProps {
  newsletter: CommunityNewsletter;
  isAdmin: boolean;
}

export function CommunityNewsletterCard({
  newsletter,
  isAdmin,
}: CommunityNewsletterCardProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(newsletter.title);
  const [issue, setIssue] = useState(newsletter.issue);
  const [content, setContent] = useState(newsletter.content);
  const [highlightsText, setHighlightsText] = useState(
    newsletter.highlights.join("\n")
  );
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const highlights = highlightsText
        .split("\n")
        .map((h) => h.trim())
        .filter(Boolean);

      const res = await updateCommunityNewsletter({
        title,
        issue,
        content,
        highlights,
      });

      if (res.success) {
        toast.success("Newsletter updated!");
        setOpen(false);
        router.refresh();
      } else {
        toast.error(res.error || "Failed to update newsletter");
      }
    });
  };

  return (
    <Card className="border border-border/80 shadow-xs bg-gradient-to-br from-card to-primary/5 overflow-hidden">
      <CardHeader className="p-4 sm:p-5 pb-2 flex flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
            <IconNews className="size-4" />
          </div>
          <div>
            <CardTitle className="text-sm font-bold tracking-tight">
              BrainHatch Bulletin
            </CardTitle>
            <p className="text-[11px] text-muted-foreground">{newsletter.issue}</p>
          </div>
        </div>

        {isAdmin && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="size-7">
                <IconEdit className="size-3.5 text-muted-foreground hover:text-foreground" />
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <form onSubmit={handleSave}>
                <DialogHeader>
                  <DialogTitle>Edit Community Newsletter</DialogTitle>
                </DialogHeader>
                <div className="space-y-3 py-3">
                  <div className="space-y-1">
                    <Label htmlFor="nl-title">Headline</Label>
                    <Input
                      id="nl-title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="nl-issue">Issue Tag / Date</Label>
                    <Input
                      id="nl-issue"
                      value={issue}
                      onChange={(e) => setIssue(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="nl-content">Main Message</Label>
                    <Textarea
                      id="nl-content"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      rows={4}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="nl-highlights">
                      Key Highlights (One per line)
                    </Label>
                    <Textarea
                      id="nl-highlights"
                      value={highlightsText}
                      onChange={(e) => setHighlightsText(e.target.value)}
                      rows={4}
                      placeholder="• Highlight 1&#10;• Highlight 2"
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
                    Save Changes
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </CardHeader>

      <CardContent className="p-4 sm:p-5 pt-2 space-y-3">
        <h4 className="font-semibold text-sm leading-snug">
          {newsletter.title}
        </h4>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {newsletter.content}
        </p>

        {newsletter.highlights && newsletter.highlights.length > 0 && (
          <div className="space-y-1.5 pt-1">
            {newsletter.highlights.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 text-xs text-foreground/90 bg-background/60 p-2 rounded-md border border-border/40"
              >
                <IconSparkles className="size-3.5 text-primary shrink-0 mt-0.5" />
                <span className="leading-tight">{item}</span>
              </div>
            ))}
          </div>
        )}

        <div className="pt-1 flex items-center justify-between text-[11px] text-muted-foreground border-t border-border/40">
          <span>By {newsletter.authorName}</span>
          <span>{newsletter.date}</span>
        </div>
      </CardContent>
    </Card>
  );
}
