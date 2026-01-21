"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { TradeItem } from "@/app/dashboard/social/types";
import { IconSearch, IconPlus, IconMinus } from "@tabler/icons-react";
import Image from "next/image";

interface TradeItemSelectorProps {
  items: TradeItem[];
  selectedItems: TradeItem[];
  onSelectItem: (item: TradeItem) => void;
  onRemoveItem: (item: TradeItem) => void;
  title: string;
  emptyMessage?: string;
  maxItems?: number;
}

export function TradeItemSelector({
  items,
  selectedItems,
  onSelectItem,
  onRemoveItem,
  title,
  emptyMessage = "No items found",
  maxItems = 9,
}: TradeItemSelectorProps) {
  const [search, setSearch] = useState("");

  const filteredItems = items.filter(
    (item) =>
      item.name.toLowerCase().includes(search.toLowerCase()) &&
      !selectedItems.some((s) => s.inventoryId === item.inventoryId),
  );

  const totalValue = selectedItems.reduce((acc, item) => acc + item.value, 0);

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">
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
      <div className="grid grid-cols-3 gap-2 p-3 bg-muted/30 rounded-xl border border-dashed border-primary/20 min-h-[140px]">
        {selectedItems.map((item) => (
          <div
            key={item.inventoryId}
            className="group relative size-full aspect-square bg-card rounded-lg border border-primary/10 overflow-hidden hover:border-primary/30 transition-all shadow-sm"
          >
            <Image
              src={item.imageUrl || "/placeholder.png"}
              alt={item.name}
              fill
              className="object-contain p-2"
            />
            <button
              onClick={() => onRemoveItem(item)}
              className="absolute top-1 right-1 size-5 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
            >
              <IconMinus className="size-3" />
            </button>
            <div className="absolute bottom-0 left-0 right-0 bg-background/80 backdrop-blur-sm p-0.5 text-[8px] font-bold text-center truncate">
              {item.name}
            </div>
          </div>
        ))}
        {Array.from({ length: Math.max(0, 6 - selectedItems.length) }).map(
          (_, i) => (
            <div
              key={`empty-${i}`}
              className="size-full aspect-square bg-muted/50 rounded-lg border border-dashed border-muted-foreground/20"
            />
          ),
        )}
      </div>

      <div className="relative">
        <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          placeholder="Filter items..."
          className="pl-9 bg-muted/50"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="flex-1 h-[250px] overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-primary/20 hover:scrollbar-thumb-primary/40">
        <div className="grid grid-cols-3 gap-2 pb-4">
          {filteredItems.map((item) => (
            <button
              key={item.inventoryId}
              disabled={selectedItems.length >= maxItems}
              onClick={() => onSelectItem(item)}
              className={cn(
                "group relative aspect-square bg-card rounded-lg border border-primary/5 overflow-hidden transition-all hover:scale-105 active:scale-95",
                selectedItems.length >= maxItems
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:border-primary/40 hover:shadow-md",
              )}
            >
              <Image
                src={item.imageUrl || "/placeholder.png"}
                alt={item.name}
                fill
                className="object-contain p-2"
              />
              <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <IconPlus className="size-4 text-primary bg-background/80 rounded-full p-0.5" />
              </div>
              {item.rarity && (
                <div className="absolute top-1 left-1">
                  <Badge
                    className={cn(
                      "text-[8px] px-1 py-0 h-auto font-black uppercase",
                      item.rarity === "Secret"
                        ? "bg-linear-to-r from-red-500 via-yellow-500 to-purple-500 animate-pulse"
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
              <div className="absolute bottom-0 left-0 right-0 bg-background/90 p-1 text-[8px] font-bold truncate">
                {item.value.toLocaleString()} BP
              </div>
            </button>
          ))}
          {filteredItems.length === 0 && (
            <div className="col-span-3 py-12 text-center text-muted-foreground text-sm border-2 border-dashed rounded-xl bg-muted/10">
              {emptyMessage}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
