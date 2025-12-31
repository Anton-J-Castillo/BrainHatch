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
import { createShopItem, updateShopItem } from "../actions";
import { toast } from "sonner";
import { useState, useRef } from "react";
import { IconLoader2, IconUpload } from "@tabler/icons-react";
import Image from "next/image";
import { IconPicker } from "@/components/cosmetics/IconPicker";
import { EffectPicker } from "@/components/cosmetics/EffectPicker";
import { Crown } from "lucide-react";
import { getBadgeIcon } from "@/lib/badge-icons";
import { cn } from "@/lib/utils";
import { BadgeConfig } from "@/components/cosmetics/UserBadge";

interface ShopItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  type: string;
  imageUrl: string;
  isFeatured: boolean;
  isVisible: boolean;
  badgeText?: string | null;
  badgeIcon?: string | null;
  badgeConfig?: unknown;
}

interface ShopItemFormProps {
  initialData?: ShopItem;
  onSuccess?: () => void;
}

export function ShopItemForm({ initialData, onSuccess }: ShopItemFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  // Parse initial config
  const initialConfig = initialData?.badgeConfig as BadgeConfig | undefined;

  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>(
    initialData?.imageUrl && !initialData.imageUrl.startsWith("#")
      ? initialData.imageUrl
      : ""
  );
  const [previewUrl, setPreviewUrl] = useState<string>(
    initialData?.imageUrl && !initialData.imageUrl.startsWith("#")
      ? initialData.imageUrl
      : ""
  );

  const [itemType, setItemType] = useState<string>(
    initialData?.type || "BORDER"
  );
  const [badgeColor, setBadgeColor] = useState<string>(
    initialData?.imageUrl && initialData.imageUrl.startsWith("#")
      ? initialData.imageUrl
      : "#3b82f6"
  );
  const [badgeText, setBadgeText] = useState<string>(
    initialData?.badgeText || ""
  );
  const [badgeIcon, setBadgeIcon] = useState<string>(
    initialData?.badgeIcon || ""
  );

  // Advanced Styles
  const [textColor, setTextColor] = useState<string>(
    initialConfig?.textColor || "#ffffff"
  );
  const [outlineColor, setOutlineColor] = useState<string>(
    initialConfig?.outlineColor || "transparent"
  );
  const [borderRadius, setBorderRadius] = useState<string>(
    initialConfig?.borderRadius || "9999px"
  );
  const [borderColor, setBorderColor] = useState<string>(
    initialConfig?.borderColor || "transparent"
  );
  const [borderSize, setBorderSize] = useState<string>(
    initialConfig?.borderSize || "0px"
  );
  const [effect, setEffect] = useState<string[]>(
    Array.isArray(initialConfig?.effect)
      ? initialConfig.effect
      : initialConfig?.effect
      ? [initialConfig.effect]
      : ["none"]
  );
  const [bgImageUrl, setBgImageUrl] = useState<string>(
    initialConfig?.backgroundImage || ""
  );
  const [bgPreviewUrl, setBgPreviewUrl] = useState<string>(
    initialConfig?.backgroundImage || ""
  );
  const [bgIsUploading, setBgIsUploading] = useState(false);
  const glowColor = initialConfig?.glowColor || "rgba(59, 130, 246, 0.5)";

  const fileInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);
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

  const handleBgFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setBgPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Upload file
    setBgIsUploading(true);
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
        setBgImageUrl(data.url);
        toast.success("Background image uploaded!");
      }
    } catch {
      toast.error("Failed to upload background image");
    } finally {
      setBgIsUploading(false);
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

        const badgeConfig = {
          textColor,
          outlineColor,
          borderRadius,
          borderColor,
          borderSize,
          effect,
          shadowColor: "rgba(0,0,0,0.5)",
          glowColor,
          backgroundImage: bgImageUrl || null,
        };
        formData.set("badgeConfig", JSON.stringify(badgeConfig));
      }

      let res;
      if (initialData) {
        res = await updateShopItem(initialData.id, formData);
      } else {
        res = await createShopItem(formData);
      }

      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success(
          initialData
            ? "Item updated successfully"
            : "Item created successfully"
        );
        if (!initialData) {
          // Reset form only if creating
          formRef.current?.reset();
          setUploadedImageUrl("");
          setPreviewUrl("");
          setBgImageUrl("");
          setBgPreviewUrl("");
          setBadgeColor("#3b82f6");
          setBadgeText("");
          setBadgeIcon("");
          setEffect(["none"]);
          setItemType("BORDER");
        }
        if (onSuccess) onSuccess();
      }
    } catch {
      toast.error(
        initialData ? "Failed to update item" : "Failed to create item"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleTypeChange = (value: string) => {
    setItemType(value);
    if (!initialData) {
      // Reset upload state when switching types mostly to avoid confusion
      // but keep if we are editing and just exploring types (unlikely use case)
      if (value !== "BADGE") {
        setUploadedImageUrl("");
        setPreviewUrl("");
      }
    }
  };

  const isBadgeType = itemType === "BADGE";
  const isReadyToSubmit = isBadgeType ? badgeColor : uploadedImageUrl;

  // Wrap in Card only if not initialData (implies full page form), otherwise simple div for modal?
  // Actually, keeping Card style is fine for consistency.

  const FormContent = (
    <form ref={formRef} action={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Item Name</Label>
        <Input
          name="name"
          required
          placeholder="e.g. Gold Border"
          defaultValue={initialData?.name}
        />
      </div>
      <div className="space-y-2">
        <Label>Description</Label>
        <Input
          name="description"
          placeholder="Brief description"
          defaultValue={initialData?.description || ""}
        />
      </div>
      <div className="space-y-2">
        <Label>Price (BP)</Label>
        <Input
          name="price"
          type="number"
          required
          min="0"
          defaultValue={initialData?.price || "100"}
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
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setBadgeText(e.target.value)
              }
              placeholder="e.g., Creator, Admin, VIP"
              maxLength={20}
              required
            />
          </div>

          <div className="space-y-4 border p-4 rounded-lg bg-muted/30">
            <h4 className="font-semibold text-sm">Advanced Styling</h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Badge Icon (Searchable)</Label>
                <IconPicker value={badgeIcon} onChange={setBadgeIcon} />
              </div>

              <div className="space-y-2">
                <Label>Background Color</Label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={badgeColor}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setBadgeColor(e.target.value)
                    }
                    className="h-10 w-12 rounded border cursor-pointer shrink-0"
                  />
                  <Input
                    value={badgeColor}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setBadgeColor(e.target.value)
                    }
                    placeholder="#3b82f6"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Text Color</Label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setTextColor(e.target.value)
                    }
                    className="h-10 w-12 rounded border cursor-pointer shrink-0"
                  />
                  <Input
                    value={textColor}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setTextColor(e.target.value)
                    }
                    placeholder="#ffffff"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Outline Color (Text Shadow)</Label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={
                      outlineColor === "transparent" ? "#000000" : outlineColor
                    }
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setOutlineColor(e.target.value)
                    }
                    className="h-10 w-12 rounded border cursor-pointer shrink-0"
                  />
                  <Select value={outlineColor} onValueChange={setOutlineColor}>
                    <SelectTrigger className="flex-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="transparent">None</SelectItem>
                      <SelectItem value="#000000">Black</SelectItem>
                      <SelectItem value="#ffffff">White</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Border Color</Label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={
                      borderColor === "transparent" ? "#ffffff" : borderColor
                    }
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setBorderColor(e.target.value)
                    }
                    className="h-10 w-12 rounded border cursor-pointer shrink-0"
                  />
                  <Input
                    value={borderColor}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setBorderColor(e.target.value)
                    }
                    placeholder="transparent"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Border Size (px)</Label>
                <Input
                  type="number"
                  value={borderSize.replace("px", "")}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setBorderSize(`${e.target.value}px`)
                  }
                  min="0"
                  max="10"
                />
              </div>

              <div className="space-y-2">
                <Label>Border Radius (px)</Label>
                <Input
                  type="number"
                  value={borderRadius.replace("px", "").replace("9999", "20")}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setBorderRadius(`${e.target.value}px`)
                  }
                  min="0"
                  max="20"
                  placeholder="9999 for pill"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setBorderRadius("9999px")}
                  className="text-[10px] h-6 px-2"
                >
                  Use Pill (9999px)
                </Button>
              </div>

              <div className="space-y-2">
                <Label>Special Effect</Label>
                <EffectPicker value={effect} onChange={setEffect} />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label>Badge Background Image (Optional)</Label>
                <div className="flex items-center gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => bgInputRef.current?.click()}
                    disabled={bgIsUploading}
                    className="w-full h-24 border-dashed border-2 flex flex-col gap-2"
                  >
                    {bgIsUploading ? (
                      <IconLoader2 className="size-6 animate-spin" />
                    ) : bgPreviewUrl ? (
                      <div className="relative size-16 rounded overflow-hidden">
                        <Image
                          src={bgPreviewUrl}
                          alt="Preview"
                          fill
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <>
                        <IconUpload className="size-6 text-muted-foreground" />
                        <span className="text-xs">Upload Background</span>
                      </>
                    )}
                  </Button>
                  <input
                    type="file"
                    ref={bgInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={handleBgFileChange}
                  />
                  {bgImageUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setBgImageUrl("");
                        setBgPreviewUrl("");
                      }}
                    >
                      Clear
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 p-6 bg-muted rounded-xl border-2 border-dashed flex flex-col items-center gap-4">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Live Preview
              </span>

              <div
                className={cn(
                  "px-4 py-1.5 text-sm font-bold inline-flex items-center gap-2 transition-all duration-300 relative overflow-hidden group/preview",
                  effect.includes("rgb") &&
                    "animate-gradient-x p-[2px] rounded-full",
                  effect.includes("radiant") && "animate-radiant",
                  effect.includes("shiny") && "animate-shiny",
                  effect.includes("pulse") && "animate-pulse-slow",
                  effect.includes("enlarge") && "animate-enlarge-shrink",
                  effect.includes("glitch") && "animate-glitch",
                  effect.includes("holographic") && "animate-holographic",
                  effect.includes("pixelated") && "pixelated-badge",
                  effect.includes("fire") && "badge-fire",
                  effect.includes("water") && "badge-water",
                  effect.includes("ice") && "badge-ice",
                  effect.includes("lightning") && "badge-lightning",
                  effect.includes("stripe") && "animate-stripe"
                )}
                style={{
                  borderRadius: borderRadius,
                  background: effect.includes("rgb")
                    ? "linear-gradient(to right, #ef4444, #eab308, #22c55e, #3b82f6, #ef4444)"
                    : undefined,
                }}
              >
                {effect.includes("crowned") && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]">
                    <Crown className="size-4 rotate-12" />
                  </div>
                )}
                {effect.includes("stars") && (
                  <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[inherit] z-5">
                    {[
                      { t: "10%", l: "20%", d: "0.2s" },
                      { t: "80%", l: "10%", d: "0.8s" },
                      { t: "40%", l: "85%", d: "1.4s" },
                      { t: "15%", l: "70%", d: "2.1s" },
                      { t: "85%", l: "75%", d: "0.5s" },
                      { t: "50%", l: "5%", d: "1.1s" },
                    ].map((s, i) => (
                      <span
                        key={i}
                        className="absolute text-yellow-300 animate-star-fade size-1.5 flex items-center justify-center leading-none"
                        style={{
                          top: s.t,
                          left: s.l,
                          animationDelay: s.d,
                          fontSize: "8px",
                        }}
                      >
                        ✦
                      </span>
                    ))}
                  </div>
                )}
                <div
                  className={cn(
                    "px-4 py-1.5 inline-flex items-center gap-2 w-full h-full relative z-1 rounded-[inherit]"
                  )}
                  style={{
                    backgroundColor: bgImageUrl ? "transparent" : badgeColor,
                    color: textColor,
                    border:
                      borderSize !== "0px"
                        ? `${borderSize} solid ${borderColor}`
                        : "none",
                    borderRadius,
                    textShadow:
                      outlineColor !== "transparent"
                        ? `0 0 2px ${outlineColor}, 0 0 4px ${outlineColor}`
                        : "0 0 2px rgba(0,0,0,0.8)",
                    boxShadow: effect.includes("glow")
                      ? `0 0 10px ${glowColor}`
                      : effect.includes("shadow")
                      ? `0 4px 6px -1px rgba(0,0,0,0.5)`
                      : undefined,
                  }}
                >
                  {bgImageUrl && (
                    <div className="absolute inset-0 -z-10 overflow-hidden rounded-[inherit]">
                      <Image
                        src={bgImageUrl}
                        alt="Background"
                        fill
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-black/10" />
                    </div>
                  )}
                  {badgeIcon &&
                    badgeIcon !== "none" &&
                    (() => {
                      const IconComponent = getBadgeIcon(badgeIcon);
                      return IconComponent ? (
                        <IconComponent
                          className="size-4"
                          style={{
                            color: textColor ? "currentColor" : undefined,
                          }}
                        />
                      ) : null;
                    })()}
                  <span className="relative">
                    {badgeText || "Badge Preview"}
                    {effect.includes("glitch") && (
                      <>
                        <span className="absolute inset-0 text-[#ff00c1] opacity-70 animate-glitch-1 -z-1 translate-x-1">
                          {badgeText || "Badge Preview"}
                        </span>
                        <span className="absolute inset-0 text-[#00fff0] opacity-70 animate-glitch-2 -z-1 -translate-x-1">
                          {badgeText || "Badge Preview"}
                        </span>
                      </>
                    )}
                  </span>
                </div>

                {effect.includes("shiny") && (
                  <div className="absolute inset-0 -translate-x-full group-hover/preview:animate-[shimmer_1.5s_infinite] bg-linear-to-r from-transparent via-white/40 to-transparent z-20" />
                )}
              </div>

              {effect.some((e) => e !== "none") && (
                <p className="text-[10px] text-primary animate-pulse uppercase font-black tracking-widest">
                  {effect.filter((e) => e !== "none").join(" + ")} Active! ✨
                </p>
              )}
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
        {initialData ? "Update Item" : "Create Item"}
      </Button>
    </form>
  );

  // If initialData is present, it's likely simplified or wrapped elsewhere,
  // but for now we follow the existing pattern wrapped in a Card
  return (
    <Card className="lg:col-span-1 h-fit border-0 shadow-none lg:border lg:shadow-sm">
      <CardHeader className={cn(initialData && "p-0 pb-4")}>
        {!initialData && (
          <>
            <CardTitle>Add New Item</CardTitle>
            <CardDescription>
              Create a banner, badge, or border.
            </CardDescription>
          </>
        )}
      </CardHeader>
      <CardContent className={cn(initialData && "p-0")}>
        {FormContent}
      </CardContent>
    </Card>
  );
}
