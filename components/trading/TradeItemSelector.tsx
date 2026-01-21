"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { TradeItem } from "@/app/dashboard/social/types";
import {
  IconSearch,
  IconPlus,
  IconMinus,
  IconBox,
  IconPalette,
} from "@tabler/icons-react";
import NextImage from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface TradeItemSelectorProps {
  items: TradeItem[];
  selectedItems: TradeItem[];
  onSelectItem: (item: TradeItem) => void;
  onRemoveItem: (item: TradeItem) => void;
  title: string;
  emptyMessage?: string;
  maxItems?: number;
  readOnly?: boolean;
}

const getSafeImage = (url: string | null | undefined) => {
  if (
    !url ||
    typeof url !== "string" ||
    url.trim() === "" ||
    url === "null" ||
    url === "undefined" ||
    url.includes("placeholder.png")
  ) {
    return null;
  }
  const trimmed = url.trim();
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("http") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }
  return `/${trimmed}`;
};

function RenderItemImage({
  item,
  className,
}: {
  item: TradeItem;
  className?: string;
}) {
  if (item.type === "THEME") {
    return (
      <div
        className={cn(
          "size-full flex flex-col items-center justify-center bg-linear-to-br from-amber-500/20 to-orange-500/20 rounded-lg border border-amber-500/20 shadow-inner",
          className,
        )}
      >
        <IconPalette className="size-8 text-amber-500 animate-pulse" />
        <span className="text-[8px] font-black uppercase text-amber-500/80 mt-1 tracking-tighter">
          Theme
        </span>
      </div>
    );
  }

  if (item.type === "USERNAME_EFFECT") {
    return (
      <div
        className={cn(
          "size-full flex flex-col items-center justify-center bg-linear-to-br from-purple-500/20 to-pink-500/20 rounded-lg border border-purple-500/20 shadow-inner p-1",
          className,
        )}
      >
        <div className="text-[10px] font-black uppercase italic text-transparent bg-clip-text bg-linear-to-r from-purple-400 via-pink-400 to-purple-400 animate-gradient-x text-center leading-tight">
          {item.name}
        </div>
        <span className="text-[6px] font-black uppercase text-purple-400/80 mt-1 tracking-widest leading-none">
          User Effect
        </span>
      </div>
    );
  }

  if (item.type === "BADGE") {
    return (
      <div
        className={cn(
          "size-full flex flex-col items-center justify-center p-2 text-center bg-linear-to-br from-primary/20 to-primary/5 rounded-lg border border-primary/20 shadow-inner",
          className,
        )}
      >
        <div className="text-[10px] font-black uppercase italic leading-tight text-primary wrap-break-word px-1 drop-shadow-[0_1.2px_1.2px_rgba(0,0,0,0.8)]">
          {item.badgeText || item.name}
        </div>
      </div>
    );
  }

  if (item.type === "TITLE") {
    return (
      <div
        className={cn(
          "size-full flex flex-col items-center justify-center bg-linear-to-br from-blue-500/20 to-cyan-500/20 rounded-lg border border-blue-500/20 shadow-inner p-1",
          className,
        )}
      >
        <div className="text-[9px] font-black uppercase italic text-blue-400 text-center leading-tight drop-shadow-sm">
          {item.name}
        </div>
        <span className="text-[6px] font-black uppercase text-blue-400/80 mt-1 tracking-[0.2em] leading-none">
          Title
        </span>
      </div>
    );
  }

  if (item.type === "AVATAR_BORDER") {
    return (
      <div
        className={cn(
          "size-full flex flex-col items-center justify-center bg-linear-to-br from-indigo-500/20 to-blue-500/20 rounded-lg border border-indigo-500/20 shadow-inner p-1",
          className,
        )}
      >
        <div className="size-16 rounded-full border-4 border-indigo-400/30 flex items-center justify-center">
          <div className="size-10 rounded-full bg-indigo-400/10" />
        </div>
        <span className="text-[6px] font-black uppercase text-indigo-400/80 mt-1 tracking-widest leading-none">
          Border
        </span>
      </div>
    );
  }

  if (item.type === "AVATAR_BANNER") {
    return (
      <div
        className={cn(
          "size-full flex flex-col items-center justify-center bg-linear-to-br from-emerald-500/20 to-teal-500/20 rounded-lg border border-emerald-500/20 shadow-inner p-1",
          className,
        )}
      >
        <div className="w-16 h-8 bg-emerald-400/20 rounded-md border border-emerald-400/30 flex items-center justify-center">
          <div className="w-12 h-1 bg-emerald-400/40 rounded-full" />
        </div>
        <span className="text-[6px] font-black uppercase text-emerald-400/80 mt-2 tracking-widest leading-none">
          Banner
        </span>
      </div>
    );
  }

  const safeUrl = getSafeImage(item.imageUrl);

  if (safeUrl) {
    return (
      <NextImage
        src={safeUrl}
        alt={item.name}
        fill
        className={cn("object-contain p-2", className)}
        unoptimized={!safeUrl.startsWith("http")}
      />
    );
  }

  return (
    <NextImage
      src="/placeholder.png"
      alt={item.name}
      fill
      className={cn("object-contain p-2 opacity-20 grayscale", className)}
    />
  );
}

