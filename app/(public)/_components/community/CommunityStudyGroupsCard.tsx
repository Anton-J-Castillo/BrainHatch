"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { IconUsers, IconArrowRight, IconSchool, IconPlus } from "@tabler/icons-react";
import Link from "next/link";

interface PopularGroup {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  _count: {
    members: number;
  };
}

interface CommunityStudyGroupsCardProps {
  groups: PopularGroup[];
}

export function CommunityStudyGroupsCard({
  groups,
}: CommunityStudyGroupsCardProps) {
  return (
    <Card className="border border-border/80 shadow-xs bg-card/60 backdrop-blur-sm overflow-hidden">
      <CardHeader className="p-4 sm:p-5 pb-2 flex flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
            <IconSchool className="size-4" />
          </div>
          <div>
            <CardTitle className="text-sm font-bold tracking-tight">
              Study Groups
            </CardTitle>
            <p className="text-[11px] text-muted-foreground">Collaborate & chat together</p>
          </div>
        </div>

        <Link href="/study-groups">
          <Button size="sm" variant="ghost" className="h-7 text-xs gap-1 px-2 text-primary hover:text-primary">
            <span>Explore</span>
            <IconArrowRight className="size-3" />
          </Button>
        </Link>
      </CardHeader>

      <CardContent className="p-4 sm:p-5 pt-2 space-y-2.5">
        {groups.length === 0 ? (
          <div className="text-center py-4 space-y-2">
            <p className="text-xs text-muted-foreground">
              No public study groups created yet.
            </p>
            <Link href="/study-groups">
              <Button size="sm" variant="outline" className="text-xs gap-1">
                <IconPlus className="size-3" />
                Create First Group
              </Button>
            </Link>
          </div>
        ) : (
          groups.slice(0, 4).map((group) => (
            <Link
              key={group.id}
              href={`/study-groups/${group.id}`}
              className="p-2.5 rounded-lg border border-border/50 bg-background/50 hover:bg-muted/30 transition-colors flex items-center justify-between gap-3 group block"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Avatar className="size-8 rounded-lg border border-border/60 shrink-0">
                  <AvatarImage src={group.image || ""} />
                  <AvatarFallback className="rounded-lg text-xs font-bold">
                    {group.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <h4 className="font-semibold text-xs text-foreground group-hover:text-primary transition-colors truncate">
                    {group.name}
                  </h4>
                  {group.description && (
                    <p className="text-[11px] text-muted-foreground truncate">
                      {group.description}
                    </p>
                  )}
                </div>
              </div>

              <Badge variant="secondary" className="text-[10px] py-0 px-1.5 h-4 shrink-0 gap-1">
                <IconUsers className="size-2.5" />
                {group._count.members}
              </Badge>
            </Link>
          ))
        )}

        <div className="pt-1">
          <Link href="/study-groups" className="block">
            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs gap-1.5 border-dashed"
            >
              <IconPlus className="size-3.5" />
              Create or Browse Study Groups
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
