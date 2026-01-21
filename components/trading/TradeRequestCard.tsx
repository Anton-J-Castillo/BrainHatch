"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trade } from "@/app/dashboard/social/types";
import { IconArrowsLeftRight, IconClock } from "@tabler/icons-react";
import { formatDistanceToNow } from "date-fns";
import Image from "next/image";

interface TradeRequestCardProps {
  trade: Trade;
  type: "incoming" | "outgoing";
  onView: (trade: Trade) => void;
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
                  <Image
                    src={item.imageUrl || "/placeholder.png"}
                    alt={item.name}
                    fill
                    className="object-contain p-1"
                  />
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
                  <Image
                    src={item.imageUrl || "/placeholder.png"}
                    alt={item.name}
                    fill
                    className="object-contain p-1"
                  />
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