export function TradeItemSelector({
  items,
  selectedItems,
  onSelectItem,
  onRemoveItem,
  title,
  emptyMessage = "No items found",
  maxItems = 9,
  readOnly = false,
}: TradeItemSelectorProps) {
  const [search, setSearch] = useState("");

  const filteredItems = items.filter(
    (item) =>
      item.name.toLowerCase().includes(search.toLowerCase()) &&
      !selectedItems.some((s) => s.inventoryId === item.inventoryId),
  );

  const totalValue = selectedItems.reduce((acc, item) => acc + item.value, 0);

  return (
    <div className="flex flex-col h-full space-y-4 text-left">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
          <IconBox className="size-4 text-primary/60" />
          {title}
        </h3>
        <Badge
          variant="secondary"
          className="bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
        >
          Value: {totalValue.toLocaleString()} BP
        </Badge>
      </div>

      {/* Selected Items Grid */}
      <div className="grid grid-cols-3 gap-3 p-4 bg-muted/30 rounded-2xl border border-dashed border-primary/20 min-h-[160px]">
        {selectedItems.length < maxItems &&
          (readOnly ? (
            <div className="size-full aspect-square bg-muted/20 rounded-xl border-2 border-dashed border-muted-foreground/20 flex flex-col items-center justify-center gap-2 opacity-50 cursor-not-allowed">
              <IconBox className="size-7 text-muted-foreground" />
              <span className="text-[10px] font-black uppercase text-muted-foreground/60 tracking-tighter">
                View Only
              </span>
            </div>
          ) : (
            <Dialog>
              <DialogTrigger asChild>
                <button className="size-full aspect-square bg-primary/10 rounded-xl border-2 border-dashed border-primary/40 flex flex-col items-center justify-center gap-2 hover:bg-primary/20 transition-all group shadow-sm hover:shadow-primary/10 active:scale-95">
                  <IconPlus className="size-7 text-primary group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-black uppercase text-primary/60 tracking-tighter">
                    Add Item
                  </span>
                </button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-2xl bg-background/95 backdrop-blur-xl border-primary/10 p-0 overflow-hidden rounded-3xl shadow-2xl">
                <DialogHeader className="p-6 pb-2">
                  <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter flex items-center gap-3">
                    <IconBox className="size-7 text-primary" />
                    Select Items to Trade
                  </DialogTitle>
                  <div className="relative mt-4">
                    <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input
                      placeholder="Search collection..."
                      className="pl-9 bg-muted/50 h-10 border-primary/5 rounded-xl focus-visible:ring-primary/20"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                </DialogHeader>

                <div className="h-[450px] overflow-y-auto p-6 pt-2 scrollbar-thin scrollbar-thumb-primary/20 hover:scrollbar-thumb-primary/40">
                  {filteredItems.length > 0 ? (
                    <div className="grid grid-cols-4 gap-3 pb-4">
                      {filteredItems.map((item) => (
                        <button
                          key={item.inventoryId}
                          onClick={() => onSelectItem(item)}
                          className={cn(
                            "group relative aspect-square bg-card rounded-xl border border-primary/5 overflow-hidden transition-all hover:scale-105 active:scale-95 hover:border-primary/40 hover:shadow-lg",
                          )}
                        >
                          <RenderItemImage item={item} />
                          <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <IconPlus className="size-4 text-primary bg-background/80 rounded-full p-0.5" />
                          </div>
                          {item.rarity && (
                            <div className="absolute top-1 left-1">
                              <Badge
                                className={cn(
                                  "text-[8px] px-1 py-0 h-auto font-black uppercase",
                                  item.rarity === "Secret"
                                    ? "bg-linear-to-r from-red-500 via-yellow-500 to-purple-500 animate-pulse border-none"
                                    : item.rarity === "Legendary"
                                      ? "bg-amber-500"
                                      : item.rarity === "Mythic"
                                        ? "bg-pink-500"
                                        : item.rarity === "Epic"
                                          ? "bg-purple-500"
                                          : item.rarity === "Rare"
                                            ? "bg-blue-500"
                                            : item.rarity === "Uncommon"
                                              ? "bg-green-500"
                                              : "bg-slate-500",
                                )}
                              >
                                {item.rarity}
                              </Badge>
                            </div>
                          )}
                          <div className="absolute bottom-0 left-0 right-0 bg-background/90 p-1 text-[8px] font-bold truncate text-center">
                            {item.value.toLocaleString()} BP
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="py-20 text-center border-2 border-dashed rounded-3xl bg-muted/10 opacity-60">
                      <IconBox className="size-12 mx-auto mb-4 text-muted-foreground/30" />
                      <p className="font-bold text-muted-foreground uppercase tracking-widest text-xs">
                        {emptyMessage}
                      </p>
                    </div>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          ))}
        {selectedItems.map((item) => (
          <div
            key={item.inventoryId}
            className="group relative size-full aspect-square bg-card rounded-xl border border-primary/10 overflow-hidden hover:border-primary/30 transition-all shadow-md active:scale-95"
          >
            <RenderItemImage item={item} />
            {!readOnly && (
              <button
                onClick={() => onRemoveItem(item)}
                className="absolute top-1 right-1 size-5 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
              >
                <IconMinus className="size-3" />
              </button>
            )}
            <div className="absolute bottom-0 left-0 right-0 bg-background/80 backdrop-blur-sm p-1 text-[9px] font-bold text-center truncate px-2">
              {item.name}
            </div>
          </div>
        ))}
        {Array.from({
          length: Math.max(
            0,
            6 -
              selectedItems.length -
              (selectedItems.length < maxItems ? 1 : 0),
          ),
        }).map((_, i) => (
          <div
            key={`empty-${i}`}
            className="size-full aspect-square bg-muted/50 rounded-xl border border-dashed border-muted-foreground/20"
          />
        ))}
      </div>
    </div>
  );
}
