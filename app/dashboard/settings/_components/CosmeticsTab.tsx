"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { equipItem, unequipItem } from "../../shop/equip-actions";
import { toast } from "sonner";
import { useState } from "react";
import Image from "next/image";
import { IconLoader2, IconCheck } from "@tabler/icons-react";

interface InventoryItem {
  id: string;
  itemId: string;
  item: {
    id: string;
    name: string;
    type: "BADGE" | "BANNER" | "BORDER";
    imageUrl: string;
    badgeText?: string | null;
  };
}

interface CosmeticsTabProps {
  equippedBadges: Array<{
    id: string;
    name: string;
    imageUrl: string;
    badgeText?: string | null;
  }>;
  equippedBanner?: { id: string; name: string; imageUrl: string } | null;
  equippedBorder?: { id: string; name: string; imageUrl: string } | null;
  inventory: InventoryItem[];
}

export function CosmeticsTab({
  equippedBadges,
  equippedBanner,
  equippedBorder,
  inventory,
}: CosmeticsTabProps) {
  const [loadingItemId, setLoadingItemId] = useState<string | null>(null);

  const handleEquip = async (
    itemId: string,
    itemType: "BADGE" | "BANNER" | "BORDER"
  ) => {
    setLoadingItemId(itemId);
    try {
      const res = await equipItem(itemId, itemType);
      if ("error" in res) toast.error(res.error);
      else toast.success("Item equipped!");
    } catch {
      toast.error("Failed to equip item");
    } finally {
      setLoadingItemId(null);
    }
  };

  const handleUnequip = async (
    itemType: "BADGE" | "BANNER" | "BORDER",
    itemId?: string
  ) => {
    setLoadingItemId(itemId ? `unequip-${itemId}` : `unequip-${itemType}`);
    try {
      const res = await unequipItem(itemType, itemId);
      if ("error" in res) toast.error(res.error);
      else toast.success("Item unequipped!");
    } catch {
      toast.error("Failed to unequip item");
    } finally {
      setLoadingItemId(null);
    }
  };

  const renderItemPreview = (imageUrl: string, badgeText?: string | null) => {
    if (imageUrl.startsWith("#")) {
      return (
        <div
          className="px-3 py-1 rounded-full text-xs font-bold text-white"
          style={{
            backgroundColor: imageUrl,
            textShadow: "0 0 2px rgba(0,0,0,0.8), 0 0 4px rgba(0,0,0,0.6)",
          }}
        >
          {badgeText || "Badge"}
        </div>
      );
    }
    return (
      <Image src={imageUrl} alt="Item" fill className="object-contain p-2" />
    );
  };

  return (
    <div className="space-y-8">
      {/* Equipped Items Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Equipped Items</h3>

        {/* Title Badges - 5 slots */}
        <div className="mb-6">
          <h4 className="text-sm font-medium mb-3">
            Title Badges ({equippedBadges.length}/5)
          </h4>
          <div className="grid grid-cols-5 gap-3">
            {[...Array(5)].map((_, index) => {
              const badge = equippedBadges[index];
              return (
                <Card key={index} className="relative">
                  <CardContent className="p-3">
                    <div className="aspect-square relative bg-muted rounded flex items-center justify-center mb-2">
                      {badge ? (
                        renderItemPreview(badge.imageUrl, badge.badgeText)
                      ) : (
                        <p className="text-muted-foreground text-xs">Empty</p>
                      )}
                    </div>
                    {badge && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full text-xs"
                        onClick={() => handleUnequip("BADGE", badge.id)}
                        disabled={loadingItemId === `unequip-${badge.id}`}
                      >
                        {loadingItemId === `unequip-${badge.id}` && (
                          <IconLoader2 className="mr-1 size-3 animate-spin" />
                        )}
                        Remove
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Banner and Border */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Banner */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Profile Banner</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="aspect-square relative bg-muted rounded flex items-center justify-center mb-4">
                {equippedBanner ? (
                  renderItemPreview(equippedBanner.imageUrl)
                ) : (
                  <p className="text-muted-foreground text-sm">None</p>
                )}
              </div>
              {equippedBanner && (
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full"
                  onClick={() => handleUnequip("BANNER")}
                  disabled={loadingItemId === "unequip-BANNER"}
                >
                  {loadingItemId === "unequip-BANNER" && (
                    <IconLoader2 className="mr-2 size-3 animate-spin" />
                  )}
                  Unequip
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Avatar Border */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Avatar Border</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="aspect-square relative bg-muted rounded flex items-center justify-center mb-4">
                {equippedBorder ? (
                  renderItemPreview(equippedBorder.imageUrl)
                ) : (
                  <p className="text-muted-foreground text-sm">None</p>
                )}
              </div>
              {equippedBorder && (
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full"
                  onClick={() => handleUnequip("BORDER")}
                  disabled={loadingItemId === "unequip-BORDER"}
                >
                  {loadingItemId === "unequip-BORDER" && (
                    <IconLoader2 className="mr-2 size-3 animate-spin" />
                  )}
                  Unequip
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Inventory Section */}
      <div>
        <h3 className="text-lg font-semibold mb-4">
          Your Inventory ({inventory.length})
        </h3>
        {inventory.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              You don&apos;t own any cosmetic items yet. Visit the shop to
              purchase some!
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {inventory.map((invItem) => {
              const isEquipped =
                (invItem.item.type === "BADGE" &&
                  equippedBadges.some((b) => b.id === invItem.item.id)) ||
                (invItem.item.type === "BANNER" &&
                  equippedBanner?.id === invItem.item.id) ||
                (invItem.item.type === "BORDER" &&
                  equippedBorder?.id === invItem.item.id);

              return (
                <Card key={invItem.id} className="relative">
                  {isEquipped && (
                    <Badge className="absolute top-2 right-2 bg-primary z-10">
                      <IconCheck className="size-3" />
                    </Badge>
                  )}
                  <CardContent className="p-4">
                    <div className="aspect-square relative bg-muted rounded flex items-center justify-center mb-2">
                      {renderItemPreview(
                        invItem.item.imageUrl,
                        invItem.item.badgeText
                      )}
                    </div>
                    <p className="text-sm font-medium truncate mb-2">
                      {invItem.item.name}
                    </p>
                    <Button
                      size="sm"
                      variant={isEquipped ? "secondary" : "outline"}
                      className="w-full"
                      onClick={() =>
                        isEquipped
                          ? handleUnequip(
                              invItem.item.type,
                              invItem.item.type === "BADGE"
                                ? invItem.item.id
                                : undefined
                            )
                          : handleEquip(invItem.item.id, invItem.item.type)
                      }
                      disabled={
                        loadingItemId === invItem.item.id ||
                        (invItem.item.type === "BADGE" &&
                          loadingItemId === `unequip-${invItem.item.id}`) ||
                        (invItem.item.type !== "BADGE" &&
                          loadingItemId === `unequip-${invItem.item.type}`)
                      }
                    >
                      {(loadingItemId === invItem.item.id ||
                        (invItem.item.type === "BADGE" &&
                          loadingItemId === `unequip-${invItem.item.id}`) ||
                        (invItem.item.type !== "BADGE" &&
                          loadingItemId ===
                            `unequip-${invItem.item.type}`)) && (
                        <IconLoader2 className="mr-2 size-3 animate-spin" />
                      )}
                      {isEquipped ? "Unequip" : "Equip"}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
