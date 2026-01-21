"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ShopItem } from "./ShopClient";
import Image from "next/image";
import { purchaseAndOpenPack } from "../shop-actions";
import { toast } from "sonner";
import { Loader2, Sparkles, Box } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface PetPackModalProps {
  pack: ShopItem;
  trigger?: React.ReactNode;
  userBalance: number;
}

export function PetPackModal({
  pack,
  trigger,
  userBalance,
}: PetPackModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [reward, setReward] = useState<{
    name: string;
    imageUrl: string;
    id: string;
  } | null>(null);

  const packContent =
    (pack.packContent as {
      itemId: string;
      chance: number;
      name?: string;
      rarity?: string;
      imageUrl?: string;
    }[]) || [];

  const handleBuy = async () => {
    if (userBalance < pack.price) {
      toast.error("Insufficient BrainPoints");
      return;
    }

    setIsOpening(true);
    setReward(null);

    try {
      const result = await purchaseAndOpenPack(pack.id);
      if (result.success && result.item) {
        // Artificially delay for suspense/animation
        await new Promise((resolve) => setTimeout(resolve, 1500));
        setReward(result.item);
        toast.success("Pack opened!");
      } else {
        toast.error(result.error || "Failed to open pack");
        setIsOpening(false);
      }
    } catch {
      toast.error("Something went wrong");
      setIsOpening(false);
    }
  };

  const reset = () => {
    setIsOpen(false);
    setTimeout(() => {
      setIsOpening(false);
      setReward(null);
    }, 300);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md bg-card border-primary/20 backdrop-blur-xl">
        <DialogHeader>
          <DialogTitle className="text-center text-xl font-black uppercase tracking-widest text-primary">
            {reward ? "Congratulations!" : pack.name}
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center justify-center p-6 space-y-6">
          <AnimatePresence mode="wait">
            {reward ? (
              <motion.div
                key="reward"
                initial={{ scale: 0.5, opacity: 0, rotate: -10 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                className="flex flex-col items-center space-y-4"
              >
                <div className="relative size-40">
                  <div className="absolute inset-0 bg-yellow-500/20 blur-3xl animate-pulse rounded-full" />
                  <Image
                    src={reward.imageUrl}
                    alt={reward.name}
                    fill
                    className="object-contain drop-shadow-2xl z-10"
                  />
                </div>
                <div className="text-center space-y-1">
                  <h3 className="text-2xl font-bold bg-linear-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                    {reward.name}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    Added to your inventory
                  </p>
                </div>
                <Button
                  onClick={reset}
                  className="w-full mt-4 bg-primary text-primary-foreground font-bold"
                >
                  Collect
                </Button>
              </motion.div>
            ) : isOpening ? (
              <motion.div
                key="opening"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.5, opacity: 0 }}
                className="flex flex-col items-center"
              >
                <Box className="size-32 text-primary animate-bounce" />
                <p className="mt-4 text-lg font-bold animate-pulse text-muted-foreground">
                  Opening Pack...
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="info"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center w-full space-y-6"
              >
                <div className="relative size-32 bg-muted/20 rounded-2xl flex items-center justify-center p-4 border border-primary/10">
                  <Image
                    src={pack.imageUrl}
                    alt={pack.name}
                    fill
                    className="object-contain p-2"
                  />
                </div>

                <p className="text-center text-muted-foreground text-sm px-4">
                  {pack.description}
                </p>

                <div className="w-full space-y-3 bg-muted/30 p-4 rounded-xl border border-white/5">
                  <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground mb-2">
                    Pack Contents
                  </h4>
                  <div className="grid grid-cols-2 gap-3 w-full pr-1 custom-scrollbar max-h-60 overflow-y-auto">
                    {packContent.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col items-center p-2 rounded-xl bg-background/50 border border-primary/10 relative overflow-hidden group hover:border-primary/30 transition-colors"
                      >
                        {/* Rarity Badge */}
                        <div className="absolute top-1 right-1 z-10">
                          <span
                            className={cn(
                              "text-[9px] font-black uppercase px-1.5 py-0.5 rounded-sm text-white shadow-sm",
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
                            {(() => {
                              const percentage = item.chance * 100;
                              return percentage < 1
                                ? percentage.toFixed(1)
                                : percentage.toFixed(0);
                            })()}
                            %
                          </span>
                        </div>

                        <div className="relative size-16 mb-2 mt-2 transition-transform group-hover:scale-110 duration-300">
                          <Image
                            src={item.imageUrl || "/placeholder.png"}
                            alt={item.name || "Pet"}
                            fill
                            className="object-contain drop-shadow-md"
                          />
                        </div>

                        <span className="text-[10px] uppercase font-bold text-center leading-tight line-clamp-1 w-full">
                          {item.name || "Mystery Pet"}
                        </span>
                        <span className="text-[9px] text-muted-foreground capitalize">
                          {item.rarity || "Common"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-3 w-full">
                  <Button
                    size="lg"
                    className="w-full font-black uppercase tracking-widest gap-2 bg-linear-to-r from-primary to-purple-600 hover:scale-[1.02] transition-transform"
                    onClick={handleBuy}
                    disabled={userBalance < pack.price}
                  >
                    {isOpening ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      <Sparkles className="size-4" />
                    )}
                    Buy for {pack.price} BP
                  </Button>
                  <p className="text-xs text-center text-muted-foreground">
                    Balance:{" "}
                    <span className="text-primary font-bold">
                      {userBalance} BP
                    </span>
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}
