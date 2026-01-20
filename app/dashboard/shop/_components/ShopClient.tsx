"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Search,
  Sparkles,
  Shield,
  Image as ImageIcon,
  LayoutGrid,
  Gift,
} from "lucide-react";
import { ShopItemCard } from "./ShopItemCard";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { BadgeConfig } from "@/components/cosmetics/UserBadge";

export interface ShopItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string;
  type: "BADGE" | "BANNER" | "THEME" | "USERNAME_EFFECT" | "PET" | "PET_PACK";
  badgeText?: string | null;
  badgeIcon?: string | null;
  badgeConfig?: BadgeConfig;
  packContent?: unknown; // Keep as unknown or specific type if needed
  isFeatured: boolean;
}

interface ShopClientProps {
  items: ShopItem[];
  user: {
    brainPoints: number;
    equippedBadgeIds: string[];
    equippedBannerId: string | null;
    equippedProfileTheme: string | null;
    usernameEffect: string | null;
    equippedPetId: string | null;
  };
  ownedItemIds: Set<string>;
}

const CATEGORIES = [
  { id: "ALL", name: "All Items", icon: LayoutGrid },
  { id: "BADGE", name: "Badges", icon: Shield },
  { id: "BANNER", name: "Banners", icon: ImageIcon },
  { id: "USERNAME_EFFECT", name: "Name Effects", icon: Sparkles },

  { id: "THEME", name: "Themes", icon: LayoutGrid },
  { id: "PET_PACK", name: "Pets", icon: Gift },
];

export function ShopClient({ items, user, ownedItemIds }: ShopClientProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "ALL" || item.type === category;
    return matchesSearch && matchesCategory;
  });

  const featuredItems = filteredItems.filter((item) => item.isFeatured);
  const regularItems = filteredItems.filter((item) => !item.isFeatured);

  return (
    <div className="space-y-8 pb-12">
      {/* Header & Categories */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-card/30 p-6 rounded-2xl border border-primary/10 backdrop-blur-md">
        <div className="space-y-4 flex-1">
          <div className="flex items-center gap-2">
            <Sparkles className="size-5 text-primary animate-pulse" />
            <h2 className="text-sm font-black uppercase tracking-[0.2em] text-primary/70">
              Storefront
            </h2>
          </div>
          <div className="relative max-w-xl w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search unique cosmetics..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-background/50 border-primary/10 focus:border-primary/30 h-11"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = category === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 border",
                  isActive
                    ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20 scale-105"
                    : "bg-background/50 text-muted-foreground border-primary/10 hover:border-primary/30 hover:bg-background/80",
                )}
              >
                <Icon className="size-4" />
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="popLayout">
        {/* Featured Section */}
        {featuredItems.length > 0 && (
          <motion.section
            key="featured-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-3">
              <Sparkles className="size-5 text-primary animate-pulse" />
              <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary/70">
                Featured Items
              </h3>
              <div className="h-px flex-1 bg-linear-to-r from-primary/20 to-transparent" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 gap-6">
              {featuredItems.map((item) => {
                const isOwned = ownedItemIds.has(item.id);
                const isEquipped =
                  item.type === "BADGE"
                    ? user.equippedBadgeIds.includes(item.id)
                    : item.type === "BANNER"
                      ? user.equippedBannerId === item.id
                      : item.type === "THEME"
                        ? user.equippedProfileTheme === item.id
                        : item.type === "USERNAME_EFFECT"
                          ? (() => {
                              if (!user.usernameEffect) return false;
                              try {
                                const parsed = JSON.parse(user.usernameEffect);
                                if (
                                  parsed &&
                                  typeof parsed === "object" &&
                                  parsed.effectId
                                ) {
                                  return parsed.effectId === item.id;
                                }
                                return user.usernameEffect === item.id;
                              } catch {
                                return user.usernameEffect === item.id;
                              }
                            })()
                          : item.type === "PET"
                            ? user.equippedPetId === item.id
                            : false;

                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                  >
                    <ShopItemCard
                      item={item}
                      isOwned={isOwned}
                      isEquipped={isEquipped}
                      userBalance={user.brainPoints}
                      isFeatured={true}
                    />
                  </motion.div>
                );
              })}
            </div>
          </motion.section>
        )}

        {/* Regular Items */}
        <motion.section key="regular-section" layout className="space-y-4 pt-4">
          {regularItems.length > 0 ? (
            <>
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-linear-to-r from-transparent via-primary/10 to-transparent" />
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground/50 whitespace-nowrap">
                  Marketplace
                </h3>
                <div className="h-px flex-1 bg-linear-to-r from-transparent via-primary/10 to-transparent" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 gap-6">
                {regularItems.map((item) => {
                  const isOwned = ownedItemIds.has(item.id);
                  const isEquipped =
                    item.type === "BADGE"
                      ? user.equippedBadgeIds.includes(item.id)
                      : item.type === "BANNER"
                        ? user.equippedBannerId === item.id
                        : item.type === "THEME"
                          ? user.equippedProfileTheme === item.id
                          : item.type === "USERNAME_EFFECT"
                            ? (() => {
                                if (!user.usernameEffect) return false;
                                try {
                                  const parsed = JSON.parse(
                                    user.usernameEffect,
                                  );
                                  if (
                                    parsed &&
                                    typeof parsed === "object" &&
                                    parsed.effectId
                                  ) {
                                    return parsed.effectId === item.id;
                                  }
                                  return user.usernameEffect === item.id;
                                } catch {
                                  return user.usernameEffect === item.id;
                                }
                              })()
                            : item.type === "PET"
                              ? user.equippedPetId === item.id
                              : false;

                  return (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <ShopItemCard
                        item={item as ShopItem}
                        isOwned={isOwned}
                        isEquipped={isEquipped}
                        userBalance={user.brainPoints}
                      />
                    </motion.div>
                  );
                })}
              </div>
            </>
          ) : (
            featuredItems.length === 0 && (
              <div className="text-center py-20 bg-card/20 rounded-3xl border border-dashed border-primary/20">
                <div className="inline-flex size-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                  <Search className="size-8 text-primary/40" />
                </div>
                <h3 className="text-xl font-bold">No items found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search or category filters.
                </p>
              </div>
            )
          )}
        </motion.section>
      </AnimatePresence>
    </div>
  );
}
