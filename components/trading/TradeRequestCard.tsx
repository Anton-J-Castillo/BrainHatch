"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trade, TradeItem } from "@/app/dashboard/social/types";
import {
  IconArrowsLeftRight,
  IconClock,
  IconPalette,
} from "@tabler/icons-react";
import { formatDistanceToNow } from "date-fns";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface TradeRequestCardProps {
  trade: Trade;
  type: "incoming" | "outgoing";
  onView: (trade: Trade) => void;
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
          "size-full flex items-center justify-center bg-linear-to-br from-amber-500/20 to-orange-500/10 rounded-full border border-amber-500/20",
          className,
        )}
      >
        <IconPalette className="size-4 text-amber-500" />
      </div>
    );
  }

  if (item.type === "USERNAME_EFFECT") {
    return (
      <div
        className={cn(
          "size-full flex items-center justify-center bg-linear-to-br from-purple-500/20 to-pink-500/10 rounded-full border border-purple-500/20",
          className,
        )}
      >
        <div className="text-[5px] font-black uppercase italic text-purple-400 truncate px-0.5">
          {item.name.split(" ")[0]}
        </div>
      </div>
    );
  }

  if (item.type === "BADGE") {
    return (
      <div
        className={cn(
          "size-full flex flex-col items-center justify-center p-0.5 text-center bg-linear-to-br from-primary/20 to-primary/5 rounded-full border border-primary/20 shadow-xs",
          className,
        )}
      >
        <div className="text-[6px] font-black uppercase italic leading-tight text-primary wrap-break-word px-0.5 drop-shadow-[0_0.8px_0.8px_rgba(0,0,0,0.5)]">
          {item.badgeText || item.name.split(" ")[0]}
        </div>
      </div>
    );
  }

  if (item.type === "TITLE") {
    return (
      <div
        className={cn(
          "size-full flex items-center justify-center bg-linear-to-br from-blue-500/20 to-cyan-500/10 rounded-full border border-blue-500/20",
          className,
        )}
      >
        <div className="text-[5px] font-black uppercase italic text-blue-400 truncate px-0.5">
          {item.name.split(" ")[0]}
        </div>
      </div>
    );
  }

  if (item.type === "AVATAR_BORDER") {
    return (
      <div
        className={cn(
          "size-full flex items-center justify-center bg-linear-to-br from-indigo-500/20 to-blue-500/10 rounded-full border border-indigo-500/20",
          className,
        )}
      >
        <div className="size-4 rounded-full border border-indigo-400/30" />
      </div>
    );
  }

  if (item.type === "AVATAR_BANNER") {
    return (
      <div
        className={cn(
          "size-full flex items-center justify-center bg-linear-to-br from-emerald-500/20 to-teal-500/10 rounded-full border border-emerald-500/20",
          className,
        )}
      >
        <div className="w-4 h-2 bg-emerald-400/20 rounded-xs border border-emerald-400/30" />
      </div>
    );
  }

  const safeUrl = getSafeImage(item.imageUrl);

  if (safeUrl) {
    return (
      <Image
        src={safeUrl}
        alt={item.name}
        fill
        className={cn("object-contain p-1", className)}
        unoptimized={!safeUrl.startsWith("http")}
      />
    );
  }

  return (
    <Image
      src="/placeholder.png"
      alt={item.name}
      fill
      className={cn("object-contain p-1 opacity-20 grayscale", className)}
    />
  );
}

export function TradeRequestCard({
  trade,
  type,
  onView,
}: TradeRequestCardProps) {
  const otherUser = type === "incoming" ? trade.sender : trade.receiver;
  const isExpired = new Date(trade.expiresAt) < new Date();

  const partnerItems =
    type === "incoming" ? trade.senderItems : trade.receiverItems;
  const yourItems =
    type === "incoming" ? trade.receiverItems : trade.senderItems;

  return (
    <Card className="overflow-hidden border-primary/10 hover:border-primary/30 transition-all group bg-card/50 backdrop-blur-sm">
      <CardContent className="p-0">
        <div className="p-4 flex items-center justify-between border-b bg-muted/20">
          <div className="flex items-center gap-3">
            <Avatar className="size-10 border-2 border-primary/20">
              <AvatarImage src={otherUser?.image || ""} />
              <AvatarFallback>{otherUser?.name?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-bold truncate max-w-[120px]">
                {type === "incoming"
                  ? `From: ${otherUser?.name}`
                  : `To: ${otherUser?.name}`}
              </p>
              <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                <IconClock className="size-3" />
                {formatDistanceToNow(new Date(trade.createdAt))} ago
              </p>
            </div>
          </div>
          <Badge
            variant={isExpired ? "destructive" : "outline"}
            className="text-[10px] uppercase font-black tracking-widest"
          >
            {trade.status}
          </Badge>
        </div>

        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            {/* Preview of Items */}
            <div className="flex -space-x-2 overflow-hidden">
              {partnerItems.slice(0, 3).map((item, i) => (
                <div
                  key={i}
                  className="size-8 rounded-full border-2 border-background bg-muted overflow-hidden relative"
                  title={item.name}
                >
                  <RenderItemImage item={item} />
                </div>
              ))}
              {partnerItems.length > 3 && (
                <div className="size-8 rounded-full border-2 border-background bg-primary/20 flex items-center justify-center text-[10px] font-bold">
                  +{partnerItems.length - 3}
                </div>
              )}
            </div>

            <IconArrowsLeftRight className="size-4 text-primary/40 group-hover:text-primary transition-colors" />

            <div className="flex -space-x-2 overflow-hidden flex-row-reverse">
              {yourItems.slice(0, 3).map((item, i) => (
                <div
                  key={i}
                  className="size-8 rounded-full border-2 border-background bg-muted overflow-hidden relative"
                  title={item.name}
                >
                  <RenderItemImage item={item} />
                </div>
              ))}
              {yourItems.length > 3 && (
                <div className="size-8 rounded-full border-2 border-background bg-primary/20 flex items-center justify-center text-[10px] font-bold">
                  +{yourItems.length - 3}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-primary">
              {partnerItems
                .reduce((acc, i) => acc + i.value, 0)
                .toLocaleString()}{" "}
              BP
            </span>
            <span className="text-muted-foreground italic">value</span>
            <span>
              {yourItems.reduce((acc, i) => acc + i.value, 0).toLocaleString()}{" "}
              BP
            </span>
          </div>

          <Button
            className="w-full h-9 font-black uppercase tracking-tighter italic text-xs gap-2 group-hover:scale-[1.02] transition-transform"
            variant={type === "incoming" ? "default" : "secondary"}
            onClick={() => onView(trade)}
          >
            {type === "incoming" ? "Review Offer" : "View Status"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
