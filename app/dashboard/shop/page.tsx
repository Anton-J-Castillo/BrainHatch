import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import Image from "next/image";
import { ShopClient, type ShopItem } from "./_components/ShopClient";

export default async function ShopPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      brainPoints: true,
      equippedBadgeIds: true,
      equippedBannerId: true,
      equippedProfileTheme: true,
      usernameEffect: true,
      equippedPetId: true,
    },
  });

  // Fetch shop items
  const items = await prisma.shopItem.findMany({
    where: { isVisible: true },
    orderBy: { createdAt: "desc" },
  });

  // Fetch user's inventory
  const userInventory = await prisma.userInventory.findMany({
    where: { userId: session.user.id },
    select: { itemId: true },
  });

  const ownedItemIds = new Set(userInventory.map((inv) => inv.itemId));

  return (
    <div className="p-4 md:p-12 lg:p-16 w-full mx-auto space-y-12">
      {/* Premium Hero Header */}
      <div className="relative overflow-hidden rounded-4xl bg-foreground text-background p-8 md:p-12 shadow-2xl">
        {/* Abstract Background Patterns */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-linear-to-l from-primary/20 to-transparent pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 size-96 bg-primary/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div className="space-y-2">
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter">
              BRAIN<span className="text-primary">HATCH</span> STORE
            </h1>
            <p className="text-muted-foreground text-lg font-medium max-w-2xl">
              Unlock exclusive identity cosmetics and personalize your learning
              journey with Brain Points.
            </p>
          </div>

          {/* Brain Points Card */}
          <div className="bg-background/10 backdrop-blur-xl p-6 rounded-2xl border border-white/10 flex items-center gap-6 shadow-xl">
            <div className="relative size-14 drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">
              <Image
                src="/BrainPoints.png"
                alt="BP"
                fill
                className="object-contain"
              />
            </div>
            <div>
              <p className="text-xs font-black text-primary uppercase tracking-[0.2em] mb-1">
                Available Balance
              </p>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black tabular-nums">
                  {user?.brainPoints?.toLocaleString() || 0}
                </span>
                <span className="text-lg font-bold opacity-50">BP</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ShopClient
        items={items as ShopItem[]}
        user={{
          brainPoints: user?.brainPoints || 0,
          equippedBadgeIds: user?.equippedBadgeIds || [],
          equippedBannerId: user?.equippedBannerId || null,
          equippedProfileTheme: user?.equippedProfileTheme || null,
          usernameEffect: user?.usernameEffect || null,
          equippedPetId: user?.equippedPetId || null,
        }}
        ownedItemIds={ownedItemIds}
      />
    </div>
  );
}
