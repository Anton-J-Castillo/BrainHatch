"use client";

import { useState } from "react";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  IconHome,
  IconMessage,
  IconVideo,
  IconSettings,
  IconUsers,
  IconChevronLeft,
  IconLayoutSidebar,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";

interface GroupLayoutProps {
  children: React.ReactNode;
  params: { groupId: string };
  group: {
    id: string;
    name: string;
    members: unknown[];
    creatorId: string;
  };
  currentUserId: string;
}

export default function GroupLayoutContent({
  children,
  params,
  group,
  currentUserId,
}: GroupLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const groupId = params.groupId;
  const [isCollapsed, setIsCollapsed] = useState(true);

  const isCreator = group.creatorId === currentUserId;

  const navItems = [
    {
      label: "Home",
      href: `/dashboard/social/group/${groupId}`,
      icon: IconHome,
      active: pathname === `/dashboard/social/group/${groupId}`,
    },
    {
      label: "Chat",
      href: `/dashboard/social/group/${groupId}/chat`,
      icon: IconMessage,
      active: pathname === `/dashboard/social/group/${groupId}/chat`,
    },
    {
      label: "Video Call",
      href: `/dashboard/social/group/${groupId}/video`,
      icon: IconVideo,
      active: pathname === `/dashboard/social/group/${groupId}/video`,
    },
  ];

  if (isCreator) {
    navItems.push({
      label: "Management",
      href: `/dashboard/social/group/${groupId}/settings`,
      icon: IconSettings,
      active: pathname === `/dashboard/social/group/${groupId}/settings`,
    });
  }

  return (
    <div className="flex flex-col h-full bg-background rounded-xl border shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b flex items-center justify-between bg-muted/30">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/dashboard/social?tab=groups")}
          >
            <IconChevronLeft className="size-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">{group.name}</h1>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <IconUsers className="size-3" />
              {group.members.length} Members
            </div>
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden md:flex"
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          <IconLayoutSidebar className="size-5" />
        </Button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Nav */}
        <aside
          className={cn(
            "border-r bg-muted/10 p-4 space-y-4 hidden md:block transition-all duration-300",
            isCollapsed ? "w-20" : "w-64"
          )}
        >
          <div className="space-y-2">
            {navItems.map((item) => (
              <Button
                key={item.label}
                variant={item.active ? "secondary" : "ghost"}
                asChild
                className={cn(
                  "w-full justify-start gap-3 h-11 px-4 text-sm font-medium transition-all overflow-hidden whitespace-nowrap",
                  item.active
                    ? "bg-primary/10 text-primary hover:bg-primary/15"
                    : "text-muted-foreground",
                  isCollapsed && "px-2 justify-center"
                )}
                title={isCollapsed ? item.label : undefined}
              >
                <Link href={item.href}>
                  <item.icon
                    className={cn(
                      "size-5 shrink-0",
                      item.active && "text-primary"
                    )}
                  />
                  {!isCollapsed && <span>{item.label}</span>}
                </Link>
              </Button>
            ))}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col overflow-y-auto relative bg-background/50">
          {children}
        </main>
      </div>

      {/* Mobile Nav */}
      <div className="md:hidden border-t p-2 flex justify-around bg-background">
        {navItems.map((item) => (
          <Button
            key={item.label}
            variant="ghost"
            size="icon"
            className={cn(
              "flex-1 flex flex-col gap-1 h-auto py-2",
              item.active ? "text-primary" : "text-muted-foreground"
            )}
            asChild
          >
            <Link href={item.href}>
              <item.icon className="size-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          </Button>
        ))}
      </div>
    </div>
  );
}
