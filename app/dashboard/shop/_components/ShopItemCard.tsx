"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { purchaseItem } from "../actions";
import { equipItem, unequipItem } from "../equip-actions";
import { toast } from "sonner";
import { useState } from "react";
import Image from "next/image";
import { IconLoader2, IconCheck } from "@tabler/icons-react";
import { PurchaseDialog } from "./PurchaseDialog";

interface ShopItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string;
  type: "BADGE" | "BANNER" | "BORDER";
  badgeText?: string | null;
}

interface ShopItemCardProps {
  item: ShopItem;
  isFeatured?: boolean;
  isOwned?: boolean;
  isEquipped?: boolean;
  userBalance: number;
}

export function ShopItemCard({
  item,
  isFeatured = false,
  isOwned = false,
  isEquipped = false,
  userBalance,
}: ShopItemCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false);

  const handleBuyClick = () => {
    setShowPurchaseDialog(true);
  };

  const handleConfirmPurchase = async () => {
    setShowPurchaseDialog(false);
    setIsLoading(true);
    try {
      const res = await purchaseItem(item.id);
      if ("error" in res) toast.error(res.error);
      else toast.success("Item purchased successfully!");
    } catch {
      toast.error("Failed to purchase");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEquip = async () => {
    setIsLoading(true);
    try {
      const res = isEquipped
        ? await unequipItem(
            item.type,
            item.type === "BADGE" ? item.id : undefined
          )
        : await equipItem(item.id, item.type);
      if ("error" in res) toast.error(res.error);
      else toast.success(isEquipped ? "Item unequipped" : "Item equipped!");
    } catch {
      toast.error("Failed to equip item");
    } finally {
      setIsLoading(false);
    }
  };

  if (isFeatured) {
    return (
      <>
        <Card className="overflow-hidden border-primary/20 bg-primary/5 h-full flex flex-col">
          <div className="aspect-video relative bg-muted/50 flex items-center justify-center">
            {isOwned && (
              <Badge className="absolute top-2 right-2 bg-green-600">
                Owned
              </Badge>
            )}
            {item.imageUrl.startsWith("#") ? (
              <div
                className="px-4 py-2 rounded-full text-sm font-bold text-white"
                style={{
                  backgroundColor: item.imageUrl,
                  textShadow:
                    "0 0 2px rgba(0,0,0,0.8), 0 0 4px rgba(0,0,0,0.6)",
                }}
              >
                {item.badgeText || "Badge"}
              </div>
            ) : (
              <Image
                src={item.imageUrl}
                alt={item.name}
                fill
                className="object-cover"
              />
            )}
          </div>
          <CardHeader>
            <CardTitle className="flex justify-between items-center">
              {item.name}
              <span className="text-sm bg-background px-2 py-1 rounded border font-bold text-primary">
                {item.price} BP
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="mt-auto">
            <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
              {item.description}
            </p>
            {isOwned ? (
              <Button
                className="w-full font-bold"
                onClick={handleEquip}
                disabled={isLoading}
                variant={isEquipped ? "secondary" : "default"}
              >
                {isLoading && (
                  <IconLoader2 className="mr-2 size-4 animate-spin" />
                )}
                {isEquipped && <IconCheck className="mr-2 size-4" />}
                {isEquipped ? "Equipped" : "Equip"}
              </Button>
            ) : (
              <Button
                className="w-full font-bold"
                onClick={handleBuyClick}
                disabled={isLoading}
              >
                {isLoading && (
                  <IconLoader2 className="mr-2 size-4 animate-spin" />
                )}
                Purchase
              </Button>
            )}
          </CardContent>
        </Card>

        <PurchaseDialog
          open={showPurchaseDialog}
          onOpenChange={setShowPurchaseDialog}
          onConfirm={handleConfirmPurchase}
          item={item}
          userBalance={userBalance}
        />
      </>
    );
  }

  return (
    <>
      <Card className="h-full flex flex-col">
        <div className="aspect-video relative bg-muted/50 flex items-center justify-center">
          {isOwned && (
            <Badge className="absolute top-2 right-2 bg-green-600">Owned</Badge>
          )}
          {item.imageUrl.startsWith("#") ? (
            <div
              className="px-3 py-1 rounded-full text-xs font-bold text-white"
              style={{
                backgroundColor: item.imageUrl,
                textShadow: "0 0 2px rgba(0,0,0,0.8), 0 0 4px rgba(0,0,0,0.6)",
              }}
            >
              {item.badgeText || "Badge"}
            </div>
          ) : (
            <Image
              src={item.imageUrl}
              alt={item.name}
              fill
              className="object-contain p-4"
            />
          )}
        </div>
        <CardHeader className="p-4">
          <CardTitle className="text-lg truncate">{item.name}</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 mt-auto">
          <div className="flex justify-between items-center gap-2">
            <span className="font-bold text-primary">{item.price} BP</span>
            {isOwned ? (
              <Button
                size="sm"
                onClick={handleEquip}
                disabled={isLoading}
                variant={isEquipped ? "secondary" : "outline"}
              >
                {isLoading ? (
                  <IconLoader2 className="size-4 animate-spin" />
                ) : isEquipped ? (
                  <>
                    <IconCheck className="mr-1 size-3" />
                    Equipped
                  </>
                ) : (
                  "Equip"
                )}
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={handleBuyClick}
                disabled={isLoading}
              >
                {isLoading ? (
                  <IconLoader2 className="size-4 animate-spin" />
                ) : (
                  "Buy"
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <PurchaseDialog
        open={showPurchaseDialog}
        onOpenChange={setShowPurchaseDialog}
        onConfirm={handleConfirmPurchase}
        item={item}
        userBalance={userBalance}
      />
    </>
  );
}
