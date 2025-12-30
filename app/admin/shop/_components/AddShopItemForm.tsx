"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createShopItem } from "../actions";
import { toast } from "sonner";
import { useState, useRef } from "react";
import { IconLoader2, IconUpload } from "@tabler/icons-react";
import Image from "next/image";
import { badgeIcons, getBadgeIcon } from "@/lib/badge-icons";

export function AddShopItemForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>("");
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [itemType, setItemType] = useState<string>("BORDER");
  const [badgeColor, setBadgeColor] = useState<string>("#3b82f6");
  const [badgeText, setBadgeText] = useState<string>("");
  const [badgeIcon, setBadgeIcon] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Upload file
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload-shop-item", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.error) {
        toast.error(data.error);
      } else {
        setUploadedImageUrl(data.url);
        toast.success("Image uploaded!");
      }
    } catch {
      toast.error("Failed to upload image");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (formData: FormData) => {
    // For badges, use the color picker value
    const finalImageUrl = itemType === "BADGE" ? badgeColor : uploadedImageUrl;

    if (!finalImageUrl) {
      toast.error(
        itemType === "BADGE"
          ? "Please select a color"
          : "Please upload an image first"
      );
      return;
    }

    setIsLoading(true);
    try {
      // Add the image URL (or color for badges) to formData
      formData.set("imageUrl", finalImageUrl);

      // Add badge text and icon if it's a badge type
      if (itemType === "BADGE") {
        if (badgeText) {
          formData.set("badgeText", badgeText);
        }
        if (badgeIcon && badgeIcon !== "none") {
          formData.set("badgeIcon", badgeIcon);
        }
      }

      const res = await createShopItem(formData);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Item created successfully");
        // Reset form
        formRef.current?.reset();
        setUploadedImageUrl("");
        setPreviewUrl("");
        setBadgeColor("#3b82f6");
        setBadgeText("");
        setBadgeIcon("");
        setItemType("BORDER");
      }
    } catch {
      toast.error("Failed to create item");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTypeChange = (value: string) => {
    setItemType(value);
    // Reset upload state when switching types
    setUploadedImageUrl("");
    setPreviewUrl("");
  };

  const isBadgeType = itemType === "BADGE";
  const isReadyToSubmit = isBadgeType ? badgeColor : uploadedImageUrl;

  return (
    <Card className="lg:col-span-1 h-fit">
      <CardHeader>
        <CardTitle>Add New Item</CardTitle>
        <CardDescription>Create a banner, badge, or border.</CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Item Name</Label>
            <Input name="name" required placeholder="e.g. Gold Border" />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Input name="description" placeholder="Brief description" />
          </div>
          <div className="space-y-2">
            <Label>Price (BP)</Label>
            <Input
              name="price"
              type="number"
              required
              min="0"
              defaultValue="100"
            />
          </div>
          <div className="space-y-2">
            <Label>Type</Label>
            <Select
              name="type"
              required
              value={itemType}
              onValueChange={handleTypeChange}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BORDER">Avatar Border</SelectItem>
                <SelectItem value="BADGE">Title Badge</SelectItem>
                <SelectItem value="BANNER">Profile Banner</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isBadgeType ? (
            <>
              <div className="space-y-2">
                <Label>Badge Text</Label>
                <Input
                  name="badgeText"
                  value={badgeText}
                  onChange={(e) => setBadgeText(e.target.value)}
                  placeholder="e.g., Creator, Admin, VIP"
                  maxLength={20}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Badge Icon (Optional)</Label>
                <Select
                  value={badgeIcon || "none"}
                  onValueChange={(value) => setBadgeIcon(value === "none" ? "" : value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select an icon" />
                  </SelectTrigger>
                  <SelectContent>
                    {badgeIcons.map((icon) => {
                      const IconComponent = icon.value ? getBadgeIcon(icon.value) : null;
                      const itemValue = icon.value || "none";
                      return (
                        <SelectItem key={itemValue} value={itemValue}>
                          <div className="flex items-center gap-2">
                            {IconComponent && <IconComponent className="size-4" />}
                            <span>{icon.name}</span>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Badge Color</Label>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={badgeColor}
                    onChange={(e) => setBadgeColor(e.target.value)}
                    className="h-10 w-20 rounded border cursor-pointer"
                  />
                  <Input
                    value={badgeColor}
                    onChange={(e) => setBadgeColor(e.target.value)}
                    placeholder="#3b82f6"
                    className="flex-1"
                  />
                </div>
                <div className="mt-2 p-4 bg-muted rounded border flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    Preview:
                  </span>
                  <div
                    className="px-3 py-1 rounded-full text-xs font-bold text-white inline-flex items-center gap-1"
                    style={{
                      backgroundColor: badgeColor,
                      textShadow:
                        "0 0 2px rgba(0,0,0,0.8), 0 0 4px rgba(0,0,0,0.6)",
                    }}
                  >
                    {badgeIcon && (() => {
                      const IconComponent = getBadgeIcon(badgeIcon);
                      return IconComponent ? <IconComponent className="size-3" /> : null;
                    })()}
                    {badgeText || "Badge"}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-2">
              <Label>Item Image</Label>
              <div className="flex flex-col gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isLoading}
                  className="w-full"
                >
                  {isLoading ? (
                    <IconLoader2 className="mr-2 size-4 animate-spin" />
                  ) : (
                    <IconUpload className="mr-2 size-4" />
                  )}
                  {uploadedImageUrl ? "Change Image" : "Upload Image"}
                </Button>

                {previewUrl && (
                  <div className="relative w-full h-32 bg-muted rounded border overflow-hidden">
                    <Image
                      src={previewUrl}
                      alt="Preview"
                      fill
                      className="object-contain p-2"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={isLoading || !isReadyToSubmit}
          >
            {isLoading && <IconLoader2 className="mr-2 size-4 animate-spin" />}
            Create Item
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
