import { SiteHeader } from "@/components/sidebar/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { ReactNode } from "react";
import { AppSidebar } from "./_components/DashboardAppSidebar";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { cn } from "@/lib/utils";
import { DailyRewardWrapper } from "@/components/daily-reward/DailyRewardWrapper";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return redirect("/login");
  }

  const userRaw = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      canCreateCourses: true,
      equippedProfileTheme: true,
    },
  });

  // Fetch equipped theme data
  const equippedThemeItem = userRaw?.equippedProfileTheme
    ? await prisma.shopItem.findUnique({
        where: { id: userRaw.equippedProfileTheme },
        select: { badgeConfig: true },
      })
    : null;

  const themeConfig = equippedThemeItem?.badgeConfig as Record<string, unknown>;
  const themeId = themeConfig?.themeId;
  const themeClass = themeId ? `profile-theme-${themeId}` : "";

  return (
    <SidebarProvider
      className={cn(themeClass, "h-svh overflow-hidden")}
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar
        variant="inset"
        canCreateCourses={userRaw?.canCreateCourses}
      />
      <SidebarInset className="bg-background transition-colors duration-500 flex flex-col h-full overflow-hidden">
        <SiteHeader />
        <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
          <div className="@container/main flex flex-1 flex-col min-h-0 overflow-hidden">
            <div className="flex flex-1 flex-col min-h-0 overflow-y-auto">
              {children}
            </div>
          </div>
        </div>
      </SidebarInset>
      <DailyRewardWrapper />
    </SidebarProvider>
  );
}
