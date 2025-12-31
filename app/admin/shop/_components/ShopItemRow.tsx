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
          item.isFeatured ? "Removed from featured" : "Added to featured"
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
      className={`flex items-center justify-between p-4 border rounded-lg ${
        !item.isVisible ? "bg-muted/50 opacity-70" : ""
      }`}
    >
      <div className="flex items-center gap-4">
        <div className="relative size-12 bg-muted rounded overflow-hidden flex items-center justify-center">
          {item.imageUrl.startsWith("#") ? (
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
