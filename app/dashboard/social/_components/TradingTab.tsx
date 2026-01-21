"use client";

import { useState, useTransition } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Trade, TradeItem, Friend } from "@/app/dashboard/social/types";
import {
  IconPlus,
  IconArrowDownLeft,
  IconArrowUpRight,
  IconUserSearch,
  IconArrowsLeftRight,
  IconBell,
} from "@tabler/icons-react";
import { TradeRequestCard } from "@/components/trading/TradeRequestCard";
import { TradeInterface } from "@/components/trading/TradeInterface";
import { getUserInventoryForTrading } from "@/app/actions/trading";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";

interface TradingTabProps {
  incomingTrades: Trade[];
  outgoingTrades: Trade[];
  friends: Friend[];
}

export function TradingTab({
  incomingTrades,
  outgoingTrades,
  friends,
}: TradingTabProps) {
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
  const [targetUser, setTargetUser] = useState<{
    id: string;
    name: string | null;
    image: string | null;
  } | null>(null);
  const [modalMode, setModalMode] = useState<"create" | "view" | "counter">(
    "view",
  );
  const [userItems, setUserItems] = useState<TradeItem[]>([]);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [, startTransition] = useTransition();

  const handleStartTrade = (friend: {
    id: string;
    name: string | null;
    image: string | null;
  }) => {
    setTargetUser(friend);
    setModalMode("create");
    setSelectedTrade(null);
    setIsSheetOpen(false);

    startTransition(async () => {
      try {
        const items = await getUserInventoryForTrading();
        setUserItems(items);
      } catch {
        toast.error("Failed to load your inventory");
      }
    });
  };

  const handleViewTrade = (trade: Trade) => {
    const isIncoming = incomingTrades.some((t) => t.id === trade.id);
    const partner = isIncoming ? trade.sender : trade.receiver;

    if (!partner) return;

    setTargetUser(partner);
    setModalMode("view");
    setSelectedTrade(trade);
    setIsSheetOpen(false);

    startTransition(async () => {
      try {
        const items = await getUserInventoryForTrading();
        setUserItems(items);
      } catch {
        toast.error("Failed to load your inventory");
      }
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header with Title and Request Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card/30 p-6 rounded-3xl border border-primary/10 backdrop-blur-md">
        <div>
          <h1 className="text-3xl font-black uppercase italic tracking-tighter flex items-center gap-3">
            <IconArrowsLeftRight className="size-8 text-primary" />
            Trade Center
          </h1>
          <p className="text-muted-foreground text-sm font-bold uppercase tracking-widest opacity-70">
            Exchange items and pets with your friends
          </p>
        </div>

        <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              className="h-12 px-6 rounded-2xl gap-3 border-primary/20 hover:bg-primary hover:text-primary-foreground group transition-all shadow-lg"
            >
              <div className="relative">
                <IconBell className="size-5 group-hover:animate-ring" />
                {incomingTrades.length > 0 && (
                  <span className="absolute -top-1 -right-1 size-2.5 bg-destructive rounded-full border-2 border-background animate-pulse" />
                )}
              </div>
              <span className="font-black uppercase italic tracking-tighter">
                Pending Trades
              </span>
              {incomingTrades.length > 0 && (
                <Badge className="bg-destructive text-destructive-foreground font-black px-1.5 h-5 min-w-5 justify-center">
                  {incomingTrades.length}
                </Badge>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent className="w-full sm:max-w-md p-0 flex flex-col bg-background/95 backdrop-blur-xl border-l-primary/10">
            <SheetHeader className="p-6 border-b bg-card/50">
              <SheetTitle className="text-2xl font-black uppercase italic tracking-tighter flex items-center gap-2">
                <IconArrowsLeftRight className="size-6 text-primary" />
                Trade Requests
              </SheetTitle>
            </SheetHeader>

            <div className="flex-1 overflow-hidden p-6">
              <Tabs
                defaultValue="incoming"
                className="w-full h-full flex flex-col"
              >
                <TabsList className="grid grid-cols-2 bg-muted/50 p-1 mb-6 rounded-xl">
                  <TabsTrigger
                    value="incoming"
                    className="rounded-lg gap-2 font-bold uppercase tracking-widest text-[10px]"
                  >
                    Incoming ({incomingTrades.length})
                  </TabsTrigger>
                  <TabsTrigger
                    value="outgoing"
                    className="rounded-lg gap-2 font-bold uppercase tracking-widest text-[10px]"
                  >
                    Outgoing ({outgoingTrades.length})
                  </TabsTrigger>
                </TabsList>

                <div className="flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-primary/20">
                  <TabsContent value="incoming" className="mt-0 space-y-4">
                    {incomingTrades.length > 0 ? (
                      incomingTrades.map((trade) => (
                        <TradeRequestCard
                          key={trade.id}
                          trade={trade}
                          type="incoming"
                          onView={handleViewTrade}
                        />
                      ))
                    ) : (
                      <div className="py-20 text-center border-2 border-dashed rounded-3xl bg-muted/10 opacity-60">
                        <IconArrowDownLeft className="size-12 mx-auto mb-4 text-muted-foreground/30" />
                        <p className="font-bold text-muted-foreground uppercase tracking-widest text-xs">
                          No pending offers
                        </p>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="outgoing" className="mt-0 space-y-4">
                    {outgoingTrades.length > 0 ? (
                      outgoingTrades.map((trade) => (
                        <TradeRequestCard
                          key={trade.id}
                          trade={trade}
                          type="outgoing"
                          onView={handleViewTrade}
                        />
                      ))
                    ) : (
                      <div className="py-20 text-center border-2 border-dashed rounded-3xl bg-muted/10 opacity-60">
                        <IconArrowUpRight className="size-12 mx-auto mb-4 text-muted-foreground/30" />
                        <p className="font-bold text-muted-foreground uppercase tracking-widest text-xs">
                          No active offers
                        </p>
                      </div>
                    )}
                  </TabsContent>
                </div>
              </Tabs>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content: Friends Grid */}
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <IconUserSearch className="size-5 text-primary" />
          <h2 className="text-xl font-black uppercase italic tracking-tighter">
            Your Friends
          </h2>
        </div>

        {friends.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {friends.map((friendship) => (
              <Card
                key={friendship.id}
                className="group border-primary/10 bg-card/50 backdrop-blur-sm hover:border-primary/40 hover:scale-[1.02] transition-all cursor-pointer overflow-hidden relative shadow-md"
                onClick={() => handleStartTrade(friendship.friend)}
              >
                <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    size="icon"
                    className="size-8 rounded-full bg-primary shadow-lg"
                  >
                    <IconPlus className="size-4" />
                  </Button>
                </div>
                <CardContent className="p-6">
                  <div className="flex flex-col items-center gap-4">
                    <Avatar className="size-20 border-4 border-primary/10 group-hover:border-primary/40 transition-all shadow-xl">
                      <AvatarImage src={friendship.friend.image || ""} />
                      <AvatarFallback className="text-2xl font-black uppercase">
                        {friendship.friend.name?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-center">
                      <h3 className="font-black text-lg group-hover:text-primary transition-colors">
                        {friendship.friend.name}
                      </h3>
                      <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em] opacity-60">
                        Active Friend
                      </p>
                    </div>
                  </div>
                </CardContent>
                <div className="h-1 w-full bg-primary/10 group-hover:bg-primary transition-colors mt-auto" />
              </Card>
            ))}
          </div>
        ) : (
          <div className="py-24 text-center bg-card/20 rounded-3xl border-2 border-dashed border-primary/10">
            <IconUserSearch className="size-16 mx-auto mb-4 text-muted-foreground/20" />
            <p className="font-black text-muted-foreground uppercase tracking-widest">
              No friends to trade with yet
            </p>
            <Button variant="link" className="mt-2 text-primary">
              Find Friends
            </Button>
          </div>
        )}
      </div>

      {targetUser && (
        <TradeInterface
          key={`${targetUser.id}-${modalMode}-${selectedTrade?.id || "new"}`}
          onClose={() => setTargetUser(null)}
          targetUser={targetUser}
          initialTrade={selectedTrade || undefined}
          mode={modalMode}
          userItems={userItems}
        />
      )}
    </div>
  );
}
