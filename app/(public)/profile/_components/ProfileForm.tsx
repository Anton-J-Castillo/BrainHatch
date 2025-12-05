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
import { toast } from "sonner";
import {
  updateProfileName,
  updateProfileImage,
  checkNameAvailability,
  getTimeUntilNextNameChange,
} from "@/app/actions/profile";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { IconUpload, IconCheck, IconX } from "@tabler/icons-react";
import { useDebounce } from "@/hooks/use-debounce";
import { env } from "@/lib/env";

const formSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be less than 50 characters"),
});

interface ProfileFormProps {
  userId: string;
  currentName: string;
  currentEmail: string;
  currentImage: string | null;
}

export function ProfileForm({
  userId,
  currentName,
  currentEmail,
  currentImage,
}: ProfileFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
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
    },
  });

  const watchedName = form.watch("name");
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
    if (!canChangeName) {
      toast.error(
        `You can change your name again in ${daysRemaining} day${
          daysRemaining !== 1 ? "s" : ""
        }`
      );
      return;
    }

    if (values.name === currentName) {
      toast.info("No changes to save");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await updateProfileName(userId, values.name);

      if (result.success) {
        toast.success("Profile name updated successfully!");
        // Refresh the page to update all instances of the name
        window.location.reload();
      } else {
        toast.error(result.error || "Failed to update name");
      }
    } catch {
      toast.error("Failed to update profile name");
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
      // Get presigned URL from S3
      const response = await fetch("/api/s3/upload-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type,
          size: file.size,
          isImage: true,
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

      // Update profile image in database
      const result = await updateProfileImage(userId, imageUrl);

      if (result.success) {
        setPreviewImage(imageUrl);
        toast.success("Profile image updated successfully!");
        // Refresh to update all instances
        setTimeout(() => window.location.reload(), 1000);
      } else {
        toast.error(result.error || "Failed to update profile image");
      }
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
        <Avatar className="h-32 w-32">
          <AvatarImage
            src={previewImage ?? `https://avatar.vercel.sh/${currentEmail}`}
            alt={currentName}
          />
          <AvatarFallback className="text-4xl">
            {currentName.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <div className="flex flex-col items-center gap-2">
          <label htmlFor="image-upload">
            <Button
              type="button"
              variant="outline"
              disabled={isUploadingImage}
              onClick={() => document.getElementById("image-upload")?.click()}
            >
              <IconUpload className="mr-2 h-4 w-4" />
              {isUploadingImage ? "Uploading..." : "Upload New Image"}
            </Button>
          </label>
          <input
            id="image-upload"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageUpload}
          />
          <p className="text-xs text-muted-foreground">
            Max file size: 5MB. Supported formats: JPG, PNG, GIF
          </p>
        </div>
      </div>

      {/* Name Change Section */}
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
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                      </div>
                    )}
                    {!nameAvailability.checking &&
                      nameAvailability.available === true &&
                      watchedName !== currentName && (
                        <IconCheck className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-green-500" />
                      )}
                    {!nameAvailability.checking &&
                      nameAvailability.available === false && (
                        <IconX className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-red-500" />
                      )}
                  </div>
                </FormControl>
                <FormDescription>
                  {!canChangeName ? (
                    <span className="text-orange-600">
                      You can change your name again in {daysRemaining} day
                      {daysRemaining !== 1 ? "s" : ""}
                    </span>
                  ) : nameAvailability.message ? (
                    <span
                      className={
                        nameAvailability.available
                          ? "text-green-600"
                          : "text-red-600"
                      }
                    >
                      {nameAvailability.message}
                    </span>
                  ) : (
                    "You can change your name once every 2 weeks"
                  )}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex flex-col gap-2">
            <FormLabel>Email</FormLabel>
            <Input value={currentEmail} disabled />
            <FormDescription>Email cannot be changed</FormDescription>
          </div>

          <Button
            type="submit"
            disabled={
              isSubmitting ||
              !canChangeName ||
              watchedName === currentName ||
              nameAvailability.available === false
            }
          >
            {isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </Form>
    </div>
  );
}
