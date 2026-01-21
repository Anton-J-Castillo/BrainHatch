"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { TradeItem, Trade } from "@/app/dashboard/social/types";
import { TradeItemSelector } from "./TradeItemSelector";
import {
  getUserInventoryForTrading,
  createTrade,
  createCounterOffer,
  acceptTrade,
  declineTrade,
} from "@/app/actions/trading";
import { toast } from "sonner";
import {
  IconArrowsLeftRight,
  IconLoader2,
  IconAlertCircle,
  IconChevronLeft,
  IconHistory,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface TradeInterfaceProps {
  onClose: () => void;
  targetUser: { id: string; name: string | null; image: string | null };
  initialTrade?: Trade;
  mode: "create" | "view" | "counter";
  userItems: TradeItem[];
}

export function TradeInterface({
  onClose,
  targetUser,
  initialTrade,
  mode: initialMode,
  userItems,
}: TradeInterfaceProps) {
  const isUserSender = initialTrade
    ? initialTrade.senderId !== targetUser.id
    : true;
  const [mode, setMode] = useState(initialMode);
  const [targetItems, setTargetItems] = useState<TradeItem[]>([]);
  const [selectedUserItems, setSelectedUserItems] = useState<TradeItem[]>(
    initialTrade
      ? isUserSender
        ? initialTrade.senderItems
        : initialTrade.receiverItems
      : [],
  );
  const [selectedTargetItems, setSelectedTargetItems] = useState<TradeItem[]>(
    initialTrade
      ? isUserSender
        ? initialTrade.receiverItems
        : initialTrade.senderItems
      : [],
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (mode === "create" || mode === "counter") {
      const fetchTargetInventory = async () => {
        setIsLoading(true);
        try {
          const items = await getUserInventoryForTrading(targetUser.id);
          setTargetItems(items);
        } catch {
          toast.error("Failed to load friend's inventory");
        } finally {
          setIsLoading(false);
        }
      };
      fetchTargetInventory();
    }
  }, [targetUser.id, mode]);

  const handleCreateTrade = async () => {
    if (selectedUserItems.length === 0 && selectedTargetItems.length === 0) {
      toast.error("Add at least one item to the trade");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createTrade({
        receiverId: targetUser.id,
        senderItems: selectedUserItems,
        receiverItems: selectedTargetItems,
      });

      if ("success" in res && res.success) {
        toast.success("Trade offer sent!");
        onClose();
      } else {
        toast.error((res as { error: string }).error || "Failed to send trade");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCounter = async () => {
    if (!initialTrade) return;
    setIsSubmitting(true);
    try {
      const res = await createCounterOffer(initialTrade.id, {
        senderItems: selectedUserItems,
        receiverItems: selectedTargetItems,
      });

      if ("success" in res && res.success) {
        toast.success("Counter-offer sent!");
        onClose();
      } else {
        toast.error(
          (res as { error: string }).error || "Failed to send counter-offer",
        );
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAccept = async () => {
    if (!initialTrade) return;
    setIsSubmitting(true);
    try {
      const res = await acceptTrade(initialTrade.id);
      if ("success" in res && res.success) {
        toast.success("Trade accepted!");
        onClose();
      } else {
        toast.error(
          (res as { error: string }).error || "Failed to accept trade",
        );
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDecline = async () => {
    if (!initialTrade) return;
    setIsSubmitting(true);
    try {
      const res = await declineTrade(initialTrade.id);
      if ("success" in res && res.success) {
        toast.success("Trade declined");
        onClose();
      } else {
        toast.error(
          (res as { error: string }).error || "Failed to decline trade",
        );
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const userValue = selectedUserItems.reduce(
    (acc, item) => acc + item.value,
    0,
  );
  const targetValue = selectedTargetItems.reduce(
    (acc, item) => acc + item.value,
    0,
  );
  const valuePercent =
    Math.max(userValue, targetValue) > 0
      ? (Math.min(userValue, targetValue) / Math.max(userValue, targetValue)) *
        100
      : 100;

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col animate-in fade-in slide-in-from-right duration-300">
      {/* Top Header */}
      <header className="h-20 border-b flex items-center justify-between px-8 bg-card/30 backdrop-blur-md">
        <div className="flex items-center gap-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="rounded-full hover:bg-primary/10 transition-colors"
          >
            <IconChevronLeft className="size-6" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-xl">
              <IconArrowsLeftRight className="size-7 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-black uppercase italic tracking-tighter">
                {mode === "create"
                  ? "New Trade Offer"
                  : mode === "view"
                    ? "Review Trade"
                    : "Counter-Offer"}
              </h1>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest opacity-60">
                {mode === "create"
                  ? "Selecting items to exchange"
                  : "Viewing items on the table"}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-muted/30 p-2 pl-4 rounded-2xl border border-primary/10">
          <div className="text-right">
            <p className="text-xs font-black uppercase italic tracking-tighter">
              {targetUser.name}
            </p>
            <p className="text-[8px] text-muted-foreground font-bold uppercase tracking-widest leading-none">
              Trading Partner
            </p>
          </div>
          <Avatar className="size-10 border-2 border-primary/20">
            <AvatarImage src={targetUser.image || ""} />
            <AvatarFallback className="font-black text-xs">
              {targetUser.name?.charAt(0)}
            </AvatarFallback>
          </Avatar>
        </div>
      </header>

      <main className="flex-1 overflow-hidden flex divide-x">
        {isLoading ? (
          <div className="size-full flex flex-col items-center justify-center gap-4">
            <IconLoader2 className="size-12 animate-spin text-primary" />
            <p className="text-muted-foreground animate-pulse font-black uppercase tracking-widest">
              Scanning inventories...
            </p>
          </div>
        ) : (
          <>
            {/* Left Side: Your Inventory */}
            <div className="flex-1 p-8 overflow-hidden bg-card/10">
              <TradeItemSelector
                title="Your Collection"
                items={userItems}
                selectedItems={selectedUserItems}
                onSelectItem={(item) =>
                  setSelectedUserItems([...selectedUserItems, item])
                }
                onRemoveItem={(item) =>
                  setSelectedUserItems(
                    selectedUserItems.filter(
                      (i) => i.inventoryId !== item.inventoryId,
                    ),
                  )
                }
                maxItems={9}
                readOnly={mode === "view"}
              />
            </div>

            {/* Right Side: Target Inventory */}
            <div className="flex-1 p-8 overflow-hidden bg-muted/5">
              <TradeItemSelector
                title={`${targetUser.name}'s Collection`}
                items={targetItems}
                selectedItems={selectedTargetItems}
                onSelectItem={(item) =>
                  setSelectedTargetItems([...selectedTargetItems, item])
                }
                onRemoveItem={(item) =>
                  setSelectedTargetItems(
                    selectedTargetItems.filter(
                      (i) => i.inventoryId !== item.inventoryId,
                    ),
                  )
                }
                maxItems={9}
                readOnly={mode === "view"}
                emptyMessage={
                  mode === "view"
                    ? "They offered no items"
                    : "Collection is empty"
                }
              />
            </div>
          </>
        )}
      </main>

      {/* Footer Bar */}
      <footer className="h-32 border-t bg-card/50 backdrop-blur-xl p-8 flex items-center justify-between gap-12">
        <div className="flex-1 space-y-3">
          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-[0.2em]">
            <span className="text-primary truncate max-w-[200px]">
              You: {userValue.toLocaleString()} BP
            </span>
            <div className="flex items-center gap-2">
              {valuePercent < 50 && (
                <Badge
                  variant="destructive"
                  className="animate-bounce gap-1 text-[8px] h-5"
                >
                  <IconAlertCircle className="size-3" /> Extremely Unfair
                </Badge>
              )}
              {valuePercent >= 50 && valuePercent < 80 && (
                <Badge
                  variant="secondary"
                  className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-[8px] h-5"
                >
                  Unfair
                </Badge>
              )}
              {valuePercent >= 80 && (
                <Badge
                  variant="secondary"
                  className="bg-green-500/10 text-green-500 border-green-500/20 text-[8px] h-5"
                >
                  Fair Exchange
                </Badge>
              )}
            </div>
            <span className="text-muted-foreground truncate max-w-[200px]">
              {targetUser.name}: {targetValue.toLocaleString()} BP
            </span>
          </div>

          <div className="h-4 w-full bg-muted rounded-full overflow-hidden flex shadow-inner border border-primary/5">
            <div
              className="h-full bg-primary transition-all duration-700 ease-out shadow-[0_0_20px_rgba(var(--primary),0.5)]"
              style={{
                width: `${(userValue / (userValue + targetValue || 1)) * 100}%`,
              }}
            />
            <div className="h-full bg-linear-to-r from-primary/30 to-purple-500/30 transition-all duration-700 ease-out flex-1" />
          </div>
        </div>

        <div className="flex gap-4">
          <Button
            variant="outline"
            size="lg"
            onClick={onClose}
            disabled={isSubmitting}
            className="h-14 px-8 rounded-2xl border-primary/20 font-black uppercase tracking-widest text-xs"
          >
            Leave Trade
          </Button>

          {mode === "create" && (
            <Button
              size="lg"
              onClick={handleCreateTrade}
              className="h-14 px-12 rounded-2xl bg-primary hover:bg-primary/90 font-black uppercase tracking-tighter italic text-sm gap-3 shadow-xl shadow-primary/20"
              disabled={
                isSubmitting ||
                (selectedUserItems.length === 0 &&
                  selectedTargetItems.length === 0)
              }
            >
              {isSubmitting ? (
                <IconLoader2 className="size-5 animate-spin" />
              ) : (
                <>
                  Send Offer
                  <IconArrowsLeftRight className="size-5" />
                </>
              )}
            </Button>
          )}

          {mode === "view" && (
            <div className="flex gap-4">
              <Button
                size="lg"
                variant="outline"
                onClick={() => setMode("counter")}
                disabled={isSubmitting}
                className="h-14 px-8 rounded-2xl border-primary/20 font-black uppercase tracking-widest text-xs gap-2"
              >
                <IconHistory className="size-4" />
                Counter
              </Button>
              <Button
                size="lg"
                variant="secondary"
                className="h-14 px-8 rounded-2xl text-destructive hover:bg-destructive/10 font-black uppercase tracking-widest text-xs"
                onClick={handleDecline}
                disabled={isSubmitting}
              >
                Decline
              </Button>
              <Button
                size="lg"
                onClick={handleAccept}
                className="h-14 px-12 rounded-2xl bg-green-600 hover:bg-green-700 font-black uppercase tracking-tighter italic text-sm gap-3 shadow-xl shadow-green-600/20"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <IconLoader2 className="size-5 animate-spin" />
                ) : (
                  "Accept Trade"
                )}
              </Button>
            </div>
          )}

          {mode === "counter" && (
            <Button
              size="lg"
              onClick={handleCounter}
              className="h-14 px-12 rounded-2xl bg-primary animate-pulse font-black uppercase tracking-tighter italic text-sm gap-2"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <IconLoader2 className="size-5 animate-spin" />
              ) : (
                "Send Counter-Offer"
              )}
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}
