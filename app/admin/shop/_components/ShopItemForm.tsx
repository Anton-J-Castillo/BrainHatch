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
import { Crown, Trash, Plus } from "lucide-react";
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
  packContent?: unknown;
}

interface ShopItemFormProps {
  initialData?: ShopItem;
  onSuccess?: () => void;
}

// Helper to safely parse pack content
const parsePackContent = (content: unknown) => {
  if (!content) return [];
  if (Array.isArray(content)) return content;
  // If it's a Prisma JsonValue that's not an array (unlikely for this field but possible), return empty
  return [];
};

export function ShopItemForm({ initialData, onSuccess }: ShopItemFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  // Parse initial config
  const initialConfig = initialData?.badgeConfig as BadgeConfig | undefined;

  // Pet Pack State
  const [packPets, setPackPets] = useState<
    {
      id: string; // for key
      itemId?: string; // actual DB id if exists
      name: string;
      rarity: string;
      chance: string;
      imageUrl: string;
      previewUrl: string;
    }[]
  >(() => {
    const rawContent = initialData?.packContent;
    const content = parsePackContent(rawContent);

    // Map existing content to state format
    // expects content to be array of { itemId, chance, name, rarity, imageUrl }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return content.map((pet: any) => ({
      id: Math.random().toString(36).substring(7), // temporary UI key
      itemId: pet.itemId,
      name: pet.name || "",
      rarity: pet.rarity || "Common",
      chance: (pet.chance * 100).toString(), // convert decimal back to percentage string
      imageUrl: pet.imageUrl || "",
      previewUrl: pet.imageUrl || "",
    }));
  });

  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>(
    initialData?.imageUrl && !initialData.imageUrl.startsWith("#")
      ? initialData.imageUrl
      : "",
  );
  const [previewUrl, setPreviewUrl] = useState<string>(
    initialData?.imageUrl && !initialData.imageUrl.startsWith("#")
      ? initialData.imageUrl
      : "",
  );

  const [itemType, setItemType] = useState<string>(
    initialData?.type || "BADGE",
  );
  const [badgeColor, setBadgeColor] = useState<string>(
    initialData?.imageUrl && initialData.imageUrl.startsWith("#")
      ? initialData.imageUrl
      : "#3b82f6",
  );
  const [badgeText, setBadgeText] = useState<string>(
    initialData?.badgeText || "",
  );
  const [badgeIcon, setBadgeIcon] = useState<string>(
    initialData?.badgeIcon || "",
  );

  // Name Effect State
  const [effectType, setEffectType] = useState<string>(
    initialConfig?.effectType || "rgb",
  );
  const [fontFamily, setFontFamily] = useState<string>(
    initialConfig?.fontFamily || "Inter",
  );
  const [fontSize, setFontSize] = useState<string>(
    initialConfig?.fontSize || "1rem",
  );

  // Theme State
  const [themeId, setThemeId] = useState<string>(
    initialConfig?.themeId || "default",
  );

  // Advanced Styles
  const [textColor, setTextColor] = useState<string>(
    initialConfig?.textColor || "#ffffff",
  );
  const [outlineColor, setOutlineColor] = useState<string>(
    initialConfig?.outlineColor || "transparent",
  );
  const [borderRadius, setBorderRadius] = useState<string>(
    initialConfig?.borderRadius || "9999px",
  );
  const [borderColor, setBorderColor] = useState<string>(
    initialConfig?.borderColor || "transparent",
  );
  const [borderSize, setBorderSize] = useState<string>(
    initialConfig?.borderSize || "0px",
  );
  const [effect, setEffect] = useState<string[]>(
    Array.isArray(initialConfig?.effect)
      ? initialConfig.effect
      : initialConfig?.effect
        ? [initialConfig.effect]
        : ["none"],
  );
  const [bgImageUrl, setBgImageUrl] = useState<string>(
    initialConfig?.backgroundImage || "",
  );
  const [bgPreviewUrl, setBgPreviewUrl] = useState<string>(
    initialConfig?.backgroundImage || "",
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
        toast.error(`Upload failed: ${data.error}`);
      } else {
        setUploadedImageUrl(data.url);
        toast.success("Image uploaded!");
      }
    } catch (error: unknown) {
      const err = error as Error;
      toast.error(`Failed to upload image: ${err.message}`);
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
        toast.error(`Upload failed: ${data.error}`);
      } else {
        setBgImageUrl(data.url);
        toast.success("Background image uploaded!");
      }
    } catch (error: unknown) {
      const err = error as Error;
      toast.error(`Failed to upload background image: ${err.message}`);
    } finally {
      setBgIsUploading(false);
    }
  };

  const isBadgeType = itemType === "BADGE";
  const isReadyToSubmit =
    isBadgeType || itemType === "USERNAME_EFFECT" || itemType === "THEME"
      ? true // Validated in handleSubmit
      : uploadedImageUrl;

  const handleSubmit = async (formData: FormData) => {
    // For badges, use the color picker value
    // For Name Effects/Themes, we might not have an image, so we use a placeholder or color if available
    let finalImageUrl = uploadedImageUrl;

    if (itemType === "BADGE") {
      finalImageUrl = badgeColor;
    } else if (itemType === "USERNAME_EFFECT") {
      // Allow empty image for effects (will use color/CSS)
      finalImageUrl = finalImageUrl || badgeColor || "#3b82f6";
    } else if (itemType === "THEME") {
      // Allow empty image for themes (will use ID)
      finalImageUrl = finalImageUrl || "/placeholder-theme.png";
    }

    if (
      !finalImageUrl &&
      itemType !== "USERNAME_EFFECT" &&
      itemType !== "THEME"
    ) {
      toast.error(
        itemType === "BADGE"
          ? "Please select a color"
          : "Please upload an image first",
      );
      return;
    }

    setIsLoading(true);
    try {
      // Explicitly set the type from state to ensure it's correct
      formData.set("type", itemType);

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
      } else if (itemType === "USERNAME_EFFECT") {
        // For name effects, store the configuration
        const effectConfig = {
          effectType,
          fontFamily,
          fontSize,
          color: badgeColor, // Re-use badgeColor for primary text color
        };
        formData.set("badgeConfig", JSON.stringify(effectConfig));
        // Use a placeholder image or a generated preview if possible
        // For now, we rely on the color as the 'image' if none uploaded
        if (!uploadedImageUrl) {
          formData.set("imageUrl", badgeColor);
        }
      } else if (itemType === "THEME") {
        const themeConfig = {
          themeId,
        };
        formData.set("badgeConfig", JSON.stringify(themeConfig));
        // Themes might need a preview image uploaded
      } else if (itemType === "PET_PACK") {
        if (packPets.length === 0) {
          toast.error("Please add at least one pet to the pack");
          setIsLoading(false);
          return;
        }
        // Validation: Ensure all pets have images and names
        const incomplete = packPets.some((p) => !p.name || !p.imageUrl);
        if (incomplete) {
          toast.error("All pets must have a name and an image");
          setIsLoading(false);
          return;
        }

        // Pass the pet definitions to the action
        // Include itemId if it exists to preserve the reference
        const cleanPackPets = packPets.map(
          ({ itemId, name, rarity, chance, imageUrl }) => ({
            itemId, // Pass this back to backend
            name,
            rarity,
            chance,
            imageUrl,
          }),
        );
        formData.set("packContent", JSON.stringify(cleanPackPets));

        // Use a placeholder for the pack image if not uploaded, or require it
        if (!uploadedImageUrl) {
          toast.error("Please upload an image for the pack itself");
          setIsLoading(false);
          return;
        }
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
            : "Item created successfully",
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
        initialData ? "Failed to update item" : "Failed to create item",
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
            <SelectItem value="BADGE">Title Badge</SelectItem>
            <SelectItem value="BANNER">Profile Banner</SelectItem>
            <SelectItem value="THEME">Profile Theme</SelectItem>
            <SelectItem value="USERNAME_EFFECT">Name Effect</SelectItem>
            <SelectItem value="PET">Pet (Single)</SelectItem>
            <SelectItem value="PET_PACK">Pet Pack (Bundle)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {itemType === "PET_PACK" ? (
        <div className="space-y-4 border p-4 rounded-lg bg-muted/30">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-sm">Pack Contents</h4>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => {
                setPackPets([
                  ...packPets,
                  {
                    id: Math.random().toString(36).substring(7),
                    name: "",
                    rarity: "Common",
                    chance: "10",
                    imageUrl: "",
                    previewUrl: "",
                  },
                ]);
              }}
            >
              <Plus className="mr-2 size-4" /> Add Pet
            </Button>
          </div>

          <div className="space-y-4">
            {packPets.map((pet, index) => (
              <div
                key={pet.id}
                className="grid grid-cols-12 gap-2 items-end border p-3 rounded-md bg-background"
              >
                <div className="col-span-12 md:col-span-2">
                  {/* Image Upload for Pet */}
                  <div
                    className="relative size-16 bg-muted rounded border overflow-hidden cursor-pointer group hover:opacity-80 transition-opacity"
                    onClick={() =>
                      document.getElementById(`pet-upload-${pet.id}`)?.click()
                    }
                  >
                    {pet.previewUrl ? (
                      <Image
                        src={pet.previewUrl}
                        alt="Pet"
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full w-full text-xs text-center text-muted-foreground p-1">
                        Upload
                      </div>
                    )}
                    <input
                      id={`pet-upload-${pet.id}`}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;

                        // Preview
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          const newPets = [...packPets];
                          newPets[index].previewUrl = reader.result as string;
                          setPackPets(newPets);
                        };
                        reader.readAsDataURL(file);

                        // Upload
                        const formData = new FormData();
                        formData.append("file", file);
                        try {
                          const res = await fetch("/api/upload-shop-item", {
                            method: "POST",
                            body: formData,
                          });
                          const data = await res.json();
                          if (data.url) {
                            const newPets = [...packPets];
                            newPets[index].imageUrl = data.url;
                            setPackPets(newPets);
                            toast.success("Pet image uploaded");
                          } else if (data.error) {
                            toast.error(`Upload failed: ${data.error}`);
                          }
                        } catch (error: unknown) {
                          const err = error as Error;
                          toast.error(
                            `Failed to upload pet image: ${err.message}`,
                          );
                        }
                      }}
                    />
                  </div>
                </div>
                <div className="col-span-12 md:col-span-3">
                  <Label className="text-xs">Name</Label>
                  <Input
                    placeholder="Pet Name"
                    value={pet.name}
                    onChange={(e) => {
                      const newPets = [...packPets];
                      newPets[index].name = e.target.value;
                      setPackPets(newPets);
                    }}
                  />
                </div>
                <div className="col-span-6 md:col-span-3">
                  <Label className="text-xs">Rarity</Label>
                  <Select
                    value={pet.rarity}
                    onValueChange={(val) => {
                      const newPets = [...packPets];
                      newPets[index].rarity = val;
                      // Auto-fill chance based on rarity
                      const rarityChances: Record<string, string> = {
                        Common: "40",
                        Uncommon: "25",
                        Rare: "15",
                        Epic: "10",
                        Legendary: "5",
                        Mythic: "3",
                        Secret: "0.1",
                      };
                      newPets[index].chance = rarityChances[val] || "10";
                      setPackPets(newPets);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Common">Common</SelectItem>
                      <SelectItem value="Uncommon">Uncommon</SelectItem>
                      <SelectItem value="Rare">Rare</SelectItem>
                      <SelectItem value="Epic">Epic</SelectItem>
                      <SelectItem value="Legendary">Legendary</SelectItem>
                      <SelectItem value="Mythic">Mythic</SelectItem>
                      <SelectItem value="Secret">Secret ✨</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-4 md:col-span-3">
                  <Label className="text-xs">Chance (%)</Label>
                  <Input
                    type="number"
                    placeholder="%"
                    value={pet.chance}
                    onChange={(e) => {
                      const newPets = [...packPets];
                      newPets[index].chance = e.target.value;
                      setPackPets(newPets);
                    }}
                  />
                </div>
                <div className="col-span-2 md:col-span-1 flex justify-end">
                  <Button
                    type="button"
                    size="icon"
                    variant="destructive"
                    onClick={() => {
                      setPackPets(packPets.filter((_, i) => i !== index));
                    }}
                  >
                    <Trash className="size-4" />
                  </Button>
                </div>
              </div>
            ))}

            {packPets.length === 0 && (
              <div className="text-center text-muted-foreground text-sm py-8 border-2 border-dashed rounded-lg">
                No pets added to this pack yet.
              </div>
            )}
          </div>

          <div className="space-y-2 pt-4 border-t">
            <Label>Pack Image (Cover)</Label>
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
                {uploadedImageUrl ? "Change Pack Image" : "Upload Pack Image"}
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
        </div>
      ) : itemType === "USERNAME_EFFECT" ? (
        <div className="space-y-4 border p-4 rounded-lg bg-muted/30">
          <h4 className="font-semibold text-sm">Effect Configuration</h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Effect Type</Label>
              <Select value={effectType} onValueChange={setEffectType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rgb">RGB (Rainbow)</SelectItem>
                  <SelectItem value="wave">Wave</SelectItem>
                  <SelectItem value="typewriter">Typewriter</SelectItem>
                  <SelectItem value="glitch">Glitch</SelectItem>
                  <SelectItem value="fire">Fire</SelectItem>
                  <SelectItem value="sparkle">Sparkle</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Base Color</Label>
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
              <Label>Font Family</Label>
              <Select value={fontFamily} onValueChange={setFontFamily}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Inter">Inter (Default)</SelectItem>
                  <SelectItem value="Roboto">Roboto</SelectItem>
                  <SelectItem value="Orbitron">Orbitron (Sci-Fi)</SelectItem>
                  <SelectItem value="Playfair Display">
                    Playfair (Elegant)
                  </SelectItem>
                  <SelectItem value="Press Start 2P">Pixel</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Font Size</Label>
              <Input
                value={fontSize}
                onChange={(e) => setFontSize(e.target.value)}
                placeholder="1rem or 16px"
              />
            </div>
          </div>

          <div className="mt-4 p-6 bg-card rounded-xl border flex flex-col items-center gap-4">
            <span className="text-xs font-bold text-muted-foreground uppercase">
              Preview
            </span>
            <div
              className={cn(
                "text-2xl font-bold px-4 py-2",
                effectType === "rgb" &&
                  "bg-linear-to-r from-red-500 via-green-500 to-blue-500 bg-clip-text text-transparent animate-gradient-x",
                effectType === "glitch" &&
                  "animate-pulse text-red-500 font-mono",
                // Add more standard tailwind classes or custom classes here as needed for preview
              )}
              style={{
                fontFamily: fontFamily,
                fontSize: fontSize,
                color: effectType === "rgb" ? undefined : badgeColor,
              }}
            >
              User Name
            </div>
          </div>
        </div>
      ) : itemType === "THEME" ? (
        <div className="space-y-4 border p-4 rounded-lg bg-muted/30">
          <h4 className="font-semibold text-sm">Theme Selection</h4>
          <div className="space-y-2">
            <Label>Premade Theme</Label>
            <Select value={themeId} onValueChange={setThemeId}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">Default</SelectItem>
                <SelectItem value="dark-neon">Dark Neon</SelectItem>
                <SelectItem value="forest">Forest Mist</SelectItem>
                <SelectItem value="ocean">Ocean Blue</SelectItem>
                <SelectItem value="sunset">Sunset Glow</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Preview Image</Label>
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
                <IconUpload className="mr-2 size-4" />
                {uploadedImageUrl
                  ? "Change Preview Image"
                  : "Upload Preview Image"}
              </Button>
              {previewUrl && (
                <div className="relative w-full h-32 bg-muted rounded border overflow-hidden">
                  <Image
                    src={previewUrl}
                    alt="Preview"
                    fill
                    className="object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      ) : isBadgeType ? (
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
                  effect.includes("stripe") && "animate-stripe",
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
                    "px-4 py-1.5 inline-flex items-center gap-2 w-full h-full relative z-1 rounded-[inherit]",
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
