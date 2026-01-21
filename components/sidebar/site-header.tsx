import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeToggle } from "../ui/themeToggle";
import { NotificationBell } from "../NotificationBell";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { HeaderQuestTrigger } from "../gamification/HeaderQuestTrigger";
import { HeaderDailyRewardTrigger } from "../daily-reward/HeaderDailyRewardTrigger";

export async function SiteHeader() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        <div id="header-lesson-toggle" />
        <h1 className="text-base font-medium">BrainHatch</h1>
        <div className="ml-auto flex items-center gap-2">
          {session && (
            <>
              <HeaderDailyRewardTrigger />
              <HeaderQuestTrigger />
              <NotificationBell userId={session.user.id} />
            </>
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
