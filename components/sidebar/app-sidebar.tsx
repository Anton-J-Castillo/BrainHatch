"use client";

import * as React from "react";
import {
  IconCamera,
  IconDashboard,
  IconFileAi,
  IconFileDescription,
  IconFolder,
  IconHelp,
  IconListDetails,
  IconSearch,
  IconSettings,
  IconUsers,
  IconShoppingCart,
} from "@tabler/icons-react";
import Logo from "@/public/BrainHatchLogo2.png";

import { authClient } from "@/lib/auth-client";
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
import { usePathname } from "next/navigation";

const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "/admin",
      icon: IconDashboard,
    },
    {
      title: "Courses",
      url: "/admin/courses",
      icon: IconListDetails,
    },
    {
      title: "Admin Actions",
      url: "/admin/actions",
      icon: IconSettings,
    },
    {
      title: "Application Requests",
      url: "/admin/applications",
      icon: IconFolder,
    },
    {
      title: "Manage Users",
      url: "/admin/manage-users",
      icon: IconUsers,
    },
    {
      title: "Manage Shop",
      url: "/admin/shop",
      icon: IconShoppingCart,
    },
  ],
  dashboardNav: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: IconDashboard,
    },
    {
      title: "Profile",
      url: "/profile",
      icon: IconCamera,
    },
  ],
  creatorNav: [
    {
      title: "Create Courses",
      url: "/dashboard/courses",
      icon: IconFileAi,
    },
  ],
  navClouds: [
    {
      title: "Capture",
      icon: IconCamera,
      isActive: true,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
    {
      title: "Proposal",
      icon: IconFileDescription,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
    {
      title: "Prompts",
      icon: IconFileAi,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
  ],
  navSecondary: [
    {
      title: "Settings",
      url: "#",
      icon: IconSettings,
    },
    {
      title: "Get Help",
      url: "#",
      icon: IconHelp,
    },
    {
      title: "Search",
      url: "#",
      icon: IconSearch,
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { data: session } = authClient.useSession();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const canCreate = (session?.user as any)?.canCreateCourses;

  const dynamicCreatorNav = data.creatorNav.map((item) => {
    if (item.url === "/dashboard/courses") {
      return {
        ...item,
        title: canCreate ? "Course Creation" : "Apply as a Creator",
      };
    }
    return item;
  });

  const isAdminPage = pathname.startsWith("/admin");
  const navItems = isAdminPage
    ? data.navMain
    : [...data.dashboardNav, ...dynamicCreatorNav];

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
                <Image src={Logo} alt="Logo" className="size-8" />
                <span className="text-base font-semibold">BrainHatch</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navItems} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
