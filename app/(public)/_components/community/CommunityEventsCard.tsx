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
import { CommunityEvent } from "@/lib/community-store";
import {
  createCommunityEvent,
  deleteCommunityEvent,
} from "@/app/actions/community";
import { toast } from "sonner";
import {
  IconCalendarEvent,
  IconPlus,
  IconClock,
  IconMapPin,
  IconTrash,
  IconLoader2,
  IconArrowUpRight,
} from "@tabler/icons-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface CommunityEventsCardProps {
  events: CommunityEvent[];
  isAdmin: boolean;
}

export function CommunityEventsCard({
  events,
  isAdmin,
}: CommunityEventsCardProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [link, setLink] = useState("");
  const [category, setCategory] = useState<
    "Study Jam" | "Exam Review" | "Workshop" | "Q&A" | "Social"
  >("Study Jam");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await createCommunityEvent({
        title,
        description,
        date,
        time,
        location,
        link: link || undefined,
        category,
      });

      if (res.success) {
        toast.success("Event added!");
        setOpen(false);
        setTitle("");
        setDescription("");
        setDate("");
        setTime("");
        setLocation("");
        setLink("");
        router.refresh();
      } else {
        toast.error(res.error || "Failed to add event");
      }
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      const res = await deleteCommunityEvent(id);
      if (res.success) {
        toast.success("Event removed");
        router.refresh();
      } else {
        toast.error(res.error || "Failed to remove event");
      }
    });
  };

  const getEventBadge = (cat: string) => {
    switch (cat) {
      case "Exam Review":
        return <Badge variant="destructive" className="text-[10px] py-0 px-1.5 h-4">Review</Badge>;
      case "Workshop":
        return <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 text-[10px] py-0 px-1.5 h-4">Workshop</Badge>;
      default:
        return <Badge variant="secondary" className="text-[10px] py-0 px-1.5 h-4">{cat}</Badge>;
    }
  };

  return (
    <Card className="border border-border/80 shadow-xs bg-card/60 backdrop-blur-sm overflow-hidden">
      <CardHeader className="p-4 sm:p-5 pb-2 flex flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
            <IconCalendarEvent className="size-4" />
          </div>
          <div>
            <CardTitle className="text-sm font-bold tracking-tight">
              Upcoming Events
            </CardTitle>
            <p className="text-[11px] text-muted-foreground">Study sessions & office hours</p>
          </div>
        </div>

        {isAdmin && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="h-7 text-xs gap-1">
                <IconPlus className="size-3" />
                Add Event
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[460px]">
              <form onSubmit={handleCreate}>
                <DialogHeader>
                  <DialogTitle>Add Upcoming Event</DialogTitle>
                </DialogHeader>
                <div className="space-y-3 py-3">
                  <div className="space-y-1">
                    <Label htmlFor="evt-cat">Category</Label>
                    <Select
                      value={category}
                      onValueChange={(val: "Study Jam" | "Exam Review" | "Workshop" | "Q&A" | "Social") =>
                        setCategory(val)
                      }
                    >
                      <SelectTrigger id="evt-cat">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Study Jam">Study Jam</SelectItem>
                        <SelectItem value="Exam Review">Exam Review</SelectItem>
                        <SelectItem value="Workshop">Workshop</SelectItem>
                        <SelectItem value="Q&A">Q&A / Office Hours</SelectItem>
                        <SelectItem value="Social">Community Social</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="evt-title">Event Title</Label>
                    <Input
                      id="evt-title"
                      placeholder="e.g. Finals Cram Session"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label htmlFor="evt-date">Day / Date</Label>
                      <Input
                        id="evt-date"
                        placeholder="e.g. This Friday"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="evt-time">Time</Label>
                      <Input
                        id="evt-time"
                        placeholder="e.g. 6:00 PM EST"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="evt-loc">Location / Room</Label>
                    <Input
                      id="evt-loc"
                      placeholder="e.g. Discord Study Room / Room 204"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="evt-link">Link (Optional)</Label>
                    <Input
                      id="evt-link"
                      placeholder="e.g. /study-groups or https://..."
                      value={link}
                      onChange={(e) => setLink(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="evt-desc">Description</Label>
                    <Textarea
                      id="evt-desc"
                      placeholder="Brief description of the session..."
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
                    Add Event
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </CardHeader>

      <CardContent className="p-4 sm:p-5 pt-2 space-y-3">
        {events.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">
            No upcoming events posted right now.
          </p>
        ) : (
          events.slice(0, 4).map((evt) => (
            <div
              key={evt.id}
              className="p-3 rounded-lg border border-border/50 bg-background/50 hover:bg-muted/30 transition-colors space-y-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-semibold text-xs sm:text-sm leading-tight text-foreground line-clamp-1">
                  {evt.title}
                </h4>
                <div className="flex items-center gap-1 shrink-0">
                  {getEventBadge(evt.category)}
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleDelete(evt.id)}
                      className="text-muted-foreground hover:text-destructive p-0.5"
                    >
                      <IconTrash className="size-3" />
                    </button>
                  )}
                </div>
              </div>

              <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
                {evt.description}
              </p>

              <div className="flex items-center justify-between pt-1 text-[11px] text-muted-foreground">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground">{evt.date}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <IconClock className="size-3 text-primary" />
                    {evt.time}
                  </span>
                </div>

                {evt.link && (
                  <Link
                    href={evt.link}
                    className="text-primary hover:underline font-medium flex items-center gap-0.5 text-[11px]"
                  >
                    Join
                    <IconArrowUpRight className="size-3" />
                  </Link>
                )}
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
