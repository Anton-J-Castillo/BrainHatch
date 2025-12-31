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
import { IconPicker } from "@/components/cosmetics/IconPicker";
import { EffectPicker } from "@/components/cosmetics/EffectPicker";
import { Crown } from "lucide-react";
import { getBadgeIcon } from "@/lib/badge-icons";
import { cn } from "@/lib/utils";

export function AddShopItemForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>("");
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [itemType, setItemType] = useState<string>("BORDER");
  const [badgeColor, setBadgeColor] = useState<string>("#3b82f6");
  const [badgeText, setBadgeText] = useState<string>("");
  const [badgeIcon, setBadgeIcon] = useState<string>("");

  // Advanced Styles
  const [textColor, setTextColor] = useState<string>("#ffffff");
  const [outlineColor, setOutlineColor] = useState<string>("transparent");
  const [borderRadius, setBorderRadius] = useState<string>("9999px");
  const [borderColor, setBorderColor] = useState<string>("transparent");
  const [borderSize, setBorderSize] = useState<string>("0px");
  const [effect, setEffect] = useState<string[]>(["none"]);
  const shadowColor = "rgba(0,0,0,0.5)";
  const glowColor = "rgba(59, 130, 246, 0.5)";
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

        const badgeConfig = {
          textColor,
          outlineColor,
          borderRadius,
          borderColor,
          borderSize,
          effect,
          shadowColor,
          glowColor,
        };
        formData.set("badgeConfig", JSON.stringify(badgeConfig));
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
        setEffect(["none"]);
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
                        onChange={(e) => setBadgeColor(e.target.value)}
                        className="h-10 w-12 rounded border cursor-pointer shrink-0"
                      />
                      <Input
                        value={badgeColor}
                        onChange={(e) => setBadgeColor(e.target.value)}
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
                        onChange={(e) => setTextColor(e.target.value)}
                        className="h-10 w-12 rounded border cursor-pointer shrink-0"
                      />
                      <Input
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value)}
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
                          outlineColor === "transparent"
                            ? "#000000"
                            : outlineColor
                        }
                        onChange={(e) => setOutlineColor(e.target.value)}
                        className="h-10 w-12 rounded border cursor-pointer shrink-0"
                      />
                      <Select
                        value={outlineColor}
                        onValueChange={setOutlineColor}
                      >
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
                          borderColor === "transparent"
                            ? "#ffffff"
                            : borderColor
                        }
                        onChange={(e) => setBorderColor(e.target.value)}
                        className="h-10 w-12 rounded border cursor-pointer shrink-0"
                      />
                      <Input
                        value={borderColor}
                        onChange={(e) => setBorderColor(e.target.value)}
                        placeholder="transparent"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Border Size (px)</Label>
                    <Input
                      type="number"
                      value={borderSize.replace("px", "")}
                      onChange={(e) => setBorderSize(`${e.target.value}px`)}
                      min="0"
                      max="10"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Border Radius (px)</Label>
                    <Input
                      type="number"
                      value={borderRadius
                        .replace("px", "")
                        .replace("9999", "20")}
                      onChange={(e) => setBorderRadius(`${e.target.value}px`)}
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
                </div>

                <div className="mt-4 p-6 bg-muted rounded-xl border-2 border-dashed flex flex-col items-center gap-4">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Live Preview
                  </span>

                  <div
                    className={cn(
                      "px-4 py-1.5 text-sm font-bold inline-flex items-center gap-2 transition-all duration-300 relative",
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
                      effect.includes("lightning") && "badge-lightning"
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
                      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[inherit]">
                        {[
                          { t: "10%", l: "20%", d: "0.2s" },
                          { t: "80%", l: "10%", d: "0.8s" },
                          { t: "40%", l: "85%", d: "1.4s" },
                          { l: "50%", t: "5%", d: "1.1s" },
                        ].map((s, i) => (
                          <span
                            key={i}
                            className="absolute text-yellow-300 animate-star-fade size-1"
                            style={{
                              top: s.t,
                              left: s.l,
                              animationDelay: s.d,
                            }}
                          >
                            ✦
                          </span>
                        ))}
                      </div>
                    )}
                    <div
                      className={cn(
                        "px-4 py-1.5 inline-flex items-center gap-2 w-full h-full relative z-1",
                        effect.includes("stripe") && "animate-stripe"
                      )}
                      style={{
                        backgroundColor: badgeColor,
                        color: textColor,
                        borderRadius:
                          borderRadius === "9999px"
                            ? "9999px"
                            : parseInt(borderRadius) > 2
                            ? `${parseInt(borderRadius) - 2}px`
                            : borderRadius,
                        border: `${borderSize} solid ${borderColor}`,
                        textShadow:
                          outlineColor !== "transparent"
                            ? `0 0 2px ${outlineColor}, 0 0 4px ${outlineColor}`
                            : "none",
                        boxShadow: effect.includes("glow")
                          ? `0 0 15px ${glowColor}`
                          : effect.includes("shadow")
                          ? `0 4px 6px -1px ${shadowColor}`
                          : "none",
                      }}
                    >
                      {badgeIcon &&
                        (() => {
                          const IconComponent = getBadgeIcon(badgeIcon);
                          return IconComponent ? (
                            <IconComponent className="size-4" />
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
                  </div>

                  {effect.some((e) => e !== "none") && (
                    <p className="text-[10px] text-primary animate-pulse uppercase font-black tracking-widest">
                      {effect.filter((e) => e !== "none").join(" + ")} Active!
                      ✨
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
            Create Item
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
