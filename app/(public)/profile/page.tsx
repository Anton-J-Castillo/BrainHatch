import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ProfileForm } from "./_components/ProfileForm";
import { CosmeticsTab } from "../../dashboard/settings/_components/CosmeticsTab";
import { getUserProfile } from "../../actions/profile";
import { prisma } from "@/lib/db";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { IconUser } from "@tabler/icons-react";
import { type BadgeConfig } from "@/components/cosmetics/UserBadge";
import { type InventoryItem } from "../../dashboard/settings/_components/CosmeticsTab";

export default async function ProfilePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login?callbackUrl=/profile");
  }

  const userProfile = await getUserProfile(session.user.id);

  if (!userProfile) {
    return (
      <div className="container mx-auto py-10">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Profile Not Found</h1>
          <p>Unable to load your profile. Please try again later.</p>
        </div>
      </div>
    );
  }

  // Fetch equipped items
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      equippedBadgeIds: true,
      equippedBannerId: true,
      equippedBorderId: true,
    },
  });

  // Fetch equipped badges (up to 5)
  const equippedBadgesRaw =
    user?.equippedBadgeIds && user.equippedBadgeIds.length > 0
      ? await prisma.shopItem.findMany({
          where: { id: { in: user.equippedBadgeIds } },
        })
      : [];

  // Map to include typed badgeConfig and sort by equipped order
  const equippedBadges = equippedBadgesRaw
    .sort((a, b) => {
      const indexA = user?.equippedBadgeIds.indexOf(a.id) ?? -1;
      const indexB = user?.equippedBadgeIds.indexOf(b.id) ?? -1;
      return indexA - indexB;
    })
    .map((item) => ({
      ...item,
      badgeConfig: item.badgeConfig as unknown as BadgeConfig,
    }));

  const equippedBannerRaw = user?.equippedBannerId
    ? await prisma.shopItem.findUnique({ where: { id: user.equippedBannerId } })
    : null;
  const equippedBorderRaw = user?.equippedBorderId
    ? await prisma.shopItem.findUnique({ where: { id: user.equippedBorderId } })
    : null;

  const equippedBanner = equippedBannerRaw;
  const equippedBorder = equippedBorderRaw;

  // Fetch user inventory
  const inventoryRaw = await prisma.userInventory.findMany({
    where: { userId: session.user.id },
    include: {
      item: {
        select: {
          id: true,
          name: true,
          type: true,
          imageUrl: true,
          badgeText: true,
          badgeIcon: true,
          badgeConfig: true,
        },
      },
    },
  });

  const inventory: InventoryItem[] = inventoryRaw.map((inv) => ({
    ...inv,
    item: {
      ...inv.item,
      badgeConfig:
        (inv.item.badgeConfig as unknown as BadgeConfig) || undefined,
    },
  })) as unknown as InventoryItem[];

  return (
    <div className="container mx-auto py-10">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-3xl font-bold">Customize Profile</h1>
          <Button asChild variant="outline">
            <Link href={`/dashboard/user/${userProfile.id}`}>
              <IconUser className="mr-2 size-4" />
              View Profile
            </Link>
          </Button>
        </div>
        <p className="text-muted-foreground mb-8">
          Update your profile and manage your cosmetics
        </p>

        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="cosmetics">Cosmetics</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="mt-6">
            <ProfileForm
              userId={userProfile.id}
              currentName={userProfile.name}
              currentEmail={userProfile.email}
              currentImage={userProfile.image}
              currentBio={userProfile.bio}
              equippedBorderUrl={userProfile.equippedBorderUrl}
            />
          </TabsContent>

          <TabsContent value="cosmetics" className="mt-6">
            <CosmeticsTab
              equippedBadges={equippedBadges}
              equippedBanner={equippedBanner}
              equippedBorder={equippedBorder}
              inventory={inventory}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
