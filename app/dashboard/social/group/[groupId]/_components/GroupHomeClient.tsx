"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  IconCalendar,
  IconUsers,
  IconVideo,
  IconExternalLink,
  IconFileText,
  IconShield,
  IconUser,
  IconInfoCircle,
} from "@tabler/icons-react";
import { format } from "date-fns";
import Link from "next/link";

interface Member {
  userId: string;
  roleId: string | null;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
  role: {
    id: string;
    name: string;
  } | null;
}

interface GroupEvent {
  title: string;
  date: string;
  description?: string;
  isRecurring?: boolean;
}

interface GroupResource {
  name: string;
  url: string;
  category: string;
}

interface GroupHomeClientProps {
  group: {
    id: string;
    name: string;
    description: string | null;
    image: string | null;
    zoomLink: string | null;
    creatorId: string;
    createdAt: Date;
    members: Member[];
    events?: GroupEvent[]; // Json array
    resources?: GroupResource[]; // Json array
  };
}

export default function GroupHomeClient({ group }: GroupHomeClientProps) {
  const events: GroupEvent[] = (group.events as GroupEvent[]) || [];
  const resources: GroupResource[] = (group.resources as GroupResource[]) || [];

  return (
    <div className="p-6 pt-8 space-y-8 w-full">
      {/* Top Section: Quick Stats / Header */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <Card className="bg-primary/5 border-primary/10 h-32 flex items-center px-6">
          <div className="flex items-center gap-4 w-full">
            <div className="p-3 bg-primary/20 rounded-xl shrink-0">
              <IconUsers className="size-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">
                Members
              </p>
              <p className="text-3xl font-bold tracking-tight">
                {group.members.length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="bg-primary/5 border-primary/10 h-32 flex items-center px-6">
          <div className="flex items-center gap-4 w-full">
            <div className="p-3 bg-primary/20 rounded-xl shrink-0">
              <IconCalendar className="size-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">
                Events
              </p>
              <p className="text-3xl font-bold tracking-tight">
                {events.length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="bg-primary/5 border-primary/10 h-32 flex items-center px-6">
          <div className="flex items-center gap-4 w-full">
            <div className="p-3 bg-primary/20 rounded-xl shrink-0">
              <IconFileText className="size-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">
                Resources
              </p>
              <p className="text-3xl font-bold tracking-tight">
                {resources.length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="bg-primary/5 border-primary/10 h-32 flex items-center px-6">
          <div className="flex items-center gap-4 w-full">
            <div className="p-3 bg-primary/20 rounded-xl shrink-0">
              <IconVideo className="size-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">
                Status
              </p>
              <p
                className={`text-2xl font-bold tracking-tight ${
                  group.zoomLink ? "text-success" : "text-muted-foreground"
                }`}
              >
                {group.zoomLink ? "Active" : "Inactive"}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Featured / Actions Section */}
      {group.zoomLink && (
        <Card className="bg-primary/5 border-primary/20 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <IconVideo className="size-16" />
          </div>
          <CardHeader className="pt-4 pb-2">
            <CardTitle className="text-lg flex items-center gap-2 uppercase tracking-wide">
              <IconVideo className="size-5" />
              Live Meeting
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-6">
            <p className="text-sm text-muted-foreground max-w-md">
              Jump into the active video call for this study group. Collaborate
              in real-time with your peers.
            </p>
            <Button
              className="shadow-lg hover:shadow-primary/20 transition-all px-8 h-12"
              asChild
            >
              <a
                href={group.zoomLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                Join Zoom Call
                <IconExternalLink className="ml-2 size-4" />
              </a>
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Row 1: About & Resources */}
        <Card className="lg:col-span-2 h-full flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between pt-4 pb-2">
            <div className="space-y-1">
              <CardTitle className="text-xl flex items-center gap-2">
                <IconInfoCircle className="size-5 text-primary" />
                About Group
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-between">
            <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {group.description ||
                "Welcome to our study group! No description yet."}
            </p>
            <div>
              <Separator className="my-6" />
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <span className="font-semibold text-foreground">
                    Created:
                  </span>
                  {format(new Date(group.createdAt), "PPP")}
                </div>
                <div className="flex items-center gap-1">
                  <span className="font-semibold text-foreground">
                    Creator:
                  </span>
                  <Link
                    href={`/dashboard/user/${group.creatorId}`}
                    className="text-primary hover:underline font-medium"
                  >
                    {group.members.find((m) => m.userId === group.creatorId)
                      ?.user.name || "Unknown"}
                  </Link>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-1 h-full flex flex-col">
          <CardHeader className="pt-4 pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <IconFileText className="size-5 text-primary" />
              Shared Resources
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1">
            {resources.length === 0 ? (
              <div className="h-full flex items-center justify-center p-8 bg-muted/10 rounded-xl border border-dashed border-muted-foreground/20">
                <p className="text-sm text-muted-foreground italic text-center">
                  No resources shared yet.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {resources.map((res, i) => (
                  <a
                    key={i}
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-1.5 bg-background rounded border">
                        <IconFileText className="size-4 text-muted-foreground" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {res.name}
                        </p>
                        <p className="text-[10px] text-muted-foreground uppercase">
                          {res.category}
                        </p>
                      </div>
                    </div>
                    <IconExternalLink className="size-4 text-muted-foreground shrink-0" />
                  </a>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Row 2: Events & Members */}
        <Card className="lg:col-span-2 h-full flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between pt-4 pb-2">
            <CardTitle className="text-xl flex items-center gap-2">
              <IconCalendar className="size-5 text-primary" />
              Upcoming Events
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1">
            {events.length === 0 ? (
              <div className="h-full flex items-center justify-center p-8 bg-muted/10 rounded-xl border border-dashed border-muted-foreground/20">
                <p className="text-muted-foreground">
                  No upcoming events scheduled.
                </p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[280px] overflow-y-auto pr-2 custom-scrollbar">
                {events.map((event, i) => (
                  <div
                    key={i}
                    className="flex gap-4 p-4 rounded-xl border bg-muted/10 group hover:border-primary/30 transition-all"
                  >
                    <div className="flex flex-col items-center justify-center p-2 bg-primary/5 rounded-lg border border-primary/10 min-w-[60px] h-fit">
                      <span className="text-xs font-bold uppercase text-primary">
                        {format(new Date(event.date), "MMM")}
                      </span>
                      <span className="text-xl font-black">
                        {format(new Date(event.date), "dd")}
                      </span>
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold">{event.title}</h4>
                        {event.isRecurring && (
                          <Badge
                            variant="secondary"
                            className="text-[10px] h-5 bg-primary/10 text-primary border-primary/20"
                          >
                            WEEKLY
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {event.description}
                      </p>
                      <div className="flex items-center gap-2 pt-2">
                        <span className="text-[10px] bg-muted px-2 py-0.5 rounded font-medium">
                          {format(new Date(event.date), "hh:mm a")}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-1 h-full flex flex-col">
          <CardHeader className="pt-4 pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <IconUsers className="size-5 text-primary" />
              Member List
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1">
            <div className="space-y-4 pt-2 max-h-[280px] overflow-y-auto pr-2 custom-scrollbar">
              {group.members.map((member) => (
                <div key={member.userId} className="flex items-center gap-3">
                  <Link href={`/dashboard/user/${member.userId}`}>
                    <Avatar className="size-8 border hover:opacity-80 transition-opacity">
                      <AvatarImage src={member.user.image || ""} />
                      <AvatarFallback>
                        {member.user.name?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/user/${member.userId}`}
                        className="hover:underline"
                      >
                        <p className="text-sm font-medium truncate">
                          {member.user.name}
                        </p>
                      </Link>
                      {member.userId === group.creatorId && (
                        <Badge
                          variant="outline"
                          className="h-4 p-1 px-1.5 text-[8px] bg-primary/5 text-primary border-primary/20"
                        >
                          CREATOR
                        </Badge>
                      )}
                    </div>
                    <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                      {member.role ? (
                        <>
                          <IconShield className="size-2.5 text-primary" />
                          {member.role.name}
                        </>
                      ) : (
                        <>
                          <IconUser className="size-2.5" />
                          Member
                        </>
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
