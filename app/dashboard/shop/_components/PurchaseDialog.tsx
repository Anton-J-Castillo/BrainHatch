"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import Image from "next/image";

interface PurchaseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  item: {
    name: string;
    price: number;
    imageUrl: string;
    badgeText?: string | null;
  };
  userBalance: number;
}

export function PurchaseDialog({
  open,
  onOpenChange,
  onConfirm,
  item,
  userBalance,
}: PurchaseDialogProps) {
  const canAfford = userBalance >= item.price;
  const isBadge = item.imageUrl.startsWith("#");

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Purchase {item.name}?</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-4">
              {/* Item Preview */}
              <div className="flex items-center justify-center p-6 bg-muted rounded-lg">
                {isBadge ? (
                  <div
                    className="px-4 py-2 rounded-full text-sm font-bold text-white"
                    style={{
                      backgroundColor: item.imageUrl,
                      textShadow:
                        "0 0 2px rgba(0,0,0,0.8), 0 0 4px rgba(0,0,0,0.6)",
                    }}
                  >
                    {item.badgeText || "Badge"}
                  </div>
                ) : (
                  <div className="relative w-32 h-32">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      className="object-contain"
                    />
                  </div>
                )}
              </div>

              {/* Price & Balance */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Price:</span>
                  <span className="font-bold text-primary">
                    {item.price} BP
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Your Balance:</span>
                  <span
                    className={
                      canAfford ? "font-bold" : "font-bold text-destructive"
                    }
                  >
                    {userBalance} BP
                  </span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span className="text-muted-foreground">After Purchase:</span>
                  <span className="font-bold">
                    {canAfford ? userBalance - item.price : userBalance} BP
                  </span>
                </div>
              </div>

              {!canAfford && (
                <p className="text-destructive text-sm font-medium">
                  Insufficient Brain Points!
                </p>
              )}
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} disabled={!canAfford}>
            Purchase
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
