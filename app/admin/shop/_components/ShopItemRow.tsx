"use client";

import { Button } from "@/components/ui/button";
import {
  deleteShopItem,
  toggleFeaturedItem,
  toggleShopItemVisibility,
} from "../actions";
import {
  IconTrash,
  IconStar,
  IconStarFilled,
  IconLoader2,
  IconPencil,
  IconEye,
  IconEyeOff,
} from "@tabler/icons-react";
import Image from "next/image";
import { toast } from "sonner";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ShopItemForm } from "./ShopItemForm";

interface ShopItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  type: string;
  imageUrl: string;
  isFeatured: boolean;
  isVisible: boolean;
  createdAt: Date;
  updatedAt: Date;
  badgeText?: string | null;
  badgeIcon?: string | null;
  badgeConfig?: unknown;
}

export function ShopItemRow({ item }: { item: ShopItem }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [isTogglingVisibility, setIsTogglingVisibility] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const handleToggle = async () => {
    setIsToggling(true);
    try {
      const res = await toggleFeaturedItem(item.id, !item.isFeatured);
      if (res && "error" in res) toast.error(res.error);
      else
        toast.success(
          item.isFeatured ? "Removed from featured" : "Added to featured",
        );
    } catch {
      toast.error("Failed to update");
    } finally {
      setIsToggling(false);
    }
  };

  const handleVisibilityToggle = async () => {
    setIsTogglingVisibility(true);
    try {
      const res = await toggleShopItemVisibility(item.id, !item.isVisible);
      if (res && "error" in res) toast.error(res.error);
      else toast.success(item.isVisible ? "Item hidden" : "Item visible");
    } catch {
      toast.error("Failed to update visibility");
    } finally {
      setIsTogglingVisibility(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await deleteShopItem(item.id);
      if ("error" in res) toast.error(res.error);
      else toast.success("Item deleted");
    } catch {
      toast.error("Failed to delete");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      className={`flex flex-col items-start sm:flex-row sm:items-center justify-between p-4 border rounded-lg gap-4 ${
        !item.isVisible ? "bg-muted/50 opacity-70" : ""
      }`}
    >
      <div className="flex items-center gap-4 w-full">
        <div className="relative size-12 bg-muted rounded overflow-hidden flex items-center justify-center">
          {item.type === "USERNAME_EFFECT" ? (
            // Username Effect Preview
            <div className="flex items-center justify-center w-full h-full p-1">
              <span
                className="text-xs font-bold"
                style={{
                  fontFamily:
                    (
                      item.badgeConfig as {
                        fontFamily?: string;
                        color?: string;
                      }
                    )?.fontFamily || "inherit",
                  color:
                    (
                      item.badgeConfig as {
                        fontFamily?: string;
                        color?: string;
                      }
                    )?.color || item.imageUrl,
                }}
              >
                Aa
              </span>
            </div>
          ) : item.type === "THEME" ? (
            // Theme Icon (Palette)
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-6 text-primary"
            >
              <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
              <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
              <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
              <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
              <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
            </svg>
          ) : item.type === "PET_PACK" ? (
            // Pet Pack Preview
            <div className="flex items-center justify-center w-full h-full p-2 bg-primary/10">
              <span className="text-[10px] font-bold text-primary uppercase text-center leading-none">
                Pet Pack
              </span>
            </div>
          ) : item.imageUrl.startsWith("#") ? (
            // Badge Color Preview
            <div
              className="px-2 py-1 rounded-full text-xs font-bold text-white"
              style={{
                backgroundColor: item.imageUrl,
                textShadow: "0 0 2px rgba(0,0,0,0.8), 0 0 4px rgba(0,0,0,0.6)",
              }}
            >
              {item.badgeText || "Badge"}
            </div>
          ) : (
            // Regular Image
            <Image
              src={item.imageUrl}
              alt={item.name}
              fill
              className="object-contain"
            />
          )}
        </div>
        <div>
          <p className="font-bold flex items-center gap-2">
            {item.name}
            <span className="text-xs bg-muted px-2 py-0.5 rounded border">
              {item.type}
            </span>
            {!item.isVisible && (
              <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded border border-dashed">
                Hidden
              </span>
            )}
          </p>
          <p className="text-sm text-muted-foreground">{item.price} BP</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          size="icon"
          variant="ghost"
          title={item.isVisible ? "Hide from shop" : "Show in shop"}
          onClick={handleVisibilityToggle}
          disabled={isTogglingVisibility}
        >
          {isTogglingVisibility ? (
            <IconLoader2 className="size-4 animate-spin" />
          ) : item.isVisible ? (
            <IconEye className="size-4" />
          ) : (
            <IconEyeOff className="size-4 text-muted-foreground" />
          )}
        </Button>

        <Button
          size="icon"
          variant="ghost"
          title="Toggle Featured"
          onClick={handleToggle}
          disabled={isToggling}
        >
          {isToggling ? (
            <IconLoader2 className="size-4 animate-spin" />
          ) : item.isFeatured ? (
            <IconStarFilled className="text-yellow-500 size-4" />
          ) : (
            <IconStar className="size-4" />
          )}
        </Button>

        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogTrigger asChild>
            <Button size="icon" variant="ghost" title="Edit Item">
              <IconPencil className="size-4" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Item</DialogTitle>
              <DialogDescription>
                Make changes to the shop item here.
              </DialogDescription>
            </DialogHeader>
            <ShopItemForm
              initialData={item}
              onSuccess={() => setIsEditOpen(false)}
            />
          </DialogContent>
        </Dialog>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              size="icon"
              variant="ghost"
              className="text-destructive hover:text-destructive"
              disabled={isDeleting}
            >
              {isDeleting ? (
                <IconLoader2 className="size-4 animate-spin" />
              ) : (
                <IconTrash className="size-4" />
              )}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the
                item &quot;{item.name}&quot; and remove it from all users&apos;
                inventories.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete Item
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
