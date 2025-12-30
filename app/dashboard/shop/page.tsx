import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import Image from "next/image";

import { ShopItemCard } from "./_components/ShopItemCard";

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
      equippedBorderId: true,
    },
  });

  const userBalance = user?.brainPoints || 0;

  // Fetch shop items
  const items = await prisma.shopItem.findMany({
    orderBy: { createdAt: "desc" },
  });

  // Fetch user's inventory
  const userInventory = await prisma.userInventory.findMany({
    where: { userId: session.user.id },
    select: { itemId: true },
  });

  const ownedItemIds = new Set(userInventory.map((inv) => inv.itemId));

  const featuredItems = items.filter((item) => item.isFeatured);
  const allItems = items.filter((item) => !item.isFeatured);

  return (
    <div className="p-6 w-full space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Item Shop</h1>
          <p className="text-muted-foreground">
            Customize your profile with exclusive items.
          </p>
        </div>

        {/* Brain Points Display */}
        <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full border border-primary/20">
          <div className="relative size-8">
            <Image
              src="/BrainPoints.png"
              alt="BP"
              fill
              className="object-contain"
            />
          </div>
          <span className="font-bold text-xl text-primary">
            {user?.brainPoints || 0} BP
          </span>
        </div>
      </div>

      {/* Hero / Featured */}
      {featuredItems.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <span role="img" aria-label="star">
              ⭐
            </span>{" "}
            Featured Items
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredItems.map((item) => {
              const isOwned = ownedItemIds.has(item.id);
              const isEquipped =
                item.type === "BADGE"
                  ? user?.equippedBadgeIds?.includes(item.id) || false
                  : item.type === "BANNER"
                  ? user?.equippedBannerId === item.id
                  : user?.equippedBorderId === item.id;

              return (
                <ShopItemCard
                  key={item.id}
                  item={item}
                  isFeatured
                  isOwned={isOwned}
                  isEquipped={isEquipped}
                  userBalance={userBalance}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* Filters & Search */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input placeholder="Search items..." className="pl-10" />
        </div>
        {/* Add basic category filters later */}
      </div>

      {/* All Items Grid */}
      <section>
        <h2 className="text-xl font-semibold mb-4">All Items</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {allItems.map((item) => {
            const isOwned = ownedItemIds.has(item.id);
            const isEquipped =
              item.type === "BADGE"
                ? user?.equippedBadgeIds?.includes(item.id) || false
                : item.type === "BANNER"
                ? user?.equippedBannerId === item.id
                : user?.equippedBorderId === item.id;

            return (
              <ShopItemCard
                key={item.id}
                item={item}
                isOwned={isOwned}
                isEquipped={isEquipped}
                userBalance={user?.brainPoints || 0}
              />
            );
          })}
          {allItems.length === 0 && (
            <p className="text-muted-foreground col-span-full">
              No other items available.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
