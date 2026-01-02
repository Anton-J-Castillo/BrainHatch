"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  updateProfileName,
  updateProfileImage,
  updateProfileBio,
  checkNameAvailability,
  getTimeUntilNextNameChange,
} from "@/app/actions/profile";
import { UserAvatarWithBorder } from "@/components/cosmetics/UserAvatarWithBorder";
import { IconUpload, IconCheck, IconX } from "@tabler/icons-react";
import { useDebounce } from "@/hooks/use-debounce";
import { env } from "@/lib/env";

const formSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be less than 50 characters"),
  bio: z.string().max(500, "Bio must be less than 500 characters").optional(),
});

interface ProfileFormProps {
  userId: string;
  currentName: string;
  currentEmail: string;
  currentImage: string | null;
  currentBio: string | null;
  equippedBorderUrl?: string | null;
}

export function ProfileForm({
  userId,
  currentName,
  currentEmail,
  currentImage,
  currentBio,
  equippedBorderUrl,
}: ProfileFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [nameAvailability, setNameAvailability] = useState<{
    checking: boolean;
    available: boolean | null;
    message: string;
  }>({ checking: false, available: null, message: "" });
  const [canChangeName, setCanChangeName] = useState(true);
  const [daysRemaining, setDaysRemaining] = useState(0);
  const [previewImage, setPreviewImage] = useState<string | null>(currentImage);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: currentName,
      bio: currentBio || "",
    },
  });

  const watchedValues = form.watch();
  const watchedName = watchedValues.name;
  const watchedBio = watchedValues.bio;
  const debouncedName = useDebounce(watchedName, 500);

  // Check name change availability on mount
  useEffect(() => {
    async function checkAvailability() {
      const result = await getTimeUntilNextNameChange(userId);
      setCanChangeName(result.canChange);
      setDaysRemaining(result.daysRemaining);
    }
    checkAvailability();
  }, [userId]);

  // Check name availability when debounced name changes
  useEffect(() => {
    async function checkName() {
      if (debouncedName === currentName) {
        setNameAvailability({
          checking: false,
          available: true,
          message: "Current name",
        });
        return;
      }

      if (debouncedName.length < 2) {
        setNameAvailability({
          checking: false,
          available: null,
          message: "",
        });
        return;
      }

      setNameAvailability({ checking: true, available: null, message: "" });

      const result = await checkNameAvailability(debouncedName, userId);
      setNameAvailability({
        checking: false,
        available: result.available,
        message: result.message,
      });
    }

    checkName();
  }, [debouncedName, currentName, userId]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!canChangeName && values.name !== currentName) {
      toast.error(`You can change your name again in ${daysRemaining} days`);
      return;
    }

    if (
      values.name !== currentName &&
      (!nameAvailability.available || nameAvailability.checking)
    ) {
      toast.error("Please choose a valid name");
      return;
    }

    setIsSubmitting(true);
    try {
      // Update name if changed
      if (values.name !== currentName) {
        const result = await updateProfileName(userId, values.name);
        if (!result.success) {
          toast.error(result.error || "Failed to update name");
          return;
        }
      }
      // Update image if there's a pending image
      if (pendingImage) {
        const imageResult = await updateProfileImage(userId, pendingImage);
        if (!imageResult.success) {
          toast.error(imageResult.error || "Failed to update profile image");
          return;
        }
      }

      // Update bio if changed
      if (values.bio !== (currentBio || "")) {
        const bioResult = await updateProfileBio(userId, values.bio || "");
        if (!bioResult.success) {
          toast.error(bioResult.error || "Failed to update bio");
          return;
        }
      }

      toast.success("Profile updated successfully!");
      // Refresh the page to update all instances
      window.location.reload();
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be less than 5MB");
      return;
    }

    setIsUploadingImage(true);
    try {
      // Get presigned URL
      const response = await fetch("/api/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get upload URL");
      }

      const { presignedUrl, key } = await response.json();

      // Upload to S3
      const uploadResponse = await fetch(presignedUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!uploadResponse.ok) {
        throw new Error("Failed to upload image");
      }

      // Construct the image URL using Tigris storage format
      const imageUrl = `https://${env.NEXT_PUBLIC_S3_BUCKET_NAME_IMAGES}.fly.storage.tigris.dev/${key}`;

      // Store image temporarily - will be saved on form submit
      setPendingImage(imageUrl);
      setPreviewImage(imageUrl);
      toast.success("Image uploaded! Click 'Save Changes' to apply.");
    } catch (error) {
      console.error("Image upload error:", error);
      toast.error("Failed to upload image");
    } finally {
      setIsUploadingImage(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Profile Image Section */}
      <div className="flex flex-col items-center gap-4">
        <UserAvatarWithBorder
          src={
            pendingImage ||
            previewImage ||
            `https://avatar.vercel.sh/${currentEmail}`
          }
          alt={currentName}
          borderUrl={equippedBorderUrl}
          className="h-32 w-32"
          fallback={currentName.charAt(0).toUpperCase()}
        />
        <div className="flex flex-col items-center gap-2">
          <label htmlFor="image-upload">
            <Button
              type="button"
              variant="outline"
              disabled={isUploadingImage}
              onClick={() => document.getElementById("image-upload")?.click()}
            >
              <IconUpload className="mr-2 h-4 w-4" />
              {isUploadingImage ? "Uploading..." : "Upload Image"}
            </Button>
          </label>
          <input
            id="image-upload"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageUpload}
            disabled={isUploadingImage}
          />
          <p className="text-xs text-muted-foreground">
            Max 5MB. JPG, PNG, or GIF.
          </p>
        </div>
      </div>

      {/* Name Change Form */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Display Name</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input {...field} disabled={!canChangeName} />
                    {nameAvailability.checking && (
                      <div className="absolute right-3 top-3">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                      </div>
                    )}
                    {!nameAvailability.checking &&
                      nameAvailability.available !== null &&
                      field.value !== currentName && (
                        <div className="absolute right-3 top-3">
                          {nameAvailability.available ? (
                            <IconCheck className="h-4 w-4 text-green-600" />
                          ) : (
                            <IconX className="h-4 w-4 text-red-600" />
                          )}
                        </div>
                      )}
                  </div>
                </FormControl>
                <FormDescription>
                  {!canChangeName
                    ? `You can change your name again in ${daysRemaining} days`
                    : nameAvailability.message ||
                      "This is your public display name."}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="bio"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bio</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder="Tell us a bit about yourself..."
                    className="resize-none h-32"
                  />
                </FormControl>
                <FormDescription>
                  Your bio will be visible on your public profile. Max 500
                  characters.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            disabled={
              isSubmitting ||
              (!canChangeName && watchedName !== currentName) ||
              (watchedName !== currentName &&
                (!nameAvailability.available || nameAvailability.checking)) ||
              (watchedName === currentName &&
                !pendingImage &&
                watchedBio === (currentBio || ""))
            }
          >
            {isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </Form>
    </div>
  );
}
