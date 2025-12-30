import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SettingsForm } from "./_components/SettingsForm";
import { prisma } from "@/lib/db";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { IconUser } from "@tabler/icons-react";

export default async function SettingsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  // Get user data
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      username: true,
      displayUsername: true,
    },
  });

  // Check if the user has a credential account (password set)
  const credentialAccount = await prisma.account.findFirst({
    where: {
      userId: session.user.id,
      providerId: "credential",
    },
  });

  const hasPassword = !!credentialAccount;

  const profileUrl = user?.username ? `/profile/${user.username}` : "#";

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8 max-w-4xl mx-auto w-full">
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
          <p className="text-muted-foreground">
            Manage your account settings and preferences.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href={profileUrl}>
            <IconUser className="mr-2 size-4" />
            View Profile
          </Link>
        </Button>
      </div>

      <div className="grid gap-6">
        <SettingsForm hasPassword={hasPassword} />
      </div>
    </div>
  );
}
