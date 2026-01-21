"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { equipItem, unequipItem } from "../../shop/equip-actions";
import { setPrimaryBadge } from "../../shop/equip-actions";
import { toast } from "sonner";
import { useState } from "react";
import Image from "next/image";
import { IconLoader2, IconCheck, IconTrash } from "@tabler/icons-react";
import { UserBadge } from "@/components/cosmetics/UserBadge";
import {
  UsernameDisplay,
  type UsernameEffect,
} from "@/components/cosmetics/UsernameDisplay";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

export interface BadgeConfig {
  textColor?: string;
  outlineColor?: string;
  borderRadius?: string;
  borderColor?: string;
  borderSize?: string;
  effect?: string | string[];
  shadowColor?: string;
  glowColor?: string;
  badgeIcon?: string | null;
}

export interface InventoryItem {
  id: string;
  itemId: string;
  item: {
    id: string;
    name: string;
    type: "BADGE" | "BANNER" | "THEME" | "USERNAME_EFFECT" | "PET";
    imageUrl: string;
    badgeText?: string | null;
    badgeIcon?: string | null;
    badgeConfig?: BadgeConfig;
  };
}

interface CosmeticsTabProps {
  equippedBadges: Array<{
    id: string;
    name: string;
    imageUrl: string;
    badgeText?: string | null;
    badgeIcon?: string | null;
    badgeConfig?: BadgeConfig;
  }>;
  equippedBanner?: { id: string; name: string; imageUrl: string } | null;
  equippedTheme?: {
    id: string;
    name: string;
    imageUrl: string;
    badgeConfig?: BadgeConfig;
  } | null;
  usernameEffectConfig?: BadgeConfig | null;
  rawUsernameEffect?: string | null;
  equippedPet?: { id: string; name: string; imageUrl: string } | null;
  inventory: InventoryItem[];
}

