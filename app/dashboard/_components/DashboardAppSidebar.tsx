"use client";

import * as React from "react";
import {
  IconHome,
  IconSchool,
  IconFileAi,
  IconSettings,
} from "@tabler/icons-react";
import Logo from "@/public/BrainHatchLogo2.png";

import { NavMain } from "@/components/sidebar/nav-main";
import { NavSecondary } from "@/components/sidebar/nav-secondary";
import { NavUser } from "@/components/sidebar/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import Link from "next/link";
import Image from "next/image";

export function AppSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar> & { canCreateCourses?: boolean }) {
  const navMain = [
    {
      title: "Community Home",
      url: "/",
      icon: IconHome,
    },
    {
      title: "Study Groups",
      url: "/study-groups",
      icon: IconSchool,
    },
    {
      title: "Tutoring",
      url: "/tutoring",
      icon: IconFileAi,
    },
  ];

  const navSecondary = [
    {
      title: "Settings",
      url: "/dashboard/settings",
      icon: IconSettings,
    },
  ];

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <Link href="/">
                <Image src={Logo} alt="Logo" className="size-8 rounded-md" />
                <span className="text-base font-semibold">BrainHatch</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
        <NavSecondary items={navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
