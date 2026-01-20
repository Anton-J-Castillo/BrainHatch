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
import {
  UsernameDisplay,
  type UsernameEffect,
} from "@/components/cosmetics/UsernameDisplay";

interface PurchaseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  item: {
    name: string;
    price: number;
    imageUrl: string;
    type: "BADGE" | "BANNER" | "THEME" | "USERNAME_EFFECT" | "PET" | "PET_PACK";
    badgeText?: string | null;
    badgeConfig?: unknown;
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
                {item.type === "USERNAME_EFFECT" ? (
                  <div className="flex flex-col items-center gap-2">
                    <UsernameDisplay
                      name="Your Name"
                      effect={item.badgeConfig as UsernameEffect}
                      className="text-xl font-bold"
                    />
                    <span className="text-xs text-muted-foreground">
                      Preview
                    </span>
                  </div>
                ) : item.type === "THEME" ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-20 text-primary"
                  >
                    <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
                    <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
                    <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
                    <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
                    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
                  </svg>
                ) : isBadge ? (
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
