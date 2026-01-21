"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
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
} from "@tabler/icons-react";

interface TradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetUser: { id: string; name: string | null; image: string | null };
  initialTrade?: Trade; // If present, we are viewing/countering an existing trade
  mode: "create" | "view" | "counter";
  userItems: TradeItem[];
}

export function TradeModal({
  isOpen,
  onClose,
  targetUser,
  initialTrade,
  mode: initialMode,
  userItems,
}: TradeModalProps) {
  const [mode, setMode] = useState(initialMode);
  const [targetItems, setTargetItems] = useState<TradeItem[]>([]);
  const [selectedUserItems, setSelectedUserItems] = useState<TradeItem[]>(
    initialTrade
      ? mode === "counter"
        ? initialTrade.receiverItems
        : initialTrade.senderItems
      : [],
  );
  const [selectedTargetItems, setSelectedTargetItems] = useState<TradeItem[]>(
    initialTrade
      ? mode === "counter"
        ? initialTrade.senderItems
        : initialTrade.receiverItems
      : [],
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && (mode === "create" || mode === "counter")) {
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
  }, [isOpen, targetUser.id, mode]);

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
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col p-0 overflow-hidden bg-background/95 backdrop-blur-xl border-primary/20 shadow-2xl">
        <DialogHeader className="p-6 pb-2 border-b">
          <DialogTitle className="flex items-center gap-3 text-2xl font-black italic uppercase tracking-tighter">
            <IconArrowsLeftRight className="size-8 text-primary animate-pulse" />
            {mode === "create"
              ? `Trade with ${targetUser.name}`
              : mode === "view"
                ? `Trade offer from ${targetUser.name}`
                : `Counter-offering ${targetUser.name}`}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          {isLoading ? (
            <div className="size-full flex flex-col items-center justify-center gap-4">
              <IconLoader2 className="size-12 animate-spin text-primary" />
              <p className="text-muted-foreground animate-pulse">
                Scanning inventories...
              </p>
            </div>
          ) : (
            <div className="flex h-full divide-x">
              {/* Your Side */}
              <div className="flex-1 p-6 overflow-hidden">
                <TradeItemSelector
                  title="Your Offer"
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
                />
              </div>

              {/* Target Side */}
              <div className="flex-1 p-6 overflow-hidden bg-muted/5">
                <TradeItemSelector
                  title={`${targetUser.name}'s items`}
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
                  emptyMessage={
                    mode === "view" ? "They offered no items" : "No items found"
                  }
                />
              </div>
            </div>
          )}
        </div>

        {/* Value Bar */}
        <div className="p-6 pt-2 bg-card/50 border-t space-y-4">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-muted-foreground">
            <span>Your Value: {userValue.toLocaleString()} BP</span>
            <div className="flex items-center gap-2">
              {valuePercent < 50 && (
                <span className="text-destructive flex items-center gap-1">
                  <IconAlertCircle className="size-3" /> Extremely Unfair
                </span>
              )}
              {valuePercent >= 50 && valuePercent < 80 && (
                <span className="text-amber-500">Slightly Unfair</span>
              )}
              {valuePercent >= 80 && (
                <span className="text-green-500">Fair Trade</span>
              )}
            </div>
            <span>Their Value: {targetValue.toLocaleString()} BP</span>
          </div>

          <div className="h-3 w-full bg-muted rounded-full overflow-hidden flex shadow-inner">
            <div
              className="h-full bg-primary transition-all duration-500 ease-out"
              style={{
                width: `${(userValue / (userValue + targetValue || 1)) * 100}%`,
              }}
            />
            <div className="h-full bg-linear-to-r from-primary/50 to-purple-500 transition-all duration-500 ease-out flex-1" />
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>

            {mode === "create" && (
              <Button
                onClick={handleCreateTrade}
                className="bg-primary hover:bg-primary/90 font-bold"
                disabled={
                  isSubmitting ||
                  (selectedUserItems.length === 0 &&
                    selectedTargetItems.length === 0)
                }
              >
                {isSubmitting ? (
                  <IconLoader2 className="size-4 animate-spin mr-2" />
                ) : (
                  "Send Trade Offer"
                )}
              </Button>
            )}

            {mode === "view" && (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setMode("counter")}
                  disabled={isSubmitting}
                >
                  Counter
                </Button>
                <Button
                  variant="secondary"
                  className="text-destructive hover:bg-destructive/10"
                  onClick={handleDecline}
                  disabled={isSubmitting}
                >
                  Decline
                </Button>
                <Button
                  onClick={handleAccept}
                  className="bg-green-600 hover:bg-green-700"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <IconLoader2 className="size-4 animate-spin mr-2" />
                  ) : (
                    "Accept Trade"
                  )}
                </Button>
              </div>
            )}

            {mode === "counter" && (
              <Button
                onClick={handleCounter}
                className="bg-primary animate-pulse"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <IconLoader2 className="size-4 animate-spin mr-2" />
                ) : (
                  "Send Counter-Offer"
                )}
              </Button>
            )}
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