export function CosmeticsTab({
  equippedBadges,
  equippedBanner,
  equippedTheme,
  usernameEffectConfig,
  rawUsernameEffect,
  equippedPet,
  inventory,
}: CosmeticsTabProps) {
  const [loadingItemId, setLoadingItemId] = useState<string | null>(null);

  const router = useRouter();

  const handleEquip = async (
    itemId: string,
    itemType: "BADGE" | "BANNER" | "THEME" | "USERNAME_EFFECT" | "PET",
  ) => {
    setLoadingItemId(itemId);
    try {
      const res = await equipItem(itemId, itemType);
      if ("error" in res) toast.error(res.error);
      else {
        toast.success("Item equipped!");
        router.refresh();
      }
    } catch {
      toast.error("Failed to equip item");
    } finally {
      setLoadingItemId(null);
    }
  };

  const handleUnequip = async (
    itemType: "BADGE" | "BANNER" | "THEME" | "USERNAME_EFFECT" | "PET",
    itemId?: string,
  ) => {
    setLoadingItemId(itemId ? `unequip-${itemId}` : `unequip-${itemType}`);
    try {
      const res = await unequipItem(itemType, itemId);
      if ("error" in res) toast.error(res.error);
      else {
        toast.success("Item unequipped!");
        router.refresh();
      }
    } catch {
      toast.error("Failed to unequip item");
    } finally {
      setLoadingItemId(null);
    }
  };

  const handleSetPrimary = async (badgeId: string) => {
    setLoadingItemId(`primary-${badgeId}`);
    try {
      const res = await setPrimaryBadge(badgeId);
      if ("error" in res) toast.error(res.error);
      else {
        toast.success("Primary badge updated!");
        router.refresh();
      }
    } catch {
      toast.error("Failed to set primary badge");
    } finally {
      setLoadingItemId(null);
    }
  };

  return (
    <div className="space-y-12">
      {/* Equipped Items Section */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary">
            Active Identity
          </h3>
          <div className="h-px flex-1 bg-primary/10" />
        </div>

        <div className="space-y-6">
          {/* Title Badges - Full width on top */}
          <Card className="bg-card/30 backdrop-blur-md border-primary/10 overflow-hidden">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                Title Badges
                <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-black">
                  {equippedBadges.length} / 5
                </span>
                <span className="ml-auto text-[10px] text-muted-foreground font-normal tracking-wide">
                  First badge is your{" "}
                  <span className="text-primary font-bold">Primary</span>
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                {[...Array(5)].map((_, index) => {
                  const badge = equippedBadges[index];
                  const isPrimary = index === 0;

                  return (
                    <div
                      key={index}
                      className={cn(
                        "group relative aspect-square rounded-2xl flex flex-col items-center justify-center p-3 transition-all duration-300",
                        badge
                          ? isPrimary
                            ? "bg-primary/10 border-2 border-primary/30 shadow-[0_0_15px_-3px_rgba(var(--primary),0.3)]"
                            : "bg-primary/5 border border-primary/20 shadow-lg shadow-primary/5"
                          : "bg-muted/30 border border-dashed border-muted-foreground/20",
                      )}
                    >
                      {isPrimary && badge && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-linear-to-r from-primary via-primary/80 to-primary text-primary-foreground text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full shadow-sm z-20 border border-white/10">
                          Primary
                        </div>
                      )}

                      <div className="flex-1 flex items-center justify-center w-full">
                        {badge ? (
                          <div
                            className={cn(
                              "transition-transform duration-300",
                              isPrimary ? "scale-125" : "scale-105",
                            )}
                          >
                            <UserBadge
                              badgeUrl={badge.imageUrl}
                              badgeText={badge.badgeText || undefined}
                              badgeIcon={badge.badgeIcon}
                              badgeConfig={badge.badgeConfig}
                            />
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-1 opacity-20">
                            <div className="size-6 rounded-full border-2 border-dashed border-current" />
                          </div>
                        )}
                      </div>

                      {badge && (
                        <div className="absolute -top-2 -right-2 flex gap-1 items-center opacity-0 group-hover:opacity-100 transition-all z-30">
                          {!isPrimary && (
                            <Button
                              size="icon"
                              variant="ghost"
                              className="size-7 rounded-full bg-primary text-white hover:bg-primary/90 hover:scale-110 shadow-lg"
                              onClick={() => handleSetPrimary(badge.id)}
                              disabled={loadingItemId === `primary-${badge.id}`}
                              title="Set as Primary"
                            >
                              {loadingItemId === `primary-${badge.id}` ? (
                                <IconLoader2 className="size-3 animate-spin" />
                              ) : (
                                <IconCheck className="size-3" />
                              )}
                            </Button>
                          )}
                          <Button
                            size="icon"
                            variant="ghost"
                            className="size-7 rounded-full bg-destructive text-white hover:bg-destructive/90 hover:scale-110 shadow-lg"
                            onClick={() => handleUnequip("BADGE", badge.id)}
                            disabled={loadingItemId === `unequip-${badge.id}`}
                            title="Unequip"
                          >
                            {loadingItemId === `unequip-${badge.id}` ? (
                              <IconLoader2 className="size-3 animate-spin" />
                            ) : (
                              <IconTrash className="size-3" />
                            )}
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Banner, Theme, Username Effect - Horizontal row below */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Banner */}
            <Card className="bg-card/30 backdrop-blur-md border-primary/10 overflow-hidden">
              <CardHeader className="p-4 pb-0">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                  Banner
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="size-16 relative bg-muted rounded-xl border border-primary/5 flex items-center justify-center overflow-hidden shrink-0">
                  {equippedBanner ? (
                    <Image
                      src={equippedBanner.imageUrl}
                      alt="Banner"
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="size-full bg-muted/50" />
                  )}
                </div>
                <div className="flex-1 truncate">
                  <p className="font-bold text-sm truncate">
                    {equippedBanner?.name || "No Banner"}
                  </p>
                  {equippedBanner && (
                    <button
                      onClick={() => handleUnequip("BANNER")}
                      className="text-[10px] font-black uppercase text-destructive hover:underline mt-1"
                      disabled={loadingItemId === "unequip-BANNER"}
                    >
                      {loadingItemId === "unequip-BANNER"
                        ? "Removing..."
                        : "Remove"}
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/30 backdrop-blur-md border-primary/10 overflow-hidden">
              <CardHeader className="p-4 pb-0">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                  Profile Theme
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="size-16 relative bg-muted rounded-xl border border-primary/5 flex items-center justify-center overflow-hidden shrink-0">
                  {equippedTheme ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="size-10 text-primary"
                    >
                      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
                      <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
                      <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
                      <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
                      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
                    </svg>
                  ) : (
                    <div className="size-full bg-muted/50" />
                  )}
                </div>
                <div className="flex-1 truncate">
                  <p className="font-bold text-sm truncate">
                    {equippedTheme?.name || "No Theme"}
                  </p>
                  {equippedTheme && (
                    <button
                      onClick={() => handleUnequip("THEME")}
                      className="text-[10px] font-black uppercase text-destructive hover:underline mt-1"
                      disabled={loadingItemId === "unequip-THEME"}
                    >
                      {loadingItemId === "unequip-THEME"
                        ? "Removing..."
                        : "Remove"}
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/30 backdrop-blur-md border-primary/10 overflow-hidden">
              <CardHeader className="p-4 pb-0">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                  Username Effect
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="size-16 relative bg-muted rounded-xl border border-primary/5 flex items-center justify-center overflow-hidden shrink-0">
                  {rawUsernameEffect || usernameEffectConfig ? (
                    <div className="scale-75 origin-center">
                      <UsernameDisplay
                        name="Aa"
                        effect={
                          rawUsernameEffect ||
                          (usernameEffectConfig as UsernameEffect)
                        }
                        className="text-xl font-black"
                      />
                    </div>
                  ) : (
                    <div className="size-full bg-muted/50" />
                  )}
                </div>
                <div className="flex-1 truncate">
                  <p className="font-bold text-sm truncate">
                    {rawUsernameEffect || usernameEffectConfig
                      ? "Effect Active"
                      : "No Effect"}
                  </p>
                  {(rawUsernameEffect || usernameEffectConfig) && (
                    <button
                      onClick={() => handleUnequip("USERNAME_EFFECT")}
                      className="text-[10px] font-black uppercase text-destructive hover:underline mt-1"
                      disabled={loadingItemId === "unequip-USERNAME_EFFECT"}
                    >
                      {loadingItemId === "unequip-USERNAME_EFFECT"
                        ? "Removing..."
                        : "Remove"}
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/30 backdrop-blur-md border-primary/10 overflow-hidden">
              <CardHeader className="p-4 pb-0">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                  Pet Companion
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="size-16 relative bg-muted rounded-xl border border-primary/5 flex items-center justify-center overflow-hidden shrink-0">
                  {equippedPet ? (
                    <>
                      <div className="absolute inset-0 bg-primary/10 blur-xl animate-pulse" />
                      <Image
                        src={equippedPet.imageUrl}
                        alt="Pet"
                        fill
                        className="object-contain p-2"
                      />
                    </>
                  ) : (
                    <div className="size-full bg-muted/50" />
                  )}
                </div>
                <div className="flex-1 truncate">
                  <p className="font-bold text-sm truncate">
                    {equippedPet?.name || "No Pet"}
                  </p>
                  {equippedPet && (
                    <button
                      onClick={() => handleUnequip("PET")}
                      className="text-[10px] font-black uppercase text-destructive hover:underline mt-1"
                      disabled={loadingItemId === "unequip-PET"}
                    >
                      {loadingItemId === "unequip-PET"
                        ? "Removing..."
                        : "Remove"}
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Inventory Section */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-black uppercase tracking-[0.2em] text-muted-foreground/70">
            Inventory Repository
          </h3>
          <div className="h-px flex-1 bg-muted/20" />
          <span className="text-[10px] font-black text-muted-foreground/40">
            {inventory.length} COLLECTIONS
          </span>
        </div>

        {inventory.length === 0 ? (
          <div className="py-20 text-center bg-card/10 rounded-4xl border border-dashed border-primary/10">
            <div className="inline-flex size-16 items-center justify-center rounded-full bg-muted mb-4">
              <IconTrash className="size-8 text-muted-foreground/20" />
            </div>
            <h4 className="text-lg font-bold">Your vault is empty</h4>
            <p className="text-muted-foreground text-sm">
              Visit the store to unlock unique profile cosmetics.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {(() => {
              // Group pets by itemId to show quantity
              const groupedInventory = inventory.reduce(
                (acc, invItem) => {
                  if (invItem.item.type === "PET") {
                    const existing = acc.find(
                      (item) => item.item.id === invItem.item.id,
                    );
                    if (existing) {
                      existing.quantity += 1;
                      existing.inventoryIds.push(invItem.id);
                    } else {
                      acc.push({
                        ...invItem,
                        quantity: 1,
                        inventoryIds: [invItem.id],
                      });
                    }
                  } else {
                    acc.push({
                      ...invItem,
                      quantity: 1,
                      inventoryIds: [invItem.id],
                    });
                  }
                  return acc;
                },
                [] as Array<
                  InventoryItem & { quantity: number; inventoryIds: string[] }
                >,
              );

              return [...groupedInventory]
                .sort((a, b) => {
                  const aIsEquipped =
                    (a.item.type === "BADGE" &&
                      equippedBadges.some((badge) => badge.id === a.item.id)) ||
                    (a.item.type === "BANNER" &&
                      equippedBanner?.id === a.item.id) ||
                    (a.item.type === "THEME" &&
                      equippedTheme?.id === a.item.id) ||
                    (a.item.type === "PET" && equippedPet?.id === a.item.id) ||
                    (a.item.type === "USERNAME_EFFECT" &&
                      (() => {
                        if (!rawUsernameEffect) return false;
                        try {
                          const parsed = JSON.parse(rawUsernameEffect);
                          if (
                            parsed &&
                            typeof parsed === "object" &&
                            parsed.effectId
                          ) {
                            return parsed.effectId === a.item.id;
                          }
                          return rawUsernameEffect === a.item.id;
                        } catch {
                          return rawUsernameEffect === a.item.id;
                        }
                      })());

                  const bIsEquipped =
                    (b.item.type === "BADGE" &&
                      equippedBadges.some((badge) => badge.id === b.item.id)) ||
                    (b.item.type === "BANNER" &&
                      equippedBanner?.id === b.item.id) ||
                    (b.item.type === "THEME" &&
                      equippedTheme?.id === b.item.id) ||
                    (b.item.type === "PET" && equippedPet?.id === b.item.id) ||
                    (b.item.type === "USERNAME_EFFECT" &&
                      (() => {
                        if (!rawUsernameEffect) return false;
                        try {
                          const parsed = JSON.parse(rawUsernameEffect);
                          if (
                            parsed &&
                            typeof parsed === "object" &&
                            parsed.effectId
                          ) {
                            return parsed.effectId === b.item.id;
                          }
                          return rawUsernameEffect === b.item.id;
                        } catch {
                          return rawUsernameEffect === b.item.id;
                        }
                      })());

                  if (aIsEquipped && !bIsEquipped) return -1;
                  if (!aIsEquipped && bIsEquipped) return 1;
                  return 0;
                })
                .map((invItem) => {
                  const isEquipped =
                    (invItem.item.type === "BADGE" &&
                      equippedBadges.some((b) => b.id === invItem.item.id)) ||
                    (invItem.item.type === "BANNER" &&
                      equippedBanner?.id === invItem.item.id) ||
                    (invItem.item.type === "THEME" &&
                      equippedTheme?.id === invItem.item.id) ||
                    (invItem.item.type === "PET" &&
                      equippedPet?.id === invItem.item.id) ||
                    (invItem.item.type === "USERNAME_EFFECT" &&
                      (() => {
                        if (!rawUsernameEffect) return false;
                        try {
                          const parsed = JSON.parse(rawUsernameEffect);
                          // Check new format: { effectId, config }
                          if (
                            parsed &&
                            typeof parsed === "object" &&
                            parsed.effectId
                          ) {
                            return parsed.effectId === invItem.item.id;
                          }
                          // Fallback for legacy format (raw item ID string)
                          return rawUsernameEffect === invItem.item.id;
                        } catch {
                          // If it's not JSON, it's a raw ID
                          return rawUsernameEffect === invItem.item.id;
                        }
                      })());

                  return (
                    <Card
                      key={invItem.id}
                      className={cn(
                        "group relative overflow-hidden transition-all duration-300 border-primary/5 hover:border-primary/20 bg-card/20 hover:bg-card/40 hover:-translate-y-1",
                        isEquipped && "ring-1 ring-primary/50 bg-primary/5",
                      )}
                    >
                      <CardContent className="p-4 flex flex-col h-full">
                        <div className="aspect-16/10 relative bg-muted/50 rounded-xl flex items-center justify-center mb-4 overflow-hidden">
                          {invItem.item.type === "BADGE" ? (
                            <div className="scale-125 transform group-hover:scale-150 transition-transform duration-500">
                              <UserBadge
                                badgeUrl={invItem.item.imageUrl}
                                badgeText={invItem.item.badgeText || undefined}
                                badgeConfig={invItem.item.badgeConfig}
                                badgeIcon={invItem.item.badgeIcon}
                              />
                            </div>
                          ) : invItem.item.type === "USERNAME_EFFECT" ? (
                            <div className="flex flex-col items-center justify-center p-4 text-center w-full h-full group-hover:scale-110 transition-transform duration-500">
                              <UsernameDisplay
                                name="User Name"
                                effect={
                                  invItem.item.badgeConfig as UsernameEffect
                                }
                                className="text-lg font-bold px-2 py-1"
                              />
                            </div>
                          ) : invItem.item.type === "THEME" ? (
                            <div className="flex items-center justify-center w-full h-full group-hover:scale-110 transition-transform duration-500">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="size-12 text-primary"
                              >
                                <circle
                                  cx="13.5"
                                  cy="6.5"
                                  r=".5"
                                  fill="currentColor"
                                />
                                <circle
                                  cx="17.5"
                                  cy="10.5"
                                  r=".5"
                                  fill="currentColor"
                                />
                                <circle
                                  cx="8.5"
                                  cy="7.5"
                                  r=".5"
                                  fill="currentColor"
                                />
                                <circle
                                  cx="6.5"
                                  cy="12.5"
                                  r=".5"
                                  fill="currentColor"
                                />
                                <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
                              </svg>
                            </div>
                          ) : invItem.item.type === "PET" ? (
                            <div className="relative w-full h-full p-4 transition-all duration-700 group-hover:scale-110">
                              <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full scale-75 animate-pulse" />
                              <Image
                                src={invItem.item.imageUrl}
                                alt={invItem.item.name}
                                fill
                                className="object-contain drop-shadow-2xl z-10"
                              />
                            </div>
                          ) : (
                            <Image
                              src={invItem.item.imageUrl}
                              alt={invItem.item.name}
                              fill
                              className="object-contain p-4 group-hover:scale-110 transition-transform duration-500"
                            />
                          )}

                          {isEquipped && (
                            <div className="absolute inset-0 bg-primary/10 backdrop-blur-[2px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                              <Badge className="bg-primary text-primary-foreground font-black px-4 py-1.5 shadow-xl">
                                EQUIPPED
                              </Badge>
                            </div>
                          )}

                          {/* Quantity Badge for Pets */}
                          {invItem.item.type === "PET" &&
                            invItem.quantity > 1 && (
                              <div className="absolute top-2 right-2 bg-primary text-primary-foreground text-xs font-black px-2 py-1 rounded-full shadow-lg border-2 border-background">
                                x{invItem.quantity}
                              </div>
                            )}
                        </div>

                        <div className="flex-1 space-y-4">
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              <p className="text-xs font-black uppercase tracking-tighter text-primary/60">
                                {invItem.item.type}
                              </p>
                              <h4 className="font-bold text-base leading-none mt-0.5">
                                {invItem.item.name}
                              </h4>
                            </div>
                            {isEquipped && (
                              <div className="size-6 rounded-full bg-primary/20 flex items-center justify-center border border-primary/20">
                                <IconCheck className="size-3 text-primary" />
                              </div>
                            )}
                          </div>

                          <Button
                            size="sm"
                            variant={isEquipped ? "secondary" : "default"}
                            className={cn(
                              "w-full font-black uppercase text-[10px] tracking-widest transition-all duration-300",
                              !isEquipped &&
                                "hover:shadow-lg hover:shadow-primary/25",
                            )}
                            onClick={() =>
                              isEquipped
                                ? handleUnequip(
                                    invItem.item.type,
                                    invItem.item.type === "BADGE"
                                      ? invItem.item.id
                                      : undefined,
                                  )
                                : handleEquip(
                                    invItem.item.id,
                                    invItem.item.type,
                                  )
                            }
                            disabled={
                              loadingItemId === invItem.item.id ||
                              (invItem.item.type === "BADGE" &&
                                loadingItemId ===
                                  `unequip-${invItem.item.id}`) ||
                              (invItem.item.type !== "BADGE" &&
                                loadingItemId ===
                                  `unequip-${invItem.item.type}`)
                            }
                          >
                            {loadingItemId === invItem.item.id ||
                            (invItem.item.type === "BADGE" &&
                              loadingItemId === `unequip-${invItem.item.id}`) ||
                            (invItem.item.type !== "BADGE" &&
                              loadingItemId ===
                                `unequip-${invItem.item.type}`) ? (
                              <IconLoader2 className="mr-2 size-3 animate-spin" />
                            ) : isEquipped ? (
                              "Unequip"
                            ) : (
                              "Equip"
                            )}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                });
            })()}
          </div>
        )}
      </section>
    </div>
  );
}
