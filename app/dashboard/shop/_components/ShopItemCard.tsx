"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { purchaseItem } from "../actions";
import { equipItem, unequipItem } from "../equip-actions";
import { toast } from "sonner";
import { useState } from "react";
import Image from "next/image";
import { IconLoader2, IconCheck } from "@tabler/icons-react";
import { PurchaseDialog } from "./PurchaseDialog";
import { cn } from "@/lib/utils";
import { UserBadge, type BadgeConfig } from "@/components/cosmetics/UserBadge";

interface ShopItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string;
  type: "BADGE" | "BANNER" | "THEME" | "USERNAME_EFFECT";
  badgeText?: string | null;
  badgeIcon?: string | null;
  badgeConfig?: BadgeConfig;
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

  const isBadge = item.type === "BADGE";
  const isNameEffect = item.type === "USERNAME_EFFECT";
  const config = item.badgeConfig; // No cast needed now

  return (
    <>
      <Card
        className={cn(
          "group relative flex flex-col overflow-hidden transition-all duration-500 h-full",
          "bg-card/30 backdrop-blur-md border-primary/5 hover:border-primary/20",
          "rounded-3xl hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-1",
          isFeatured && "ring-1 ring-primary/30 bg-primary/5"
        )}
      >
        <div className="aspect-video relative flex items-center justify-center bg-muted/20 overflow-hidden">
          {/* Subtle Background Pattern */}
          <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity duration-700 bg-[radial-gradient(circle_at_center,var(--primary)_0%,transparent_100%)]" />

          {/* Floating Price Badge */}
          <div className="absolute top-3 right-3 z-20">
            <div className="bg-background/80 backdrop-blur-xl border border-primary/20 px-3 py-1.5 rounded-2xl shadow-xl flex items-center gap-1.5">
              <div className="size-2 rounded-full bg-primary animate-pulse" />
              <span className="font-black text-[10px] tracking-tight text-foreground uppercase">
                {item.price} BP
              </span>
            </div>
          </div>

          <div className="absolute top-3 left-3 z-20 flex flex-col gap-2">
            {isOwned && (
              <Badge className="bg-emerald-500/90 backdrop-blur-md border-none shadow-lg shadow-emerald-500/10 text-[9px] uppercase font-black px-2 py-0.5 rounded-lg">
                Owned
              </Badge>
            )}
            {isFeatured && (
              <Badge className="bg-linear-to-r from-amber-400 to-orange-500 border-none shadow-lg shadow-orange-500/10 text-[9px] uppercase font-black px-2 py-0.5 rounded-lg">
                Featured
              </Badge>
            )}
          </div>

          {isBadge ? (
            <div className="scale-125 transform transition-all duration-700 group-hover:scale-150">
              <UserBadge
                badgeUrl={item.imageUrl}
                badgeText={item.badgeText || undefined}
                badgeIcon={item.badgeIcon}
                badgeConfig={item.badgeConfig}
              />
            </div>
          ) : isNameEffect ? (
            <div className="flex flex-col items-center justify-center p-4 text-center w-full h-full group-hover:scale-110 transition-transform duration-500">
              <span
                className={cn(
                  "text-xl font-bold px-2 py-1",
                  config?.effectType === "rgb" &&
                    "bg-linear-to-r from-red-500 via-green-500 to-blue-500 bg-clip-text text-transparent animate-gradient-x",
                  config?.effectType === "glitch" &&
                    "animate-pulse text-red-500 font-mono",
                  config?.effectType === "fire" &&
                    "text-orange-500 animate-pulse"
                  // Add other mappings as needed
                )}
                style={{
                  fontFamily: config?.fontFamily || "inherit",
                  fontSize: config?.fontSize || "1.2rem",
                  color:
                    config?.effectType === "rgb"
                      ? undefined
                      : config?.color || item.imageUrl,
                }}
              >
                User Name
              </span>
              <span className="text-[10px] text-muted-foreground uppercase tracking-widest mt-2">
                {item.name} Style
              </span>
            </div>
          ) : (
            <div className="relative w-full h-full p-8 transition-all duration-700 group-hover:scale-110">
              <Image
                src={item.imageUrl}
                alt={item.name}
                fill
                className="object-contain drop-shadow-2xl"
              />
            </div>
          )}
        </div>

        <div className="p-5 flex flex-col flex-1">
          <div className="space-y-1.5 mb-4">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-black tracking-tight group-hover:text-primary transition-colors line-clamp-1 uppercase">
                {item.name}
              </h3>
              <div className="h-px flex-1 bg-linear-to-r from-primary/20 to-transparent" />
            </div>
            <p className="text-[11px] leading-relaxed text-muted-foreground line-clamp-2 italic">
              {item.description ||
                "Transform your profile with this exclusive cosmetic enhancement."}
            </p>
          </div>

          <div className="mt-auto flex items-center gap-3">
            {isOwned ? (
              <Button
                size="sm"
                className={cn(
                  "flex-1 h-9 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all duration-500 border-none",
                  isEquipped
                    ? "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                    : "bg-primary text-primary-foreground hover:shadow-lg hover:shadow-primary/30"
                )}
                onClick={handleEquip}
                disabled={isLoading}
              >
                {isLoading ? (
                  <IconLoader2 className="size-3 animate-spin" />
                ) : isEquipped ? (
                  <>
                    <IconCheck className="mr-1.5 size-3" />
                    Equipped
                  </>
                ) : (
                  "Equip Now"
                )}
              </Button>
            ) : (
              <Button
                size="sm"
                className="flex-1 h-9 rounded-xl font-black text-[10px] uppercase tracking-widest bg-foreground text-background hover:bg-foreground/80 transition-all duration-500 shadow-xl"
                onClick={handleBuyClick}
                disabled={isLoading}
              >
                {isLoading ? (
                  <IconLoader2 className="size-3 animate-spin mr-1.5" />
                ) : null}
                Purchase Item
              </Button>
            )}
          </div>
        </div>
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
