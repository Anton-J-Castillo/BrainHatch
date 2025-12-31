"use client";

import { Button } from "@/components/ui/button";
import { deleteShopItem, toggleFeaturedItem } from "../actions";
import {
  IconTrash,
  IconStar,
  IconStarFilled,
  IconLoader2,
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

interface ShopItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  type: string;
  imageUrl: string;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
  badgeText?: string | null;
}

export function ShopItemRow({ item }: { item: ShopItem }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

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
    <div className="flex items-center justify-between p-4 border rounded-lg">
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
          </p>
          <p className="text-sm text-muted-foreground">{item.price} BP</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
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
